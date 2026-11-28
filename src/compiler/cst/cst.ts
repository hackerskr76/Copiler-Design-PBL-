import { Token, TokenType } from '../lexer/Token';

export interface CSTNode {
  id: string;
  name: string;
  isTerminal: boolean;
  token?: Token;
  children: CSTNode[];
  rule?: string;
}

let cstIdCounter = 1;

function makeNode(name: string, isTerminal: boolean, children: CSTNode[] = [], token?: Token, rule?: string): CSTNode {
  return {
    id: `cst_${cstIdCounter++}`,
    name,
    isTerminal,
    token,
    children,
    rule,
  };
}

/**
 * Generates a Concrete Syntax Tree (Parse Tree) representing the full grammar derivation,
 * explicitly preserving punctuation, keywords, delimiters, and intermediate non-terminals.
 */
export class CSTBuilder {
  private tokens: Token[];
  private current: number = 0;

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  public build(): CSTNode {
    cstIdCounter = 1;
    this.current = 0;

    const children: CSTNode[] = [];
    while (!this.isAtEnd()) {
      try {
        const stmtNode = this.statement();
        if (stmtNode) children.push(stmtNode);
      } catch {
        this.advance();
      }
    }

    if (this.peek().type === TokenType.EOF) {
      children.push(makeNode('EOF', true, [], this.peek()));
    }

    return makeNode('<Program>', false, children, undefined, 'Program -> Statement*');
  }

  private statement(): CSTNode | null {
    const token = this.peek();

    if (token.type === TokenType.LET) {
      const letTerminal = makeNode(`'let'`, true, [], this.advance());
      const idToken = this.advance();
      const idTerminal = makeNode(`<Identifier: ${idToken.lexeme}>`, true, [], idToken);

      const children = [letTerminal, idTerminal];

      if (this.peek().type === TokenType.EQUALS) {
        children.push(makeNode(`'='`, true, [], this.advance()));
        children.push(this.expression());
      }

      if (this.peek().type === TokenType.SEMICOLON) {
        children.push(makeNode(`';'`, true, [], this.advance()));
      }

      return makeNode('<VariableDeclaration>', false, children, undefined, 'VarDecl -> "let" ID ("=" Expr)? ";"');
    }

    if (token.type === TokenType.IF) {
      const ifTerminal = makeNode(`'if'`, true, [], this.advance());
      const children = [ifTerminal];

      if (this.peek().type === TokenType.LPAREN) {
        children.push(makeNode(`'('`, true, [], this.advance()));
        children.push(this.expression());
        if (this.peek().type === TokenType.RPAREN) {
          children.push(makeNode(`')'`, true, [], this.advance()));
        }
      }

      children.push(this.statement() || makeNode('<EmptyStatement>', false));

      if (this.peek().type === TokenType.ELSE) {
        children.push(makeNode(`'else'`, true, [], this.advance()));
        children.push(this.statement() || makeNode('<EmptyStatement>', false));
      }

      return makeNode('<IfStatement>', false, children, undefined, 'IfStmt -> "if" "(" Expr ")" Stmt ("else" Stmt)?');
    }

    if (token.type === TokenType.LBRACE) {
      const openBrace = makeNode(`'{'`, true, [], this.advance());
      const blockChildren: CSTNode[] = [openBrace];

      while (this.peek().type !== TokenType.RBRACE && !this.isAtEnd()) {
        const s = this.statement();
        if (s) blockChildren.push(s);
      }

      if (this.peek().type === TokenType.RBRACE) {
        blockChildren.push(makeNode(`'}'`, true, [], this.advance()));
      }

      return makeNode('<BlockStatement>', false, blockChildren, undefined, 'Block -> "{" Stmt* "}"');
    }

    // Default expression statement
    const exprNode = this.expression();
    const children = [exprNode];
    if (this.peek().type === TokenType.SEMICOLON) {
      children.push(makeNode(`';'`, true, [], this.advance()));
    }
    return makeNode('<ExpressionStatement>', false, children, undefined, 'ExprStmt -> Expr ";"');
  }

  private expression(): CSTNode {
    return this.logicalOr();
  }

  private logicalOr(): CSTNode {
    let node = this.logicalAnd();
    while (this.peek().type === TokenType.PIPE_PIPE) {
      const op = makeNode(`'||'`, true, [], this.advance());
      const right = this.logicalAnd();
      node = makeNode('<LogicalOrExpr>', false, [node, op, right], undefined, 'LogicalOr -> LogicalOr "||" LogicalAnd');
    }
    return node;
  }

