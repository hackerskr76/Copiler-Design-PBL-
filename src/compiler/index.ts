import { Lexer } from './lexer/Lexer';
import { Token } from './lexer/Token';
import { Parser } from './parser/Parser';
import { ProgramNode } from './ast/nodes';
import { Diagnostic } from './diagnostics/Diagnostic';
import { ParseTraceStep } from './parser/ParseTrace';
import { SemanticAnalyzer } from './semantic/analyzer';
import { ConstantFolder, OptimizationResult } from './optimizer/constantFolding';
import { ASTStatistics, calculateASTStatistics } from './ast/traversal';
import { CSTBuilder, CSTNode } from './cst/cst';

export interface CompilationResult {
  tokens: Token[];
  ast: ProgramNode | null;
  cst: CSTNode | null;
  diagnostics: Diagnostic[];
  traceSteps: ParseTraceStep[];
  optimization: OptimizationResult | null;
  statistics: ASTStatistics;
  hasErrors: boolean;
}

export function compileSource(source: string, enableOptimization: boolean = true): CompilationResult {
  const startTime = performance.now();

  // 1. Lexical Analysis
  const lexer = new Lexer(source);
  const lexerResult = lexer.tokenize();

  // 2. Syntax Analysis (Pratt + Recursive Descent)
  const parser = new Parser(lexerResult.tokens);
  const parserResult = parser.parse();

  // 3. Concrete Syntax Tree (Parse Tree)
  let cst: CSTNode | null = null;
  try {
    const cstBuilder = new CSTBuilder(lexerResult.tokens);
    cst = cstBuilder.build();
  } catch {
    cst = null;
  }

  // 4. Semantic Analysis
  const semanticAnalyzer = new SemanticAnalyzer();
  const semanticResult = semanticAnalyzer.analyze(parserResult.ast);

  // Combine all diagnostics
  const allDiagnostics = [
    ...lexerResult.diagnostics,
    ...parserResult.diagnostics,
    ...semanticResult.diagnostics,
  ];

  // 5. AST Optimization (Constant Folding)
  let optimization: OptimizationResult | null = null;
  if (enableOptimization && parserResult.ast) {
    const folder = new ConstantFolder();
    optimization = folder.optimize(parserResult.ast);
  }

  const duration = Math.round((performance.now() - startTime) * 100) / 100;

  const errorCount = allDiagnostics.filter((d) => d.severity === 'error').length;
  const warningCount = allDiagnostics.filter((d) => d.severity === 'warning').length;

  // 6. Metrics & Statistics
  const statistics = calculateASTStatistics(
    parserResult.ast,
    lexerResult.tokens.length,
    duration,
    errorCount,
    warningCount
  );

  return {
    tokens: lexerResult.tokens,
    ast: parserResult.ast,
    cst,
    diagnostics: allDiagnostics,
    traceSteps: parserResult.traceSteps,
    optimization,
    statistics,
    hasErrors: errorCount > 0,
  };
}
