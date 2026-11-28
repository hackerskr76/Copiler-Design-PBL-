import { Token, TokenType } from '../lexer/Token';
import {
  BinaryOperator,
  BlockStatementNode,
  ExpressionNode,
  ExpressionStatementNode,
  FunctionDeclarationNode,
  IdentifierNode,
  IfStatementNode,
  WhileStatementNode,
  ProgramNode,
  ReturnStatementNode,
  StatementNode,
  UnaryOperator,
  VariableDeclarationNode,
} from '../ast/nodes';
import {
  createAssignmentExpression,
  createBinaryExpression,
  createBlockStatement,
  createBooleanLiteral,
  createCallExpression,
  createExpressionStatement,
  createFunctionDeclaration,
  createIdentifier,
  createIfStatement,
  createNumericLiteral,
  createProgram,
  createReturnStatement,
  createStringLiteral,
  createUnaryExpression,
  createVariableDeclaration,
  createWhileStatement,
  resetNodeIdCounter,
} from '../ast/builders';
import { Diagnostic, createDiagnostic, SourceSpan } from '../diagnostics/Diagnostic';
import { getTokenPrecedence, Precedence } from './precedence';
import { ParseTraceRecorder, ParseTraceStep } from './ParseTrace';

export interface ParserResult {
  ast: ProgramNode | null;
  diagnostics: Diagnostic[];
  traceSteps: ParseTraceStep[];
}

export class Parser {
  private tokens: Token[];
  private current: number = 0;
  private diagnostics: Diagnostic[] = [];
  private trace: ParseTraceRecorder = new ParseTraceRecorder();

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  public parse(): ParserResult {
    this.current = 0;
    this.diagnostics = [];
    this.trace.reset();
    resetNodeIdCounter();

    const statements: StatementNode[] = [];
    const startToken = this.peek();

    while (!this.isAtEnd()) {
      try {
        const stmt = this.parseStatement();
        if (stmt) {
          statements.push(stmt);
        }
      } catch (err: unknown) {
        this.synchronize();
      }
    }

    const endToken = this.tokens[this.tokens.length - 1] || startToken;
    const programSpan: SourceSpan = {
      start: startToken.start,
      end: endToken.end,
      startLine: startToken.line,
      startColumn: startToken.column,
      endLine: endToken.line,
      endColumn: endToken.column,
    };

    const ast = createProgram(statements, programSpan);

    this.trace.record(
      'REDUCE_NODE',
      'Program',
      `Constructed Program AST with ${statements.length} top-level statement(s)`,
      'Finished parsing source tokens into Abstract Syntax Tree root',
      undefined,
      ast
    );

    return {
      ast,
      diagnostics: this.diagnostics,
      traceSteps: this.trace.getSteps(),
    };
  }

  // ==========================================
  // STATEMENT PARSING (Recursive Descent)
  // ==========================================

  private parseStatement(): StatementNode | null {
    if (this.match(TokenType.LET)) {
      return this.parseVariableDeclaration();
    }
    if (this.match(TokenType.FN)) {
      return this.parseFunctionDeclaration();
    }
    if (this.match(TokenType.IF)) {
      return this.parseIfStatement();
    }
    if (this.match(TokenType.WHILE)) {
      return this.parseWhileStatement();
    }
    if (this.match(TokenType.RETURN)) {
      return this.parseReturnStatement();
    }
    if (this.peek().type === TokenType.LBRACE) {
      this.advance();
      return this.parseBlockStatement();
    }

    return this.parseExpressionStatement();
  }

