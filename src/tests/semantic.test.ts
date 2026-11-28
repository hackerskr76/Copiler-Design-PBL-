import { describe, it, expect } from 'vitest';
import { Lexer } from '../compiler/lexer/Lexer';
import { Parser } from '../compiler/parser/Parser';
import { SemanticAnalyzer } from '../compiler/semantic/analyzer';

function analyzeCode(source: string) {
  const lexer = new Lexer(source);
  const { tokens } = lexer.tokenize();
  const parser = new Parser(tokens);
  const { ast } = parser.parse();
  const analyzer = new SemanticAnalyzer();
  return analyzer.analyze(ast);
}

describe('MiniLang Semantic Analyzer', () => {
  it('detects duplicate declarations in the same scope', () => {
    const code = `
      let x = 10;
      let x = 20;
    `;
    const { diagnostics } = analyzeCode(code);

    const dupErrors = diagnostics.filter((d) => d.category === 'semantic' && d.message.includes('already been declared'));
    expect(dupErrors.length).toBeGreaterThanOrEqual(1);
  });

  it('permits shadowing in a nested block scope', () => {
    const code = `
      let x = 10;
      {
        let x = 20;
        x = x + 1;
      }
      x = x + 5;
    `;
    const { diagnostics } = analyzeCode(code);

    const dupErrors = diagnostics.filter((d) => d.category === 'semantic' && d.message.includes('already been declared'));
    expect(dupErrors).toHaveLength(0);
  });

  it('detects use of undeclared variable', () => {
    const code = `
      let y = foo + 1;
    `;
    const { diagnostics } = analyzeCode(code);

    const undeclared = diagnostics.filter((d) => d.category === 'semantic' && d.message.includes('undeclared variable'));
    expect(undeclared.length).toBeGreaterThanOrEqual(1);
    expect(undeclared[0].message).toContain('foo');
  });

  it('detects assignment to undeclared variable', () => {
    const code = `
      bar = 42;
    `;
    const { diagnostics } = analyzeCode(code);

    const assignErrors = diagnostics.filter((d) => d.category === 'semantic' && d.message.includes('Cannot assign to undeclared variable'));
    expect(assignErrors.length).toBeGreaterThanOrEqual(1);
  });

  it('detects function call parameter mismatch and undeclared functions', () => {
    const code = `
      fn greet(name) {
        return name;
      }
      greet("Alice", "ExtraArg");
      unknownFunc();
    `;
    const { diagnostics } = analyzeCode(code);

    expect(diagnostics.some((d) => d.message.includes('expects 1 argument(s)'))).toBe(true);
    expect(diagnostics.some((d) => d.message.includes("undeclared function 'unknownFunc'"))).toBe(true);
  });
});
