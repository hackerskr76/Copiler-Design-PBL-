import { useState } from 'react';
import { ParseTraceStep } from '../../compiler/parser/ParseTrace';
import {
  ChevronLeft,
  ChevronRight,
  GitCommit,
  RotateCcw,
} from 'lucide-react';

interface ParseTracePanelProps {
  traceSteps: ParseTraceStep[];
  onJumpToLine: (line: number) => void;
}

export function ParseTracePanel({ traceSteps, onJumpToLine }: ParseTracePanelProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  if (traceSteps.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 text-center bg-workbench-bg text-workbench-muted">
        <GitCommit className="w-8 h-8 opacity-40 mb-2" />
        <p className="text-xs">No parse trace recorded for empty source.</p>
      </div>
    );
  }

  const activeStep = traceSteps[Math.min(currentStepIndex, traceSteps.length - 1)];

  const handleNext = () => {
    if (currentStepIndex < traceSteps.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex((prev) => prev - 1);
    }
  };

  const handleReset = () => {
    setCurrentStepIndex(0);
  };

  return (
    <div className="flex flex-col h-full bg-workbench-bg overflow-hidden text-xs">
      {/* Navigation & Stepper Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-workbench-border bg-workbench-surface">
        <div className="flex items-center gap-2">
          <GitCommit className="w-4 h-4 text-workbench-accent" />
          <span className="font-semibold text-workbench-bright">
            Pratt Parser Execution Trace
          </span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-workbench-card text-workbench-text border border-workbench-border">
            Step {currentStepIndex + 1} of {traceSteps.length}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={handleReset}
            title="Reset to step 1"
            className="p-1 text-workbench-muted hover:text-workbench-bright hover:bg-workbench-card rounded transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handlePrev}
            disabled={currentStepIndex === 0}
            className="flex items-center gap-1 px-2 py-1 bg-workbench-card hover:bg-workbench-hover disabled:opacity-40 text-workbench-text rounded border border-workbench-border text-[11px] transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Prev</span>
          </button>

          <button
            onClick={handleNext}
            disabled={currentStepIndex === traceSteps.length - 1}
            className="flex items-center gap-1 px-2.5 py-1 bg-workbench-accent hover:bg-workbench-accentHover disabled:opacity-40 text-white rounded text-[11px] font-medium transition-colors"
          >
            <span>Next</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Active Step Highlight Card */}
      <div className="p-3 bg-workbench-surface/80 border-b border-workbench-border flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
              {activeStep.action}
            </span>
            <span className="font-semibold text-workbench-bright text-xs">
              {activeStep.description}
            </span>
          </div>

          <p className="text-[11px] text-workbench-muted">
            {activeStep.explanation}
          </p>
        </div>

        {activeStep.token && (
          <div
            onClick={() => onJumpToLine(activeStep.token!.line)}
            className="px-2.5 py-1.5 rounded bg-workbench-card border border-workbench-border flex items-center gap-2 cursor-pointer hover:border-workbench-accent shrink-0"
          >
            <span className="text-[10px] text-workbench-muted">Lookahead Token:</span>
            <span className="font-mono text-workbench-accent font-bold">
              '{activeStep.token.lexeme}'
            </span>
            <span className="text-[9px] text-workbench-muted font-mono">
              (L{activeStep.token.line}:C{activeStep.token.column})
            </span>
          </div>
        )}
      </div>

      {/* Trace Step Timeline List */}
      <div className="flex-1 overflow-y-auto divide-y divide-workbench-border/30">
        {traceSteps.map((step, idx) => {
          const isSelected = idx === currentStepIndex;
          return (
            <div
              key={step.step}
              onClick={() => setCurrentStepIndex(idx)}
              className={`p-2.5 px-3 flex items-start gap-3 cursor-pointer transition-colors ${
                isSelected
                  ? 'bg-workbench-card/90 border-l-2 border-workbench-accent'
                  : 'hover:bg-workbench-surface/50'
              }`}
            >
              <span className={`text-[10px] font-mono shrink-0 w-6 ${isSelected ? 'text-workbench-accent font-bold' : 'text-workbench-muted'}`}>
                #{step.step}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono font-semibold text-workbench-muted">
                    {step.ruleName}
                  </span>
                  <span className={`text-[11px] truncate ${isSelected ? 'text-workbench-bright font-medium' : 'text-workbench-text'}`}>
                    {step.description}
                  </span>
                </div>
              </div>

              {step.token && (
                <span className="text-[10px] font-mono text-workbench-muted shrink-0">
                  '{step.token.lexeme}'
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