  private parseVariableDeclaration(): VariableDeclarationNode {
    const letToken = this.previous();
    this.trace.record(
      'ENTER_RULE',
      'VariableDeclaration',
      `Parsing variable declaration starting with 'let'`,
      `Keyword 'let' signals a new local binding in the current scope`,
      letToken
    );

    if (!this.check(TokenType.IDENTIFIER)) {
      this.error(this.peek(), `Expected identifier name after 'let'`, `Provide a valid variable name, e.g., 'let count = 0;'`);
      throw new Error('Expected identifier');
    }

    const idToken = this.advance();
    const identifier = createIdentifier(idToken.lexeme, idToken.span);

    let initializer: ExpressionNode | null = null;
    if (this.match(TokenType.EQUALS)) {
      initializer = this.parseExpression(Precedence.LOWEST);
    }

    const semiToken = this.consumeSemicolon('variable declaration');
    const span: SourceSpan = {
      start: letToken.start,
      end: semiToken ? semiToken.end : (initializer ? initializer.span.end : idToken.end),
      startLine: letToken.line,
      startColumn: letToken.column,
      endLine: semiToken ? semiToken.line : (initializer ? initializer.span.endLine : idToken.line),
      endColumn: semiToken ? semiToken.column : (initializer ? initializer.span.endColumn : idToken.column),
    };

    const node = createVariableDeclaration(identifier, initializer, span);
    this.trace.record(
      'REDUCE_NODE',
      'VariableDeclaration',
      `Created VariableDeclaration for '${identifier.name}'`,
      initializer
        ? `Bound '${identifier.name}' to initial expression`
        : `Declared uninitialized variable '${identifier.name}'`,
      idToken,
      node
    );
    return node;
  }

  private parseFunctionDeclaration(): FunctionDeclarationNode {
    const fnToken = this.previous();
    this.trace.record(
      'ENTER_RULE',
      'FunctionDeclaration',
      `Parsing function declaration`,
      `Keyword '${fnToken.lexeme}' begins a named function declaration`,
      fnToken
    );

    if (!this.check(TokenType.IDENTIFIER)) {
      this.error(this.peek(), `Expected function name after '${fnToken.lexeme}'`, `Add a function name, e.g., 'fn calculate() { ... }'`);
      throw new Error('Expected function name');
    }

    const nameToken = this.advance();
    const name = createIdentifier(nameToken.lexeme, nameToken.span);

    this.consume(TokenType.LPAREN, `Expected '(' after function name`);

    const params: IdentifierNode[] = [];
    if (!this.check(TokenType.RPAREN)) {
      do {
        if (!this.check(TokenType.IDENTIFIER)) {
          this.error(this.peek(), 'Expected parameter name in function parameter list');
          break;
        }
        const paramToken = this.advance();
        params.push(createIdentifier(paramToken.lexeme, paramToken.span));
      } while (this.match(TokenType.COMMA));
    }

    this.consume(TokenType.RPAREN, `Expected ')' after function parameters`);

    if (!this.check(TokenType.LBRACE)) {
      this.error(this.peek(), `Expected '{' before function body`, `Enclose function body statements in '{ ... }'`);
      throw new Error("Expected '{' before function body");
    }

    this.advance(); // consume '{'
    const body = this.parseBlockStatement();

    const span: SourceSpan = {
      start: fnToken.start,
      end: body.span.end,
      startLine: fnToken.line,
      startColumn: fnToken.column,
      endLine: body.span.endLine,
      endColumn: body.span.endColumn,
    };

    const node = createFunctionDeclaration(name, params, body, span);
    this.trace.record(
      'REDUCE_NODE',
      'FunctionDeclaration',
      `Created FunctionDeclaration for '${name.name}' with ${params.length} parameter(s)`,
      `Function '${name.name}' registered with parameters (${params.map(p => p.name).join(', ')})`,
      nameToken,
      node
    );
    return node;
  }

  private parseBlockStatement(): BlockStatementNode {
    const openBrace = this.previous();
    this.trace.record(
      'ENTER_RULE',
      'BlockStatement',
      `Entering block statement '{'`,
      `Introduces a new lexical scope block`,
      openBrace
    );

    const statements: StatementNode[] = [];
    while (!this.check(TokenType.RBRACE) && !this.isAtEnd()) {
      try {
        const stmt = this.parseStatement();
        if (stmt) {
          statements.push(stmt);
        }
      } catch (err: unknown) {
        this.synchronize();
      }
    }

    const closeBrace = this.consume(TokenType.RBRACE, `Expected '}' to close block statement`);
    const span: SourceSpan = {
      start: openBrace.start,
      end: closeBrace ? closeBrace.end : this.previous().end,
      startLine: openBrace.line,
      startColumn: openBrace.column,
      endLine: closeBrace ? closeBrace.line : this.previous().line,
      endColumn: closeBrace ? closeBrace.column : this.previous().column,
    };

    const node = createBlockStatement(statements, span);
    this.trace.record(
      'REDUCE_NODE',
      'BlockStatement',
      `Constructed BlockStatement containing ${statements.length} statement(s)`,
      `Exiting block scope`,
      closeBrace || openBrace,
      node
    );
    return node;
  }

