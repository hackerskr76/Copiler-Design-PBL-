import { describe, it, expect } from 'vitest';
import { compileSource } from '../compiler/index';
import {
  BinaryExpressionNode,
  ExpressionStatementNode,
  NumericLiteralNode,
  StringLiteralNode,
} from '../compiler/ast/nodes';

describe('MiniLang AST Optimizer (Constant Folding)', () => {
  it('folds arithmetic expressions: 2 + 3 * 4 -> 14', () => {
    const { ast, optimization } = compileSource('2 + 3 * 4;', true);

    expect(optimization).not.toBeNull();
    expect(optimization?.foldCount).toBeGreaterThanOrEqual(1);

    // Original AST preserves binary operations
    const origStmt = ast?.body[0] as ExpressionStatementNode;
    expect(origStmt.expression.type).toBe('BinaryExpression');

    // Optimized AST has a single NumericLiteral with value 14
    const optStmt = optimization?.optimizedAST.body[0] as ExpressionStatementNode;
    expect(optStmt.expression.type).toBe('NumericLiteral');
    expect((optStmt.expression as NumericLiteralNode).value).toBe(14);
  });

  it('folds boolean logic: true && false and !true', () => {
    const { optimization } = compileSource('let a = true && false; let b = !true;', true);

    expect(optimization?.foldCount).toBe(2);
  });

  it('folds string concatenation: "hello " + "world"', () => {
    const { optimization } = compileSource('"hello " + "world";', true);

    const optStmt = optimization?.optimizedAST.body[0] as ExpressionStatementNode;
    expect(optStmt.expression.type).toBe('StringLiteral');
    expect((optStmt.expression as StringLiteralNode).value).toBe('hello world');
  });

  it('does NOT fold expressions involving variables', () => {
    const { optimization } = compileSource('let x = 10; let y = x + 5;', true);

    const optStmt = optimization?.optimizedAST.body[1] as any;
    expect(optStmt.initializer.type).toBe('BinaryExpression');
  });

  it('handles division by zero safely without crashing or corrupting tree', () => {
    const { optimization } = compileSource('10 / 0;', true);

    const optStmt = optimization?.optimizedAST.body[0] as ExpressionStatementNode;
    expect(optStmt.expression.type).toBe('BinaryExpression');
    const binExpr = optStmt.expression as BinaryExpressionNode;
    expect(binExpr.operator).toBe('/');
  });
});
