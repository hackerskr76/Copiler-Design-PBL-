export type DiagnosticSeverity = 'error' | 'warning' | 'info';

export type DiagnosticCategory = 'lexical' | 'syntax' | 'semantic' | 'optimizer';

export interface SourceSpan {
  start: number; // 0-based character offset
  end: number;   // 0-based character offset
  startLine: number; // 1-based
  startColumn: number; // 1-based
  endLine: number; // 1-based
  endColumn: number; // 1-based
}

export interface Diagnostic {
  id: string;
  category: DiagnosticCategory;
  severity: DiagnosticSeverity;
  message: string;
  line: number;
  column: number;
  span?: SourceSpan;
  suggestedFix?: string;
  codeSnippet?: string;
}

export function createDiagnostic(
  category: DiagnosticCategory,
  severity: DiagnosticSeverity,
  message: string,
  line: number,
  column: number,
  span?: SourceSpan,
  suggestedFix?: string
): Diagnostic {
  return {
    id: `${category}-${line}-${column}-${Math.random().toString(36).slice(2, 7)}`,
    category,
    severity,
    message,
    line,
    column,
    span,
    suggestedFix,
  };
}
