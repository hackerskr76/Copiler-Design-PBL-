import { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import {
  ChevronDown,
  ChevronRight,
  Cpu,
  FileCode,
  FunctionSquare,
  Hash,
  Layers,
  Variable,
  Workflow,
} from 'lucide-react';
import { GraphNodeData } from './astToGraph';

function getCategoryColor(category: string, isTerminal?: boolean) {
  if (isTerminal) {
    return {
      border: 'border-emerald-500/60',
      bg: 'bg-emerald-950/40',
      badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      glow: 'shadow-emerald-500/20',
      icon: Hash,
    };
  }

  switch (category) {
    case 'program':
      return {
        border: 'border-blue-500/60',
        bg: 'bg-blue-950/40',
        badge: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
        glow: 'shadow-blue-500/20',
        icon: FileCode,
      };
    case 'declaration':
      return {
        border: 'border-cyan-500/60',
        bg: 'bg-cyan-950/40',
        badge: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
        glow: 'shadow-cyan-500/20',
        icon: Variable,
      };
    case 'function':
      return {
        border: 'border-teal-500/60',
        bg: 'bg-teal-950/40',
        badge: 'bg-teal-500/20 text-teal-300 border-teal-500/30',
        glow: 'shadow-teal-500/20',
        icon: FunctionSquare,
      };
    case 'control-flow':
      return {
        border: 'border-rose-500/60',
        bg: 'bg-rose-950/40',
        badge: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
        glow: 'shadow-rose-500/20',
        icon: Workflow,
      };
    case 'expression':
      return {
        border: 'border-amber-500/60',
        bg: 'bg-amber-950/40',
        badge: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
        glow: 'shadow-amber-500/20',
        icon: Cpu,
      };
    case 'literal':
      return {
        border: 'border-purple-500/60',
        bg: 'bg-purple-950/40',
        badge: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
        glow: 'shadow-purple-500/20',
        icon: Hash,
      };
    case 'identifier':
      return {
        border: 'border-emerald-500/60',
        bg: 'bg-emerald-950/40',
        badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
        glow: 'shadow-emerald-500/20',
        icon: Variable,
      };
    default:
      return {
        border: 'border-slate-500/60',
        bg: 'bg-slate-900/40',
        badge: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
        glow: 'shadow-slate-500/20',
        icon: Layers,
      };
  }
}

export const CustomASTNode = memo(({ data, selected }: NodeProps) => {
  const nodeData = data as unknown as GraphNodeData;
  const style = getCategoryColor(nodeData.category, nodeData.isTerminal);
  const Icon = style.icon;

  const handleCollapseClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (nodeData.onToggleCollapse) {
      nodeData.onToggleCollapse(nodeData.id);
    }
  };

  return (
    <div
      className={`relative min-w-[190px] max-w-[240px] rounded-lg border backdrop-blur-md px-3 py-2 text-left transition-all duration-200 cursor-pointer ${
        style.border
      } ${style.bg} ${
        selected
          ? `ring-2 ring-workbench-accent ring-offset-2 ring-offset-workbench-bg shadow-lg ${style.glow}`
          : 'hover:border-workbench-accent/70 hover:shadow-md'
      }`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!bg-workbench-muted !w-2 !h-2 !border-none"
      />

      {/* Top Header */}
      <div className="flex items-center justify-between gap-1.5 mb-1">
        <div className="flex items-center gap-1.5 min-w-0">
          <Icon className="w-3.5 h-3.5 shrink-0 opacity-80" />
          <span className="text-[11px] font-semibold text-workbench-bright truncate">
            {nodeData.label}
          </span>
        </div>

        {nodeData.span && (
          <span className="text-[9px] font-mono text-workbench-muted shrink-0 bg-workbench-card/60 px-1 py-0.5 rounded border border-workbench-border/40">
            L{nodeData.span.startLine}:C{nodeData.span.startColumn}
          </span>
        )}
      </div>

      {/* Subtitle / Type Details */}
      <div className="flex items-center justify-between text-[10px] text-workbench-muted">
        <span className="truncate">{nodeData.subtitle || nodeData.nodeType}</span>

        {/* Subtree collapse toggle */}
        {nodeData.childCount > 0 && (
          <button
            onClick={handleCollapseClick}
            title={nodeData.isCollapsed ? 'Expand subtree' : 'Collapse subtree'}
            className="flex items-center gap-0.5 ml-1 px-1 py-0.2 rounded bg-workbench-surface border border-workbench-border text-workbench-bright hover:bg-workbench-card text-[9px] font-mono transition-colors"
          >
            {nodeData.isCollapsed ? (
              <>
                <ChevronRight className="w-2.5 h-2.5 text-workbench-warning" />
                <span className="text-workbench-warning font-semibold">+{nodeData.childCount}</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-2.5 h-2.5" />
                <span>{nodeData.childCount}</span>
              </>
            )}
          </button>
        )}
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="!bg-workbench-muted !w-2 !h-2 !border-none"
      />
    </div>
  );
});

CustomASTNode.displayName = 'CustomASTNode';
