import { SourceSpan } from '../diagnostics/Diagnostic';

export enum TokenType {
  // Literals
  NUMBER = 'NUMBER',
  STRING = 'STRING',
  BOOLEAN = 'BOOLEAN',
  IDENTIFIER = 'IDENTIFIER',

  // Keywords
  LET = 'LET',
  IF = 'IF',
  ELSE = 'ELSE',
  WHILE = 'WHILE',
  FN = 'FN',
  RETURN = 'RETURN',
  TRUE = 'TRUE',
  FALSE = 'FALSE',

  // Arithmetic Operators
  PLUS = 'PLUS',         // +
  MINUS = 'MINUS',       // -
  STAR = 'STAR',         // *
  SLASH = 'SLASH',       // /
  PERCENT = 'PERCENT',   // %

  // Assignment
  EQUALS = 'EQUALS',     // =

  // Comparison Operators
  EQ_EQ = 'EQ_EQ',       // ==
  BANG_EQ = 'BANG_EQ',   // !=
  LT = 'LT',             // <
  GT = 'GT',             // >
  LT_EQ = 'LT_EQ',       // <=
  GT_EQ = 'GT_EQ',       // >=

  // Logical Operators
  AMP_AMP = 'AMP_AMP',   // &&
  PIPE_PIPE = 'PIPE_PIPE', // ||
  BANG = 'BANG',         // !

  // Delimiters & Punctuation
  LPAREN = 'LPAREN',     // (
  RPAREN = 'RPAREN',     // )
  LBRACE = 'LBRACE',     // {
  RBRACE = 'RBRACE',     // }
  LBRACKET = 'LBRACKET', // [
  RBRACKET = 'RBRACKET', // ]
  SEMICOLON = 'SEMICOLON', // ;
  COMMA = 'COMMA',       // ,
  COLON = 'COLON',       // :

  // Special
  EOF = 'EOF',
  ERROR = 'ERROR',
}

export interface Token {
  type: TokenType;
  lexeme: string;
  literal?: number | string | boolean | null;
  line: number;       // 1-based
  column: number;     // 1-based
  start: number;      // 0-based offset
  end: number;        // 0-based offset
  span: SourceSpan;
}

export const KEYWORDS: Record<string, TokenType> = {
  let: TokenType.LET,
  if: TokenType.IF,
  else: TokenType.ELSE,
  while: TokenType.WHILE,
  fn: TokenType.FN,
  function: TokenType.FN,
  return: TokenType.RETURN,
  true: TokenType.TRUE,
  false: TokenType.FALSE,
};
