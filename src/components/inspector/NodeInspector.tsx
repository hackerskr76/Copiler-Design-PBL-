import { useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronRight,
  Copy,
  Layers,
  MapPin,
} from 'lucide-react';
import { ASTNode } from '../../compiler/ast/nodes';
import { CSTNode } from '../../compiler/cst/cst';
import {
  findParentNode,
  getChildren,
  getNodeEducationalExplanation,
} from '../../compiler/ast/traversal';

interface NodeInspectorProps {
  selectedNode: ASTNode | CSTNode | null;
  astRoot: ASTNode | null;
  onSelectNode: (node: ASTNode | CSTNode | null) => void;
  onJumpToLine: (line: number) => void;
}

export function NodeInspector({
  selectedNode,
  astRoot,
  onSelectNode,
  onJumpToLine,
}: NodeInspectorProps) {
  const [copied, setCopied] = useState(false);

  if (!selectedNode) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 text-center bg-workbench-surface text-workbench-muted">
        <Layers className="w-10 h-10 text-workbench-muted/30 mb-3" />
        <h3 className="text-xs font-semibold text-workbench-bright mb-1">Node Inspector</h3>
        <p className="text-[11px] max-w-[200px] leading-relaxed">
          Click any node in the tree visualizer to inspect its compiler properties, grammar category, source span, and educational explanation.
        </p>
      </div>
    );
  }

  // Check if it's a CSTNode or ASTNode
  const isCST = 'isTerminal' in selectedNode;
  const isAST = !isCST && 'type' in selectedNode;

  const parentNode = isAST && astRoot ? findParentNode(astRoot, selectedNode.id) : null;
  const children = isAST ? getChildren(selectedNode as ASTNode) : isCST ? (selectedNode as CSTNode).children : [];

  const explanation = isAST
    ? getNodeEducationalExplanation(selectedNode as ASTNode)
    : isCST
    ? (selectedNode as CSTNode).isTerminal
      ? `A terminal leaf token '${(selectedNode as CSTNode).name}'. Terminal symbols correspond directly to lexemes in the source token stream.`
      : `A grammar non-terminal rule derivation: ${(selectedNode as CSTNode).rule || (selectedNode as CSTNode).name}.`
    : '';

  const jsonSnippet = JSON.stringify(selectedNode, null, 2);

  const handleCopyJson = () => {
    navigator.clipboard.writeText(jsonSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const span = isAST ? (selectedNode as ASTNode).span : isCST ? (selectedNode as CSTNode).token?.span : undefined;

  return (
    <div className="flex flex-col h-full bg-workbench-surface border-l border-workbench-border overflow-y-auto">
      {/* Header */}
      <div className="px-4 py-3 border-b border-workbench-border bg-workbench-bg/70 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-workbench-accent" />
          <span className="text-xs font-semibold text-workbench-bright">Node Inspector</span>
        </div>

        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-workbench-card text-workbench-accent border border-workbench-border">
          {selectedNode.id}
        </span>
      </div>

      <div className="p-4 space-y-4 text-xs">
        {/* Basic Properties Card */}
        <div className="p-3 rounded-lg bg-workbench-card/70 border border-workbench-border/80 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-workbench-muted text-[11px]">Type:</span>
            <span className="font-mono font-semibold text-workbench-bright">
              {isAST ? (selectedNode as ASTNode).type : (selectedNode as CSTNode).name}
            </span>
          </div>

          {isAST && (
            <div className="flex items-center justify-between">
              <span className="text-workbench-muted text-[11px]">Category:</span>
              <span className="capitalize px-1.5 py-0.5 rounded text-[10px] font-medium bg-workbench-surface border border-workbench-border text-workbench-text">
                {(selectedNode as ASTNode).category}
              </span>
            </div>
          )}

          {/* Specific Node Attributes */}
          {'operator' in selectedNode && (
            <div className="flex items-center justify-between">
              <span className="text-workbench-muted text-[11px]">Operator:</span>
              <span className="font-mono text-workbench-orange font-bold text-sm bg-workbench-surface px-2 py-0.5 rounded border border-workbench-border">
                {String((selectedNode as any).operator)}
              </span>
            </div>
          )}

          {'name' in selectedNode && isAST && (
            <div className="flex items-center justify-between">
              <span className="text-workbench-muted text-[11px]">Identifier Name:</span>
              <span className="font-mono text-workbench-success font-semibold">
                {String((selectedNode as any).name)}
              </span>
            </div>
          )}

          {'value' in selectedNode && (
            <div className="flex items-center justify-between">
              <span className="text-workbench-muted text-[11px]">Literal Value:</span>
              <span className="font-mono text-workbench-purple font-semibold">
                {JSON.stringify((selectedNode as any).value)}
              </span>
            </div>
          )}

          {/* Source Location */}
          {span && (
            <div className="flex items-center justify-between pt-1 border-t border-workbench-border/50">
              <span className="text-workbench-muted text-[11px] flex items-center gap-1">
                <MapPin className="w-3 h-3 text-workbench-accent" />
                Source Span:
              </span>
              <button
                onClick={() => onJumpToLine(span.startLine)}
                title="Jump to line in editor"
                className="font-mono text-[10px] text-workbench-accent hover:underline flex items-center gap-0.5"
              >
                Line {span.startLine}, Col {span.startColumn}
                <ChevronRight className="w-2.5 h-2.5" />
              </button>
            </div>
          )}
        </div>

        {/* Educational Explanation */}
        <div className="p-3 rounded-lg bg-blue-950/20 border border-blue-500/30 space-y-1.5">
          <div className="flex items-center gap-1.5 text-blue-400 font-medium text-[11px]">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Compiler Concept</span>
          </div>
          <p className="text-[11px] text-workbench-text leading-relaxed">
            {explanation}
          </p>
        </div>

        {/* Tree Hierarchy (Parent & Children) */}
        <div className="space-y-2">
          <span className="text-[11px] font-semibold text-workbench-bright uppercase tracking-wider block">
            Tree Hierarchy
          </span>

          {/* Parent Node */}
          <div className="p-2 rounded bg-workbench-card/40 border border-workbench-border/60">
            <span className="text-[10px] text-workbench-muted block mb-1">Parent Node:</span>
            {parentNode ? (
              <button
                onClick={() => onSelectNode(parentNode)}
                className="text-left w-full font-mono text-[11px] text-workbench-accent hover:underline flex items-center justify-between"
              >
                <span>{parentNode.type}</span>
                <span className="text-[9px] text-workbench-muted">{parentNode.id}</span>
              </button>
            ) : (
              <span className="text-[11px] text-workbench-muted italic">Root Node (No Parent)</span>
            )}
          </div>

          {/* Children List */}
          <div className="p-2 rounded bg-workbench-card/40 border border-workbench-border/60">
            <span className="text-[10px] text-workbench-muted block mb-1">
              Children ({children.length}):
            </span>
            {children.length > 0 ? (
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {children.map((child: any, idx) => (
                  <button
                    key={child.id || idx}
                    onClick={() => onSelectNode(child)}
                    className="w-full text-left font-mono text-[11px] px-1.5 py-1 rounded hover:bg-workbench-card text-workbench-text hover:text-workbench-bright flex items-center justify-between group transition-colors"
                  >
                    <span className="truncate">
                      {isAST ? child.type : child.name}
                    </span>
                    <span className="text-[9px] text-workbench-muted group-hover:text-workbench-accent">
                      {child.id}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <span className="text-[11px] text-workbench-muted italic">Leaf Node (No Children)</span>
            )}
          </div>
        </div>

        {/* Subtree JSON */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-workbench-bright uppercase tracking-wider">
              Node JSON Slice
            </span>
            <button
              onClick={handleCopyJson}
              className="flex items-center gap-1 text-[10px] text-workbench-muted hover:text-workbench-bright transition-colors"
            >
              {copied ? <Check className="w-3 h-3 text-workbench-success" /> : <Copy className="w-3 h-3" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <pre className="p-2.5 rounded-lg bg-workbench-bg border border-workbench-border text-[10px] font-mono text-workbench-text overflow-x-auto max-h-48 leading-tight">
            {jsonSnippet}
          </pre>
        </div>
      </div>
    </div>
  );
}
