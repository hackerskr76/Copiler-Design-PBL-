import { useState } from 'react';
import { Token } from '../../compiler/lexer/Token';
import { Diagnostic } from '../../compiler/diagnostics/Diagnostic';
import { ASTNode } from '../../compiler/ast/nodes';
import { ASTStatistics } from '../../compiler/ast/traversal';
import { ParseTraceStep } from '../../compiler/parser/ParseTrace';
import { TokenTable } from './TokenTable';
import { DiagnosticsPanel } from './DiagnosticsPanel';
import { ASTJsonViewer } from './ASTJsonViewer';
import { StatisticsPanel } from './StatisticsPanel';
import { ParseTracePanel } from './ParseTracePanel';
import { CSTComparePanel } from './CSTComparePanel';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  FileCode,
  GitCommit,
  Hash,
  Split,
  Terminal,
} from 'lucide-react';

export type ConsoleTab =
  | 'diagnostics'
  | 'tokens'
  | 'json'
  | 'trace'
  | 'stats'
  | 'compare';

interface ConsolePanelProps {
  tokens: Token[];
  diagnostics: Diagnostic[];
  ast: ASTNode | null;
  statistics: ASTStatistics;
  traceSteps: ParseTraceStep[];
  onJumpToLine: (line: number) => void;
  onImportAST?: (ast: ASTNode) => void;
  onLoadExample: (code: string) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export function ConsolePanel({
  tokens,
  diagnostics,
  ast,
  statistics,
  traceSteps,
  onJumpToLine,
  onImportAST,
  onLoadExample,
  isCollapsed,
  onToggleCollapse,
}: ConsolePanelProps) {
  const [activeTab, setActiveTab] = useState<ConsoleTab>('diagnostics');

  const errorCount = diagnostics.filter((d) => d.severity === 'error').length;
  const warningCount = diagnostics.filter((d) => d.severity === 'warning').length;

  return (
    <div className="flex flex-col h-full bg-workbench-surface border-t border-workbench-border">
      {/* Console Tab Bar */}
      <div className="flex items-center justify-between px-2 bg-workbench-bg/95 border-b border-workbench-border select-none overflow-x-auto">
        <div className="flex items-center gap-1 py-1">
          {/* Diagnostics Tab */}
          <button
            onClick={() => {
              setActiveTab('diagnostics');
              if (isCollapsed) onToggleCollapse();
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              activeTab === 'diagnostics' && !isCollapsed
                ? 'bg-workbench-card text-workbench-bright shadow-sm border border-workbench-border'
                : 'text-workbench-muted hover:text-workbench-bright'
            }`}
          >
            {errorCount > 0 ? (
              <AlertCircle className="w-3.5 h-3.5 text-workbench-danger" />
            ) : warningCount > 0 ? (
              <AlertTriangle className="w-3.5 h-3.5 text-workbench-warning" />
            ) : (
              <Terminal className="w-3.5 h-3.5" />
            )}
            <span>Diagnostics</span>
            {(errorCount > 0 || warningCount > 0) && (
              <span
                className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full font-bold ${
                  errorCount > 0
                    ? 'bg-rose-500/20 text-rose-300'
                    : 'bg-amber-500/20 text-amber-300'
                }`}
              >
                {errorCount + warningCount}
              </span>
            )}
          </button>

          {/* Tokens Tab */}
          <button
            onClick={() => {
              setActiveTab('tokens');
              if (isCollapsed) onToggleCollapse();
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              activeTab === 'tokens' && !isCollapsed
                ? 'bg-workbench-card text-workbench-bright shadow-sm border border-workbench-border'
                : 'text-workbench-muted hover:text-workbench-bright'
            }`}
          >
            <Hash className="w-3.5 h-3.5 text-workbench-accent" />
            <span>Tokens</span>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-workbench-surface text-workbench-muted">
              {tokens.length}
            </span>
          </button>

          {/* AST JSON Tab */}
          <button
            onClick={() => {
              setActiveTab('json');
              if (isCollapsed) onToggleCollapse();
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              activeTab === 'json' && !isCollapsed
                ? 'bg-workbench-card text-workbench-bright shadow-sm border border-workbench-border'
                : 'text-workbench-muted hover:text-workbench-bright'
            }`}
          >
            <FileCode className="w-3.5 h-3.5 text-workbench-purple" />
            <span>AST JSON</span>
          </button>

          {/* Parse Trace Tab */}
          <button
            onClick={() => {
              setActiveTab('trace');
              if (isCollapsed) onToggleCollapse();
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              activeTab === 'trace' && !isCollapsed
                ? 'bg-workbench-card text-workbench-bright shadow-sm border border-workbench-border'
                : 'text-workbench-muted hover:text-workbench-bright'
            }`}
          >
            <GitCommit className="w-3.5 h-3.5 text-workbench-orange" />
            <span>Parse Trace</span>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-workbench-surface text-workbench-muted">
              {traceSteps.length}
            </span>
          </button>

          {/* Statistics Tab */}
          <button
            onClick={() => {
              setActiveTab('stats');
              if (isCollapsed) onToggleCollapse();
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              activeTab === 'stats' && !isCollapsed
                ? 'bg-workbench-card text-workbench-bright shadow-sm border border-workbench-border'
                : 'text-workbench-muted hover:text-workbench-bright'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-workbench-success" />
            <span>Statistics</span>
          </button>

          {/* CST vs AST Comparison Tab */}
          <button
            onClick={() => {
              setActiveTab('compare');
              if (isCollapsed) onToggleCollapse();
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              activeTab === 'compare' && !isCollapsed
                ? 'bg-workbench-card text-workbench-bright shadow-sm border border-workbench-border'
                : 'text-workbench-muted hover:text-workbench-bright'
            }`}
          >
            <Split className="w-3.5 h-3.5 text-cyan-400" />
            <span>AST vs CST</span>
          </button>
        </div>

        {/* Collapse / Expand Toggle */}
        <button
          onClick={onToggleCollapse}
          title={isCollapsed ? 'Expand compiler console' : 'Collapse compiler console'}
          className="p-1.5 text-workbench-muted hover:text-workbench-bright hover:bg-workbench-card rounded transition-colors"
        >
          {isCollapsed ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {/* Tab Content Body */}
      {!isCollapsed && (
        <div className="flex-1 min-h-0 bg-workbench-bg overflow-hidden">
          {activeTab === 'diagnostics' && (
            <DiagnosticsPanel diagnostics={diagnostics} onJumpToLine={onJumpToLine} />
          )}
          {activeTab === 'tokens' && (
            <TokenTable tokens={tokens} onJumpToLine={onJumpToLine} />
          )}
          {activeTab === 'json' && (
            <ASTJsonViewer ast={ast} onImportAST={onImportAST} />
          )}
          {activeTab === 'trace' && (
            <ParseTracePanel traceSteps={traceSteps} onJumpToLine={onJumpToLine} />
          )}
          {activeTab === 'stats' && (
            <StatisticsPanel statistics={statistics} />
          )}
          {activeTab === 'compare' && (
            <CSTComparePanel onLoadExample={onLoadExample} />
          )}
        </div>
      )}
    </div>
  );
}