  private logicalAnd(): CSTNode {
    let node = this.equality();
    while (this.peek().type === TokenType.AMP_AMP) {
      const op = makeNode(`'&&'`, true, [], this.advance());
      const right = this.equality();
      node = makeNode('<LogicalAndExpr>', false, [node, op, right], undefined, 'LogicalAnd -> LogicalAnd "&&" Equality');
    }
    return node;
  }

  private equality(): CSTNode {
    let node = this.relational();
    while (this.peek().type === TokenType.EQ_EQ || this.peek().type === TokenType.BANG_EQ) {
      const op = makeNode(`'${this.peek().lexeme}'`, true, [], this.advance());
      const right = this.relational();
      node = makeNode('<EqualityExpr>', false, [node, op, right], undefined, 'Equality -> Equality ("=="|"!=") Relational');
    }
    return node;
  }

  private relational(): CSTNode {
    let node = this.additive();
    while (
      this.peek().type === TokenType.LT ||
      this.peek().type === TokenType.GT ||
      this.peek().type === TokenType.LT_EQ ||
      this.peek().type === TokenType.GT_EQ
    ) {
      const op = makeNode(`'${this.peek().lexeme}'`, true, [], this.advance());
      const right = this.additive();
      node = makeNode('<RelationalExpr>', false, [node, op, right], undefined, 'Relational -> Relational RelOp Additive');
    }
    return node;
  }

  private additive(): CSTNode {
    let node = this.multiplicative();
    while (this.peek().type === TokenType.PLUS || this.peek().type === TokenType.MINUS) {
      const op = makeNode(`'${this.peek().lexeme}'`, true, [], this.advance());
      const right = this.multiplicative();
      node = makeNode('<AdditiveExpr>', false, [node, op, right], undefined, 'Additive -> Additive ("+"|"-") Multiplicative');
    }
    return node;
  }

  private multiplicative(): CSTNode {
    let node = this.unary();
    while (
      this.peek().type === TokenType.STAR ||
      this.peek().type === TokenType.SLASH ||
      this.peek().type === TokenType.PERCENT
    ) {
      const op = makeNode(`'${this.peek().lexeme}'`, true, [], this.advance());
      const right = this.unary();
      node = makeNode('<MultiplicativeExpr>', false, [node, op, right], undefined, 'Multiplicative -> Multiplicative ("*"|"/"|"%") Unary');
    }
    return node;
  }

  private unary(): CSTNode {
    if (this.peek().type === TokenType.MINUS || this.peek().type === TokenType.PLUS || this.peek().type === TokenType.BANG) {
      const op = makeNode(`'${this.peek().lexeme}'`, true, [], this.advance());
      const operand = this.unary();
      return makeNode('<UnaryExpr>', false, [op, operand], undefined, 'Unary -> ("-"|"+"|"!") Unary');
    }
    return this.primary();
  }

  private primary(): CSTNode {
    const token = this.peek();

    if (token.type === TokenType.LPAREN) {
      const lparen = makeNode(`'('`, true, [], this.advance());
      const expr = this.expression();
      const rparen = this.peek().type === TokenType.RPAREN
        ? makeNode(`')'`, true, [], this.advance())
        : makeNode(`')' (missing)`, true);

      return makeNode('<ParenthesizedExpr>', false, [lparen, expr, rparen], undefined, 'ParenExpr -> "(" Expr ")"');
    }

    if (token.type === TokenType.NUMBER) {
      return makeNode(`<Number: ${token.lexeme}>`, true, [], this.advance());
    }

    if (token.type === TokenType.STRING) {
      return makeNode(`<String: "${token.literal}">`, true, [], this.advance());
    }

    if (token.type === TokenType.BOOLEAN) {
      return makeNode(`<Boolean: ${token.literal}>`, true, [], this.advance());
    }

    if (token.type === TokenType.IDENTIFIER) {
      const idNode = makeNode(`<Identifier: ${token.lexeme}>`, true, [], this.advance());
      // Check for assignment
      if (this.peek().type === TokenType.EQUALS) {
        const eqNode = makeNode(`'='`, true, [], this.advance());
        const valNode = this.expression();
        return makeNode('<AssignmentExpr>', false, [idNode, eqNode, valNode], undefined, 'Assign -> ID "=" Expr');
      }
      return idNode;
    }

    return makeNode(`<Token: ${this.advance().lexeme}>`, true);
  }

  private isAtEnd(): boolean {
    return this.peek().type === TokenType.EOF;
  }

  private peek(): Token {
    return this.tokens[this.current] || this.tokens[this.tokens.length - 1];
  }

  private advance(): Token {
    if (!this.isAtEnd()) this.current++;
    return this.tokens[this.current - 1];
  }
}
