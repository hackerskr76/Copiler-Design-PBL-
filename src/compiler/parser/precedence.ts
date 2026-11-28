import { TokenType } from '../lexer/Token';

export enum Precedence {
  LOWEST = 0,
  ASSIGNMENT = 1,   // =
  LOGICAL_OR = 2,   // ||
  LOGICAL_AND = 3,  // &&
  EQUALITY = 4,     // == !=
  RELATIONAL = 5,   // < > <= >=
  SUM = 6,          // + -
  PRODUCT = 7,      // * / %
  PREFIX = 8,       // -X !X +X
  CALL = 9,         // myFunction(x)
}

export const TOKEN_PRECEDENCE: Partial<Record<TokenType, Precedence>> = {
  [TokenType.EQUALS]: Precedence.ASSIGNMENT,
  [TokenType.PIPE_PIPE]: Precedence.LOGICAL_OR,
  [TokenType.AMP_AMP]: Precedence.LOGICAL_AND,
  [TokenType.EQ_EQ]: Precedence.EQUALITY,
  [TokenType.BANG_EQ]: Precedence.EQUALITY,
  [TokenType.LT]: Precedence.RELATIONAL,
  [TokenType.GT]: Precedence.RELATIONAL,
  [TokenType.LT_EQ]: Precedence.RELATIONAL,
  [TokenType.GT_EQ]: Precedence.RELATIONAL,
  [TokenType.PLUS]: Precedence.SUM,
  [TokenType.MINUS]: Precedence.SUM,
  [TokenType.STAR]: Precedence.PRODUCT,
  [TokenType.SLASH]: Precedence.PRODUCT,
  [TokenType.PERCENT]: Precedence.PRODUCT,
  [TokenType.LPAREN]: Precedence.CALL,
};

export function getTokenPrecedence(type: TokenType): Precedence {
  return TOKEN_PRECEDENCE[type] ?? Precedence.LOWEST;
}