  private parseIfStatement(): IfStatementNode {
    const ifToken = this.previous();
    this.trace.record(
      'ENTER_RULE',
      'IfStatement',
      `Parsing 'if' statement`,
      `Branching construct: evaluates condition and selects consequent or alternate`,
      ifToken
    );

    // Parenthesised condition
    const hasParen = this.match(TokenType.LPAREN);
    const condition = this.parseExpression(Precedence.LOWEST);
    if (hasParen) {
      this.consume(TokenType.RPAREN, `Expected ')' after if condition`);
    }

    let consequent: StatementNode;
    if (this.match(TokenType.LBRACE)) {
      consequent = this.parseBlockStatement();
    } else {
      const single = this.parseStatement();
      if (!single) throw new Error('Expected statement for if branch');
      consequent = single;
    }

    let alternate: StatementNode | null = null;
    if (this.match(TokenType.ELSE)) {
      if (this.match(TokenType.IF)) {
        alternate = this.parseIfStatement();
      } else if (this.match(TokenType.LBRACE)) {
        alternate = this.parseBlockStatement();
      } else {
        alternate = this.parseStatement();
      }
    }

    const span: SourceSpan = {
      start: ifToken.start,
      end: alternate ? alternate.span.end : consequent.span.end,
      startLine: ifToken.line,
      startColumn: ifToken.column,
      endLine: alternate ? alternate.span.endLine : consequent.span.endLine,
      endColumn: alternate ? alternate.span.endColumn : consequent.span.endColumn,
    };

    const node = createIfStatement(condition, consequent, alternate, span);
    this.trace.record(
      'REDUCE_NODE',
      'IfStatement',
      `Created IfStatement (with ${alternate ? 'consequent & alternate' : 'consequent only'})`,
      `Evaluated if condition branch hierarchy`,
      ifToken,
      node
    );
    return node;
  }

  private parseWhileStatement(): WhileStatementNode {
    const whileToken = this.previous();
    this.trace.record(
      'ENTER_RULE',
      'WhileStatement',
      `Parsing 'while' loop statement`,
      `Iterative loop: repeatedly executes body while condition is true`,
      whileToken
    );

    const hasParen = this.match(TokenType.LPAREN);
    const condition = this.parseExpression(Precedence.LOWEST);
    if (hasParen) {
      this.consume(TokenType.RPAREN, `Expected ')' after while loop condition`);
    }

    let body: StatementNode;
    if (this.match(TokenType.LBRACE)) {
      body = this.parseBlockStatement();
    } else {
      const single = this.parseStatement();
      if (!single) throw new Error('Expected statement for while loop body');
      body = single;
    }

    const span: SourceSpan = {
      start: whileToken.start,
      end: body.span.end,
      startLine: whileToken.line,
      startColumn: whileToken.column,
      endLine: body.span.endLine,
      endColumn: body.span.endColumn,
    };

    const node = createWhileStatement(condition, body, span);
    this.trace.record(
      'REDUCE_NODE',
      'WhileStatement',
      `Created WhileStatement`,
      `Constructed while loop AST node`,
      whileToken,
      node
    );
    return node;
  }

