import { describe, it, expect } from 'vitest';
import { Lexer } from '../compiler/lexer/Lexer';
import { Parser } from '../compiler/parser/Parser';
import {
  BinaryExpressionNode,
  ExpressionStatementNode,
  FunctionDeclarationNode,
  IfStatementNode,
  NumericLiteralNode,
  VariableDeclarationNode,
  WhileStatementNode,
} from '../compiler/ast/nodes';

function parseCode(source: string) {
  const lexer = new Lexer(source);
  const { tokens } = lexer.tokenize();
  const parser = new Parser(tokens);
  return parser.parse();
}

describe('MiniLang Parser (Pratt + Recursive Descent)', () => {
  it('correctly handles operator precedence: 10 + 2 * 3', () => {
    const { ast, diagnostics } = parseCode('10 + 2 * 3;');

    expect(diagnostics).toHaveLength(0);
    expect(ast?.body).toHaveLength(1);

    const stmt = ast?.body[0] as ExpressionStatementNode;
    const expr = stmt.expression as BinaryExpressionNode;

    // Root should be '+'
    expect(expr.type).toBe('BinaryExpression');
    expect(expr.operator).toBe('+');

    // Left child is Number(10)
    expect(expr.left.type).toBe('NumericLiteral');
    expect((expr.left as NumericLiteralNode).value).toBe(10);

    // Right child is Multiplication: 2 * 3
    expect(expr.right.type).toBe('BinaryExpression');
    const mul = expr.right as BinaryExpressionNode;
    expect(mul.operator).toBe('*');
    expect((mul.left as NumericLiteralNode).value).toBe(2);
    expect((mul.right as NumericLiteralNode).value).toBe(3);
  });

  it('correctly respects parentheses grouping: (10 + 2) * 3', () => {
    const { ast, diagnostics } = parseCode('(10 + 2) * 3;');

    expect(diagnostics).toHaveLength(0);
    const stmt = ast?.body[0] as ExpressionStatementNode;
    const expr = stmt.expression as BinaryExpressionNode;

    // Root should be '*'
    expect(expr.type).toBe('BinaryExpression');
    expect(expr.operator).toBe('*');

    // Left child should be Addition: 10 + 2
    expect(expr.left.type).toBe('BinaryExpression');
    const add = expr.left as BinaryExpressionNode;
    expect(add.operator).toBe('+');
    expect((add.left as NumericLiteralNode).value).toBe(10);
    expect((add.right as NumericLiteralNode).value).toBe(2);

    // Right child should be 3
    expect((expr.right as NumericLiteralNode).value).toBe(3);
  });

  it('maintains left-associativity for subtraction: 10 - 5 - 2', () => {
    const { ast } = parseCode('10 - 5 - 2;');
    const stmt = ast?.body[0] as ExpressionStatementNode;
    const expr = stmt.expression as BinaryExpressionNode;

    expect(expr.operator).toBe('-');
    expect(expr.left.type).toBe('BinaryExpression');
    const leftSub = expr.left as BinaryExpressionNode;
    expect(leftSub.operator).toBe('-');
    expect((leftSub.left as NumericLiteralNode).value).toBe(10);
    expect((leftSub.right as NumericLiteralNode).value).toBe(5);
    expect((expr.right as NumericLiteralNode).value).toBe(2);
  });

  it('parses variable declarations and assignments', () => {
    const { ast } = parseCode('let total = 100; total = total + 50;');

    expect(ast?.body).toHaveLength(2);
    const varDecl = ast?.body[0] as VariableDeclarationNode;
    expect(varDecl.type).toBe('VariableDeclaration');
    expect(varDecl.identifier.name).toBe('total');
    expect((varDecl.initializer as NumericLiteralNode).value).toBe(100);

    const assignStmt = ast?.body[1] as ExpressionStatementNode;
    expect(assignStmt.expression.type).toBe('AssignmentExpression');
  });

  it('parses conditional if-else statements and while loops', () => {
    const code = `
      if (x > 0) {
        let y = 1;
      } else {
        let y = 2;
      }
      while (x < 10) {
        x = x + 1;
      }
    `;
    const { ast, diagnostics } = parseCode(code);
    expect(diagnostics).toHaveLength(0);
    expect(ast?.body).toHaveLength(2);

    const ifStmt = ast?.body[0] as IfStatementNode;
    expect(ifStmt.type).toBe('IfStatement');
    expect(ifStmt.alternate).not.toBeNull();

    const whileStmt = ast?.body[1] as WhileStatementNode;
    expect(whileStmt.type).toBe('WhileStatement');
  });

  it('parses function declarations, returns, and calls', () => {
    const code = `
      fn calculate(a, b) {
        return a * b;
      }
      let result = calculate(3, 4);
    `;
    const { ast, diagnostics } = parseCode(code);
    expect(diagnostics).toHaveLength(0);
    expect(ast?.body).toHaveLength(2);

    const fnDecl = ast?.body[0] as FunctionDeclarationNode;
    expect(fnDecl.type).toBe('FunctionDeclaration');
    expect(fnDecl.name.name).toBe('calculate');
    expect(fnDecl.params).toHaveLength(2);
  });

  it('records diagnostics and recovers from syntax errors without crashing', () => {
    const code = `
      let = 42;
      let valid = 10;
    `;
    const { ast, diagnostics } = parseCode(code);

    expect(diagnostics.length).toBeGreaterThan(0);
    expect(diagnostics.some((d) => d.category === 'syntax')).toBe(true);
    // Even with the first statement failing, the parser synchronizes and parses the second statement
    expect(ast?.body.some((s) => s.type === 'VariableDeclaration' && (s as VariableDeclarationNode).identifier?.name === 'valid')).toBe(true);
  });
});
