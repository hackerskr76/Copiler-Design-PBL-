import { ASTStatistics } from '../../compiler/ast/traversal';
import {
  Activity,
  AlertTriangle,
  Clock,
  Code2,
  Cpu,
  FileCode,
  Layers,
  TreeDeciduous,
  Variable,
} from 'lucide-react';

interface StatisticsPanelProps {
  statistics: ASTStatistics;
}

export function StatisticsPanel({ statistics }: StatisticsPanelProps) {
  const statCards = [
    {
      label: 'Total Tokens',
      value: statistics.totalTokens,
      desc: 'Lexemes processed by Lexer',
      icon: Code2,
      color: 'text-blue-400',
      bgColor: 'bg-blue-950/20',
      borderColor: 'border-blue-500/30',
    },
    {
      label: 'AST Node Count',
      value: statistics.totalNodes,
      desc: 'Total Abstract Syntax Tree nodes',
      icon: TreeDeciduous,
      color: 'text-cyan-400',
      bgColor: 'bg-cyan-950/20',
      borderColor: 'border-cyan-500/30',
    },
    {
      label: 'Maximum Depth',
      value: statistics.maxDepth,
      desc: 'Deepest tree hierarchy level',
      icon: Layers,
      color: 'text-purple-400',
      bgColor: 'bg-purple-950/20',
      borderColor: 'border-purple-500/30',
    },
    {
      label: 'Parse Duration',
      value: `${statistics.parseDurationMs} ms`,
      desc: 'Compilation pipeline measured time',
      icon: Clock,
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-950/20',
      borderColor: 'border-emerald-500/30',
    },
    {
      label: 'Declarations',
      value: statistics.declarationCount,
      desc: 'Variable and function declarations',
      icon: Variable,
      color: 'text-amber-400',
      bgColor: 'bg-amber-950/20',
      borderColor: 'border-amber-500/30',
    },
    {
      label: 'Expressions',
      value: statistics.expressionCount,
      desc: 'Binary, unary, and literal exprs',
      icon: Cpu,
      color: 'text-orange-400',
      bgColor: 'bg-orange-950/20',
      borderColor: 'border-orange-500/30',
    },
    {
      label: 'Statements',
      value: statistics.statementCount,
      desc: 'Control flow and compound blocks',
      icon: FileCode,
      color: 'text-teal-400',
      bgColor: 'bg-teal-950/20',
      borderColor: 'border-teal-500/30',
    },
    {
      label: 'Diagnostics',
      value: `${statistics.errorCount}E / ${statistics.warningCount}W`,
      desc: 'Detected errors and warnings',
      icon: AlertTriangle,
      color: statistics.errorCount > 0 ? 'text-rose-400' : 'text-emerald-400',
      bgColor: statistics.errorCount > 0 ? 'bg-rose-950/20' : 'bg-emerald-950/20',
      borderColor: statistics.errorCount > 0 ? 'border-rose-500/30' : 'border-emerald-500/30',
    },
  ];

  return (
    <div className="flex flex-col h-full bg-workbench-bg overflow-y-auto p-4 text-xs font-sans">
      <div className="flex items-center gap-2 mb-3">
        <Activity className="w-4 h-4 text-workbench-accent" />
        <h3 className="font-semibold text-workbench-bright text-xs">
          Compiler Pipeline Metrics & AST Statistics
        </h3>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className={`p-3 rounded-lg border ${card.borderColor} ${card.bgColor} flex flex-col justify-between`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-medium text-workbench-muted">{card.label}</span>
                <Icon className={`w-3.5 h-3.5 ${card.color}`} />
              </div>
              <div className={`text-lg font-mono font-bold ${card.color}`}>
                {card.value}
              </div>
              <p className="text-[10px] text-workbench-muted mt-1 truncate">{card.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