  private parseReturnStatement(): ReturnStatementNode {
    const returnToken = this.previous();
    this.trace.record(
      'ENTER_RULE',
      'ReturnStatement',
      `Parsing 'return' statement`,
      `Exits current function and returns value to caller`,
      returnToken
    );

    let argument: ExpressionNode | null = null;
    if (!this.check(TokenType.SEMICOLON) && !this.check(TokenType.RBRACE) && !this.isAtEnd()) {
      argument = this.parseExpression(Precedence.LOWEST);
    }

    const semiToken = this.consumeSemicolon('return statement');
    const span: SourceSpan = {
      start: returnToken.start,
      end: semiToken ? semiToken.end : (argument ? argument.span.end : returnToken.end),
      startLine: returnToken.line,
      startColumn: returnToken.column,
      endLine: semiToken ? semiToken.line : (argument ? argument.span.endLine : returnToken.line),
      endColumn: semiToken ? semiToken.column : (argument ? argument.span.endColumn : returnToken.column),
    };

    const node = createReturnStatement(argument, span);
    this.trace.record(
      'REDUCE_NODE',
      'ReturnStatement',
      `Created ReturnStatement`,
      argument ? `Returns evaluated expression` : `Returns void (null)`,
      returnToken,
      node
    );
    return node;
  }

  private parseExpressionStatement(): ExpressionStatementNode {
    const expr = this.parseExpression(Precedence.LOWEST);
    const semiToken = this.consumeSemicolon('expression statement');

    const span: SourceSpan = {
      start: expr.span.start,
      end: semiToken ? semiToken.end : expr.span.end,
      startLine: expr.span.startLine,
      startColumn: expr.span.startColumn,
      endLine: semiToken ? semiToken.line : expr.span.endLine,
      endColumn: semiToken ? semiToken.column : expr.span.endColumn,
    };

    const node = createExpressionStatement(expr, span);
    this.trace.record(
      'REDUCE_NODE',
      'ExpressionStatement',
      `Created ExpressionStatement`,
      `Expression wrapped as standalone statement`,
      semiToken || undefined,
      node
    );
    return node;
  }

  // ==========================================
  // EXPRESSION PARSING (Pratt Parsing)
  // ==========================================

  public parseExpression(precedence: Precedence): ExpressionNode {
    const token = this.peek();
    this.trace.record(
      'ENTER_RULE',
      'parseExpression',
      `Pratt parsing expression at precedence level ${precedence} (${Precedence[precedence]})`,
      `Current lookahead token: '${token.lexeme}' (${token.type})`,
      token
    );

    // 1. Prefix parselet (nud: null denotation)
    let left = this.parsePrefix();

    // 2. Infix parselets (led: left denotation)
    while (!this.isAtEnd() && precedence < getTokenPrecedence(this.peek().type)) {
      const opToken = this.peek();
      const opPrecedence = getTokenPrecedence(opToken.type);

      this.trace.record(
        'PRECEDENCE_DECISION',
        'parseExpression',
        `Operator '${opToken.lexeme}' precedence ${opPrecedence} > current precedence ${precedence}`,
        `Since operator '${opToken.lexeme}' binds more tightly than the caller's precedence, '${opToken.lexeme}' captures '${left.type}' as its left operand.`,
        opToken
      );

      left = this.parseInfix(left);
    }

    return left;
  }

