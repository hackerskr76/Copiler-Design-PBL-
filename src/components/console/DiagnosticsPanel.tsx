import { Diagnostic } from '../../compiler/diagnostics/Diagnostic';
import { AlertCircle, AlertTriangle, CheckCircle2, ChevronRight, Info, Wrench } from 'lucide-react';

interface DiagnosticsPanelProps {
  diagnostics: Diagnostic[];
  onJumpToLine: (line: number) => void;
}

export function DiagnosticsPanel({ diagnostics, onJumpToLine }: DiagnosticsPanelProps) {
  if (diagnostics.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 text-center bg-workbench-bg">
        <CheckCircle2 className="w-10 h-10 text-workbench-success/60 mb-2" />
        <h3 className="text-xs font-semibold text-workbench-bright">Clean Compilation</h3>
        <p className="text-[11px] text-workbench-muted mt-1 max-w-sm">
          No lexical, syntax, or semantic diagnostics reported. The Abstract Syntax Tree is structurally sound and validated.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-workbench-bg overflow-y-auto divide-y divide-workbench-border/40 text-xs font-sans">
      {diagnostics.map((diag) => {
        const isError = diag.severity === 'error';
        const isWarning = diag.severity === 'warning';

        return (
          <div
            key={diag.id}
            onClick={() => onJumpToLine(diag.line)}
            className="p-3 hover:bg-workbench-surface cursor-pointer transition-colors flex items-start justify-between gap-3 group"
          >
            <div className="flex items-start gap-2.5 min-w-0">
              {isError ? (
                <AlertCircle className="w-4 h-4 text-workbench-danger shrink-0 mt-0.5" />
              ) : isWarning ? (
                <AlertTriangle className="w-4 h-4 text-workbench-warning shrink-0 mt-0.5" />
              ) : (
                <Info className="w-4 h-4 text-workbench-accent shrink-0 mt-0.5" />
              )}

              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  {/* Category Badge */}
                  <span
                    className={`uppercase text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border ${
                      diag.category === 'lexical'
                        ? 'bg-amber-950/40 text-amber-300 border-amber-600/40'
                        : diag.category === 'syntax'
                        ? 'bg-rose-950/40 text-rose-300 border-rose-600/40'
                        : 'bg-purple-950/40 text-purple-300 border-purple-600/40'
                    }`}
                  >
                    {diag.category}
                  </span>

                  <span className="font-semibold text-workbench-bright text-xs">
                    {diag.message}
                  </span>
                </div>

                {diag.suggestedFix && (
                  <div className="flex items-center gap-1.5 text-[11px] text-workbench-muted bg-workbench-card/50 px-2 py-1 rounded border border-workbench-border/50">
                    <Wrench className="w-3 h-3 text-workbench-warning shrink-0" />
                    <span>Fix: {diag.suggestedFix}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="font-mono text-[11px] text-workbench-muted group-hover:text-workbench-accent transition-colors">
                Line {diag.line}:{diag.column}
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-workbench-muted group-hover:text-workbench-bright transition-colors" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
