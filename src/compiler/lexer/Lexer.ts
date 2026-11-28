import { Token, TokenType, KEYWORDS } from './Token';
import { Diagnostic, createDiagnostic, SourceSpan } from '../diagnostics/Diagnostic';

export interface LexerResult {
  tokens: Token[];
  diagnostics: Diagnostic[];
}

export class Lexer {
  private source: string;
  private start: number = 0;
  private current: number = 0;
  private line: number = 1;
  private column: number = 1;
  private tokenStartLine: number = 1;
  private tokenStartColumn: number = 1;

  private tokens: Token[] = [];
  private diagnostics: Diagnostic[] = [];

  constructor(source: string) {
    this.source = source;
  }

  public tokenize(): LexerResult {
    this.tokens = [];
    this.diagnostics = [];
    this.start = 0;
    this.current = 0;
    this.line = 1;
    this.column = 1;

    while (!this.isAtEnd()) {
      this.start = this.current;
      this.tokenStartLine = this.line;
      this.tokenStartColumn = this.column;
      this.scanToken();
    }

    // Add EOF token
    const eofSpan: SourceSpan = {
      start: this.current,
      end: this.current,
      startLine: this.line,
      startColumn: this.column,
      endLine: this.line,
      endColumn: this.column,
    };

    this.tokens.push({
      type: TokenType.EOF,
      lexeme: '',
      line: this.line,
      column: this.column,
      start: this.current,
      end: this.current,
      span: eofSpan,
    });

    return {
      tokens: this.tokens,
      diagnostics: this.diagnostics,
    };
  }

  private isAtEnd(): boolean {
    return this.current >= this.source.length;
  }

  private advance(): string {
    const char = this.source.charAt(this.current);
    this.current++;
    this.column++;
    return char;
  }

  private match(expected: string): boolean {
    if (this.isAtEnd()) return false;
    if (this.source.charAt(this.current) !== expected) return false;

    this.current++;
    this.column++;
    return true;
  }

  private peek(): string {
    if (this.isAtEnd()) return '\0';
    return this.source.charAt(this.current);
  }

  private peekNext(): string {
    if (this.current + 1 >= this.source.length) return '\0';
    return this.source.charAt(this.current + 1);
  }

  private scanToken(): void {
    const c = this.advance();

    switch (c) {
      // Whitespace
      case ' ':
      case '\r':
      case '\t':
        // Ignore whitespace
        break;

      case '\n':
        this.line++;
        this.column = 1;
        break;

      // Delimiters
      case '(': this.addToken(TokenType.LPAREN); break;
      case ')': this.addToken(TokenType.RPAREN); break;
      case '{': this.addToken(TokenType.LBRACE); break;
      case '}': this.addToken(TokenType.RBRACE); break;
      case '[': this.addToken(TokenType.LBRACKET); break;
      case ']': this.addToken(TokenType.RBRACKET); break;
      case ';': this.addToken(TokenType.SEMICOLON); break;
      case ',': this.addToken(TokenType.COMMA); break;
      case ':': this.addToken(TokenType.COLON); break;

      // Operators
      case '+': this.addToken(TokenType.PLUS); break;
      case '-': this.addToken(TokenType.MINUS); break;
      case '*': this.addToken(TokenType.STAR); break;
      case '%': this.addToken(TokenType.PERCENT); break;

      case '/':
        if (this.match('/')) {
          // A single-line comment goes until the end of the line.
          while (this.peek() !== '\n' && !this.isAtEnd()) {
            this.advance();
          }
        } else if (this.match('*')) {
          // Block comment
          this.blockComment();
        } else {
          this.addToken(TokenType.SLASH);
        }
        break;

      case '!':
        this.addToken(this.match('=') ? TokenType.BANG_EQ : TokenType.BANG);
        break;

      case '=':
        this.addToken(this.match('=') ? TokenType.EQ_EQ : TokenType.EQUALS);
        break;

      case '<':
        this.addToken(this.match('=') ? TokenType.LT_EQ : TokenType.LT);
        break;

      case '>':
        this.addToken(this.match('=') ? TokenType.GT_EQ : TokenType.GT);
        break;

      case '&':
        if (this.match('&')) {
          this.addToken(TokenType.AMP_AMP);
        } else {
          this.error(
            `Unexpected character '&'. Did you mean '&&'?`,
            `Use logical AND '&&' instead of a single '&'`
          );
        }
        break;

      case '|':
        if (this.match('|')) {
          this.addToken(TokenType.PIPE_PIPE);
        } else {
          this.error(
            `Unexpected character '|'. Did you mean '||'?`,
            `Use logical OR '||' instead of a single '|'`
          );
        }
        break;

      case '"':
      case "'":
        this.stringLiteral(c);
        break;

      default:
        if (this.isDigit(c)) {
          this.numberLiteral();
        } else if (this.isAlpha(c)) {
          this.identifier();
        } else {
          this.error(
            `Unexpected character: '${c}'`,
            `Remove or replace the unrecognized character '${c}'`
          );
        }
        break;
    }
  }

