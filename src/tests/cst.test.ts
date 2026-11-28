import { describe, it, expect } from 'vitest';
import { compileSource } from '../compiler/index';

describe('Concrete Parse Tree vs Abstract Syntax Tree', () => {
  it('CST includes terminal punctuation and grammar non-terminals', () => {
    const { ast, cst } = compileSource('(10 + 2) * 3;');

    expect(cst).not.toBeNull();
    expect(cst?.name).toBe('<Program>');

    // Check that CST retains parenthesis terminals
    const cstString = JSON.stringify(cst);
    expect(cstString).toContain("'('");
    expect(cstString).toContain("')'");
    expect(cstString).toContain("';'");

    // Check that in the AST, the root is BinaryExpression '*' and left is '+' without paren nodes
    expect(ast?.body[0].type).toBe('ExpressionStatement');
    const expr = (ast?.body[0] as any).expression;
    expect(expr.type).toBe('BinaryExpression');
    expect(expr.operator).toBe('*');
    expect(expr.left.type).toBe('BinaryExpression');
    expect(expr.left.operator).toBe('+');
  });
});