  private parsePrefix(): ExpressionNode {
    const token = this.peek();

    switch (token.type) {
      case TokenType.NUMBER: {
        this.advance();
        const node = createNumericLiteral(token.literal as number, token.lexeme, token.span);
        this.trace.record(
          'PRATT_NUD',
          'NumericLiteral',
          `Parsed numeric literal: ${token.lexeme}`,
          `Atomic leaf operand created with value ${token.lexeme}`,
          token,
          node
        );
        return node;
      }

      case TokenType.STRING: {
        this.advance();
        const node = createStringLiteral(token.literal as string, token.lexeme, token.span);
        this.trace.record(
          'PRATT_NUD',
          'StringLiteral',
          `Parsed string literal: "${token.literal}"`,
          `Atomic leaf operand created`,
          token,
          node
        );
        return node;
      }

      case TokenType.BOOLEAN: {
        this.advance();
        const node = createBooleanLiteral(token.literal as boolean, token.span);
        this.trace.record(
          'PRATT_NUD',
          'BooleanLiteral',
          `Parsed boolean literal: ${token.literal}`,
          `Atomic leaf operand created`,
          token,
          node
        );
        return node;
      }

      case TokenType.IDENTIFIER: {
        this.advance();
        const node = createIdentifier(token.lexeme, token.span);
        this.trace.record(
          'PRATT_NUD',
          'Identifier',
          `Parsed identifier: ${token.lexeme}`,
          `Named variable reference`,
          token,
          node
        );
        return node;
      }

      case TokenType.PLUS:
      case TokenType.MINUS:
      case TokenType.BANG: {
        const opToken = this.advance();
        this.trace.record(
          'PRATT_NUD',
          'UnaryExpression',
          `Parsed unary operator prefix: '${opToken.lexeme}'`,
          `Unary operator '${opToken.lexeme}' has high prefix binding power`,
          opToken
        );

        const operand = this.parseExpression(Precedence.PREFIX);
        const span: SourceSpan = {
          start: opToken.start,
          end: operand.span.end,
          startLine: opToken.line,
          startColumn: opToken.column,
          endLine: operand.span.endLine,
          endColumn: operand.span.endColumn,
        };
        const node = createUnaryExpression(opToken.lexeme as UnaryOperator, operand, true, span);
        this.trace.record(
          'REDUCE_NODE',
          'UnaryExpression',
          `Constructed UnaryExpression '${opToken.lexeme}'`,
          `Operand bound to unary operator`,
          opToken,
          node
        );
        return node;
      }

      case TokenType.LPAREN: {
        const lparen = this.advance();
        this.trace.record(
          'PRATT_NUD',
          'GroupingExpression',
          `Encountered grouping '('`,
          `Parentheses reset precedence to LOWEST to override operator binding rules`,
          lparen
        );

        const innerExpr = this.parseExpression(Precedence.LOWEST);
        const rparen = this.consume(TokenType.RPAREN, `Expected ')' to close grouped expression`);

        this.trace.record(
          'CONSUME_TOKEN',
          'GroupingExpression',
          `Consumed closing ')'`,
          `Grouped expression evaluated atomically; grouping parenthesis discarded in AST`,
          rparen || lparen,
          innerExpr
        );

        return innerExpr;
      }

      default:
        this.error(token, `Unexpected token in expression: '${token.lexeme || token.type}'`, `Expected an expression (number, identifier, string, or prefix operator)`);
        throw new Error(`Unexpected token '${token.lexeme}' in expression`);
    }
  }

  private parseInfix(left: ExpressionNode): ExpressionNode {
    const opToken = this.peek();

    // Assignment Expression: target = value
    if (opToken.type === TokenType.EQUALS) {
      this.advance(); // consume '='
      if (left.type !== 'Identifier') {
        this.error(opToken, `Invalid assignment target. Left-hand side must be an identifier.`, `Assign to a valid variable name, e.g. 'x = 10;'`);
        throw new Error('Invalid assignment target');
      }

      // Assignment is right-associative: parse right with Precedence.ASSIGNMENT
      const value = this.parseExpression(Precedence.ASSIGNMENT);
      const span: SourceSpan = {
        start: left.span.start,
        end: value.span.end,
        startLine: left.span.startLine,
        startColumn: left.span.startColumn,
        endLine: value.span.endLine,
        endColumn: value.span.endColumn,
      };

      const node = createAssignmentExpression(left, value, span);
      this.trace.record(
        'REDUCE_NODE',
        'AssignmentExpression',
        `Assigned value to '${left.name}'`,
        `Right-associative assignment binds right operand to variable '${left.name}'`,
        opToken,
        node
      );
      return node;
    }

    // Function Call Expression: callee(arg1, arg2)
    if (opToken.type === TokenType.LPAREN) {
      this.advance(); // consume '('
      if (left.type !== 'Identifier') {
        this.error(opToken, `Callee must be a function identifier, but got '${left.type}'`);
        throw new Error('Invalid callee');
      }

      const args: ExpressionNode[] = [];
      if (!this.check(TokenType.RPAREN)) {
        do {
          args.push(this.parseExpression(Precedence.LOWEST));
        } while (this.match(TokenType.COMMA));
      }

      const rparen = this.consume(TokenType.RPAREN, `Expected ')' after function arguments`);
      const span: SourceSpan = {
        start: left.span.start,
        end: rparen ? rparen.end : this.previous().end,
        startLine: left.span.startLine,
        startColumn: left.span.startColumn,
        endLine: rparen ? rparen.line : this.previous().line,
        endColumn: rparen ? rparen.column : this.previous().column,
      };

      const node = createCallExpression(left, args, span);
      this.trace.record(
        'REDUCE_NODE',
        'CallExpression',
        `Constructed function call '${left.name}(...)' with ${args.length} argument(s)`,
        `Evaluated function call node`,
        rparen || opToken,
        node
      );
      return node;
    }

    // Standard Binary Expression
    const operator = this.advance().lexeme as BinaryOperator;
    const currentPrecedence = getTokenPrecedence(opToken.type);

    this.trace.record(
      'PRATT_LED',
      'BinaryExpression',
      `Parsing binary operator '${operator}'`,
      `Left operand is '${left.type}'. Now parsing right operand with precedence ${currentPrecedence}`,
      opToken
    );

    // Left-associative: pass currentPrecedence
    const right = this.parseExpression(currentPrecedence);

    const span: SourceSpan = {
      start: left.span.start,
      end: right.span.end,
      startLine: left.span.startLine,
      startColumn: left.span.startColumn,
      endLine: right.span.endLine,
      endColumn: right.span.endColumn,
    };

    const node = createBinaryExpression(operator, left, right, span);
    this.trace.record(
      'REDUCE_NODE',
      'BinaryExpression',
      `Constructed BinaryExpression '${operator}' (Left: ${left.type}, Right: ${right.type})`,
      `Binary node created with left child and right child`,
      opToken,
      node
    );
    return node;
  }