  private blockComment(): void {
    const commentStartLine = this.tokenStartLine;
    const commentStartCol = this.tokenStartColumn;

    while (!this.isAtEnd()) {
      if (this.peek() === '*' && this.peekNext() === '/') {
        this.advance(); // consume '*'
        this.advance(); // consume '/'
        return;
      }
      if (this.peek() === '\n') {
        this.line++;
        this.column = 0;
      }
      this.advance();
    }

    this.diagnostics.push(
      createDiagnostic(
        'lexical',
        'error',
        'Unterminated block comment',
        commentStartLine,
        commentStartCol,
        this.createSpan(this.start, this.current, commentStartLine, commentStartCol, this.line, this.column),
        `Close the comment with '*/'`
      )
    );
  }

  private stringLiteral(quoteChar: string): void {
    let value = '';
    const startLine = this.tokenStartLine;
    const startCol = this.tokenStartColumn;

    while (this.peek() !== quoteChar && !this.isAtEnd()) {
      if (this.peek() === '\n') {
        this.line++;
        this.column = 0;
      }

      if (this.peek() === '\\') {
        this.advance(); // consume backslash
        const escaped = this.peek();
        switch (escaped) {
          case 'n': value += '\n'; this.advance(); break;
          case 't': value += '\t'; this.advance(); break;
          case 'r': value += '\r'; this.advance(); break;
          case '\\': value += '\\'; this.advance(); break;
          case '"': value += '"'; this.advance(); break;
          case "'": value += "'"; this.advance(); break;
          default:
            value += escaped;
            this.advance();
            break;
        }
      } else {
        value += this.advance();
      }
    }

    if (this.isAtEnd()) {
      this.diagnostics.push(
        createDiagnostic(
          'lexical',
          'error',
          'Unterminated string literal',
          startLine,
          startCol,
          this.createSpan(this.start, this.current, startLine, startCol, this.line, this.column),
          `Add closing quote '${quoteChar}'`
        )
      );
      return;
    }

    // Consume the closing quote
    this.advance();

    const lexeme = this.source.substring(this.start, this.current);
    this.addToken(TokenType.STRING, value, lexeme);
  }

  private numberLiteral(): void {
    while (this.isDigit(this.peek())) {
      this.advance();
    }

    // Look for a fractional part
    if (this.peek() === '.' && this.isDigit(this.peekNext())) {
      // Consume the "."
      this.advance();

      while (this.isDigit(this.peek())) {
        this.advance();
      }
    }

    // Check for invalid malformed multiple dots, like 12.34.56
    if (this.peek() === '.' && this.isDigit(this.peekNext())) {
      this.error('Malformed number literal with multiple decimal points');
      while (this.isDigit(this.peek()) || this.peek() === '.') {
        this.advance();
      }
    }

    const text = this.source.substring(this.start, this.current);
    const value = parseFloat(text);
    this.addToken(TokenType.NUMBER, value, text);
  }

  private identifier(): void {
    while (this.isAlphaNumeric(this.peek())) {
      this.advance();
    }

    const text = this.source.substring(this.start, this.current);
    const keywordType = KEYWORDS[text];

    if (keywordType !== undefined) {
      if (keywordType === TokenType.TRUE) {
        this.addToken(TokenType.BOOLEAN, true, text);
      } else if (keywordType === TokenType.FALSE) {
        this.addToken(TokenType.BOOLEAN, false, text);
      } else {
        this.addToken(keywordType, undefined, text);
      }
    } else {
      this.addToken(TokenType.IDENTIFIER, undefined, text);
    }
  }

  private isDigit(c: string): boolean {
    return c >= '0' && c <= '9';
  }

  private isAlpha(c: string): boolean {
    return (c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || c === '_';
  }

  private isAlphaNumeric(c: string): boolean {
    return this.isAlpha(c) || this.isDigit(c);
  }

  private addToken(type: TokenType, literal?: number | string | boolean | null, explicitLexeme?: string): void {
    const lexeme = explicitLexeme ?? this.source.substring(this.start, this.current);
    const span = this.createSpan(
      this.start,
      this.current,
      this.tokenStartLine,
      this.tokenStartColumn,
      this.line,
      this.column
    );

    this.tokens.push({
      type,
      lexeme,
      literal,
      line: this.tokenStartLine,
      column: this.tokenStartColumn,
      start: this.start,
      end: this.current,
      span,
    });
  }

  private error(message: string, suggestedFix?: string): void {
    const span = this.createSpan(
      this.start,
      this.current,
      this.tokenStartLine,
      this.tokenStartColumn,
      this.line,
      this.column
    );

    this.diagnostics.push(
      createDiagnostic(
        'lexical',
        'error',
        message,
        this.tokenStartLine,
        this.tokenStartColumn,
        span,
        suggestedFix
      )
    );
  }

  private createSpan(
    start: number,
    end: number,
    startLine: number,
    startColumn: number,
    endLine: number,
    endColumn: number
  ): SourceSpan {
    return {
      start,
      end,
      startLine,
      startColumn,
      endLine,
      endColumn,
    };
  }
}
