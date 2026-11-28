import { describe, it, expect } from 'vitest';
import { Lexer } from '../compiler/lexer/Lexer';
import { TokenType } from '../compiler/lexer/Token';

describe('MiniLang Lexer', () => {
  it('tokenizes numeric integers and decimal literals', () => {
    const lexer = new Lexer('42 3.14 0');
    const { tokens, diagnostics } = lexer.tokenize();

    expect(diagnostics).toHaveLength(0);
    expect(tokens[0].type).toBe(TokenType.NUMBER);
    expect(tokens[0].literal).toBe(42);
    expect(tokens[1].type).toBe(TokenType.NUMBER);
    expect(tokens[1].literal).toBe(3.14);
    expect(tokens[2].type).toBe(TokenType.NUMBER);
    expect(tokens[2].literal).toBe(0);
    expect(tokens[3].type).toBe(TokenType.EOF);
  });

  it('tokenizes identifiers and keywords', () => {
    const lexer = new Lexer('let count = if else while fn return true false');
    const { tokens } = lexer.tokenize();

    const types = tokens.map((t) => t.type);
    expect(types).toEqual([
      TokenType.LET,
      TokenType.IDENTIFIER,
      TokenType.EQUALS,
      TokenType.IF,
      TokenType.ELSE,
      TokenType.WHILE,
      TokenType.FN,
      TokenType.RETURN,
      TokenType.BOOLEAN,
      TokenType.BOOLEAN,
      TokenType.EOF,
    ]);
  });

  it('tokenizes multi-character operators correctly', () => {
    const lexer = new Lexer('== != <= >= && ||');
    const { tokens } = lexer.tokenize();

    const types = tokens.map((t) => t.type);
    expect(types).toEqual([
      TokenType.EQ_EQ,
      TokenType.BANG_EQ,
      TokenType.LT_EQ,
      TokenType.GT_EQ,
      TokenType.AMP_AMP,
      TokenType.PIPE_PIPE,
      TokenType.EOF,
    ]);
  });

  it('tokenizes string literals with escape sequences', () => {
    const lexer = new Lexer('"hello\\nworld" \'test\'');
    const { tokens, diagnostics } = lexer.tokenize();

    expect(diagnostics).toHaveLength(0);
    expect(tokens[0].type).toBe(TokenType.STRING);
    expect(tokens[0].literal).toBe('hello\nworld');
    expect(tokens[1].type).toBe(TokenType.STRING);
    expect(tokens[1].literal).toBe('test');
  });

  it('skips single line and block comments and tracks line/column numbers accurately', () => {
    const code = `// Single line comment
let a = 1;
/* multi-line
   comment */
let b = 2;`;
    const lexer = new Lexer(code);
    const { tokens, diagnostics } = lexer.tokenize();

    expect(diagnostics).toHaveLength(0);
    const aToken = tokens.find((t) => t.lexeme === 'a');
    expect(aToken?.line).toBe(2);

    const bToken = tokens.find((t) => t.lexeme === 'b');
    expect(bToken?.line).toBe(5);
  });

  it('records diagnostic on unexpected characters without crashing', () => {
    const lexer = new Lexer('let x = @ + $;');
    const { tokens, diagnostics } = lexer.tokenize();

    expect(diagnostics.length).toBeGreaterThanOrEqual(2);
    expect(diagnostics[0].category).toBe('lexical');
    expect(tokens.some((t) => t.lexeme === 'let')).toBe(true);
  });
});