  // ==========================================
  // HELPER UTILITIES & SYNCHRONIZATION
  // ==========================================

  private match(...types: TokenType[]): boolean {
    for (const type of types) {
      if (this.check(type)) {
        this.advance();
        return true;
      }
    }
    return false;
  }

  private check(type: TokenType): boolean {
    if (this.isAtEnd()) return false;
    return this.peek().type === type;
  }

  private advance(): Token {
    if (!this.isAtEnd()) {
      this.current++;
    }
    return this.previous();
  }

  private isAtEnd(): boolean {
    return this.peek().type === TokenType.EOF;
  }

  private peek(): Token {
    return this.tokens[this.current] || this.tokens[this.tokens.length - 1];
  }

  private previous(): Token {
    return this.tokens[this.current - 1] || this.tokens[0];
  }

  private consume(type: TokenType, message: string): Token | null {
    if (this.check(type)) {
      return this.advance();
    }
    this.error(this.peek(), message);
    return null;
  }

  private consumeSemicolon(context: string): Token | null {
    if (this.match(TokenType.SEMICOLON)) {
      return this.previous();
    }

    // Missing semicolon diagnostic
    const prev = this.previous();
    this.diagnostics.push(
      createDiagnostic(
        'syntax',
        'warning',
        `Missing semicolon ';' after ${context}`,
        prev.line,
        prev.column + prev.lexeme.length,
        prev.span,
        `Insert a semicolon ';' here`
      )
    );
    return null;
  }

  private error(token: Token, message: string, suggestedFix?: string): void {
    this.diagnostics.push(
      createDiagnostic(
        'syntax',
        'error',
        message,
        token.line,
        token.column,
        token.span,
        suggestedFix
      )
    );
  }

  private synchronize(): void {
    this.trace.record(
      'SYNCHRONIZE',
      'Parser',
      `Error recovery: synchronizing token stream after syntax error`,
      `Discarding tokens until next statement delimiter or keyword`,
      this.peek()
    );

    this.advance();

    while (!this.isAtEnd()) {
      if (this.previous().type === TokenType.SEMICOLON) return;

      switch (this.peek().type) {
        case TokenType.LET:
        case TokenType.FN:
        case TokenType.IF:
        case TokenType.WHILE:
        case TokenType.RETURN:
        case TokenType.LBRACE:
        case TokenType.RBRACE:
          return;
      }

      this.advance();
    }
  }
}
