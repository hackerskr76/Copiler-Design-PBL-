import { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import {
  ReactFlow,
  Controls,
  Background,
  MiniMap,
  useNodesState,
  useEdgesState,
  useReactFlow,
  ReactFlowProvider,
  Node,
  Edge,
  BackgroundVariant,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  Download,
  Eye,
  RefreshCw,
  Search,
  TreeDeciduous,
  Zap,
  Layers,
} from 'lucide-react';
import { toPng, toSvg } from 'html-to-image';
import { ASTNode, ProgramNode } from '../../compiler/ast/nodes';
import { CSTNode } from '../../compiler/cst/cst';
import { OptimizationResult } from '../../compiler/optimizer/constantFolding';
import { CustomASTNode } from './CustomASTNode';
import { convertASTToGraph, convertCSTToGraph, GraphNode } from './astToGraph';
import { getLayoutedElements } from './treeLayout';

interface ASTCanvasProps {
  ast: ProgramNode | null;
  cst: CSTNode | null;
  optimization: OptimizationResult | null;
  selectedNodeId: string | null;
  onSelectNode: (node: ASTNode | CSTNode | null) => void;
  viewMode: 'ast' | 'cst';
  onViewModeChange: (mode: 'ast' | 'cst') => void;
  showOptimized: boolean;
  onToggleOptimized: (val: boolean) => void;
  isInspectorCollapsed?: boolean;
  onToggleInspector?: () => void;
}

const nodeTypes = {
  customASTNode: CustomASTNode,
};

function InnerASTCanvas({
  ast,
  cst,
  optimization,
  selectedNodeId,
  onSelectNode,
  viewMode,
  onViewModeChange,
  showOptimized,
  onToggleOptimized,
  isInspectorCollapsed,
  onToggleInspector,
}: ASTCanvasProps) {
  const reactFlowInstance = useReactFlow();
  const reactFlowWrapper = useRef<HTMLDivElement>(null);

  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [collapsedNodeIds, setCollapsedNodeIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [isExporting, setIsExporting] = useState(false);

  const toggleCollapse = useCallback((nodeId: string) => {
    setCollapsedNodeIds((prev) => {
      const next = new Set(prev);
      if (next.has(nodeId)) {
        next.delete(nodeId);
      } else {
        next.add(nodeId);
      }
      return next;
    });
  }, []);

  // Determine current active tree data
  const currentTree = useMemo(() => {
    if (viewMode === 'cst') {
      return convertCSTToGraph(cst, collapsedNodeIds, toggleCollapse);
    }
    const targetAST = showOptimized && optimization ? optimization.optimizedAST : ast;
    return convertASTToGraph(targetAST, collapsedNodeIds, toggleCollapse);
  }, [viewMode, ast, cst, optimization, showOptimized, collapsedNodeIds, toggleCollapse]);

  // Compute hierarchical layout with dagre
  const applyLayout = useCallback(() => {
    const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
      currentTree.nodes,
      currentTree.edges,
      'TB'
    );

    const styledNodes = layoutedNodes.map((n) => {
      const isSelected = n.id === selectedNodeId;
      const matchesSearch =
        searchQuery.trim().length > 0 &&
        (n.data.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (n.data.subtitle && n.data.subtitle.toLowerCase().includes(searchQuery.toLowerCase())));

      return {
        ...n,
        selected: isSelected,
        className: matchesSearch ? '!ring-2 !ring-workbench-warning !shadow-workbench-warning/40' : '',
      };
    });

    setNodes(styledNodes);
    setEdges(layoutedEdges);

    setTimeout(() => {
      reactFlowInstance.fitView({ padding: 0.2, duration: 400 });
    }, 50);
  }, [currentTree, selectedNodeId, searchQuery, setNodes, setEdges, reactFlowInstance]);

  useEffect(() => {
    applyLayout();
  }, [applyLayout]);

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      const graphNode = node as unknown as GraphNode;
      onSelectNode(graphNode.data.rawNode);
    },
    [onSelectNode]
  );

  const onPaneClick = useCallback(() => {
    onSelectNode(null);
  }, [onSelectNode]);

  // Graph export triggers
  const exportAsImage = async (format: 'png' | 'svg') => {
    if (!reactFlowWrapper.current) return;
    setIsExporting(true);

    try {
      const flowElement = reactFlowWrapper.current.querySelector('.react-flow__viewport') as HTMLElement;
      if (!flowElement) return;

      const filter = (node: HTMLElement) => {
        return !node.classList?.contains('react-flow__minimap') && !node.classList?.contains('react-flow__controls');
      };

      let dataUrl = '';
      if (format === 'png') {
        dataUrl = await toPng(reactFlowWrapper.current, {
          backgroundColor: '#0d1117',
          filter: filter as any,
          pixelRatio: 2,
        });
      } else {
        dataUrl = await toSvg(reactFlowWrapper.current, {
          backgroundColor: '#0d1117',
          filter: filter as any,
        });
      }

      const link = document.createElement('a');
      link.download = `ast-studio-graph.${format}`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed to export graph image:', err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div ref={reactFlowWrapper} className="relative w-full h-full bg-workbench-bg overflow-hidden select-none">
      {/* Top Toolbar */}
      <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* Left: View Mode Toggles */}
        <div className="flex items-center gap-1.5 p-1 bg-workbench-surface/90 backdrop-blur-md rounded-lg border border-workbench-border shadow-lg pointer-events-auto">
          <button
            onClick={() => onViewModeChange('ast')}
            className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
              viewMode === 'ast'
                ? 'bg-workbench-accent text-white shadow-sm'
                : 'text-workbench-muted hover:text-workbench-bright hover:bg-workbench-card'
            }`}
          >
            <TreeDeciduous className="w-3.5 h-3.5" />
            Abstract Syntax Tree (AST)
          </button>

          <button
            onClick={() => onViewModeChange('cst')}
            className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
              viewMode === 'cst'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-workbench-muted hover:text-workbench-bright hover:bg-workbench-card'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Concrete Parse Tree (CST)
          </button>
        </div>

        {/* Center: Search Node */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-workbench-surface/90 backdrop-blur-md rounded-lg border border-workbench-border shadow-lg pointer-events-auto">
          <Search className="w-3.5 h-3.5 text-workbench-muted" />
          <input
            type="text"
            placeholder="Search nodes by name/type..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-36 md:w-48 bg-transparent text-xs text-workbench-bright placeholder:text-workbench-muted/60 focus:outline-none font-mono"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="text-[10px] text-workbench-muted hover:text-workbench-bright"
            >
              ✕
            </button>
          )}
        </div>

        {/* Right: Optimization & Export Buttons */}
        <div className="flex items-center gap-1.5 pointer-events-auto">
          {viewMode === 'ast' && optimization && optimization.foldCount > 0 && (
            <button
              onClick={() => onToggleOptimized(!showOptimized)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border shadow-lg backdrop-blur-md transition-all ${
                showOptimized
                  ? 'bg-amber-600 text-white border-amber-500 shadow-amber-600/20'
                  : 'bg-workbench-surface/90 text-workbench-text border-workbench-border hover:border-amber-500/50 hover:text-amber-400'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              {showOptimized ? 'Optimized Tree (Active)' : `Fold Constants (${optimization.foldCount})`}
            </button>
          )}

          <button
            onClick={() => applyLayout()}
            title="Reset and re-layout graph"
            className="p-1.5 bg-workbench-surface/90 backdrop-blur-md text-workbench-muted hover:text-workbench-bright rounded-lg border border-workbench-border shadow-lg transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => exportAsImage('png')}
            disabled={isExporting}
            title="Export visual graph as PNG"
            className="flex items-center gap-1 px-2.5 py-1.5 bg-workbench-surface/90 backdrop-blur-md text-xs text-workbench-text hover:text-workbench-bright rounded-lg border border-workbench-border shadow-lg transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>PNG</span>
          </button>

          <button
            onClick={() => exportAsImage('svg')}
            disabled={isExporting}
            title="Export visual graph as SVG"
            className="flex items-center gap-1 px-2.5 py-1.5 bg-workbench-surface/90 backdrop-blur-md text-xs text-workbench-text hover:text-workbench-bright rounded-lg border border-workbench-border shadow-lg transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>SVG</span>
          </button>

          {onToggleInspector && (
            <button
              onClick={onToggleInspector}
              title={isInspectorCollapsed ? 'Open Node Inspector' : 'Collapse Node Inspector'}
              className={`hidden lg:flex items-center gap-1 px-2.5 py-1.5 backdrop-blur-md text-xs rounded-lg border shadow-lg transition-colors ${
                !isInspectorCollapsed
                  ? 'bg-workbench-card text-workbench-accent border-workbench-border'
                  : 'bg-workbench-surface/90 text-workbench-muted hover:text-workbench-bright border-workbench-border'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Inspector</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Graph Canvas */}
      {nodes.length > 0 ? (
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={onNodeClick}
          onPaneClick={onPaneClick}
          nodeTypes={nodeTypes}
          fitView
          minZoom={0.1}
          maxZoom={2.5}
          proOptions={{ hideAttribution: true }}
        >
          <Background color="#30363d" gap={18} size={1} variant={BackgroundVariant.Dots} />
          <Controls className="!bg-workbench-surface !border-workbench-border !fill-workbench-bright [&>button]:!border-workbench-border [&>button]:!bg-workbench-surface [&>button]:!text-workbench-bright hover:[&>button]:!bg-workbench-card" />
          <MiniMap
            nodeStrokeColor="#58a6ff"
            nodeColor="#21262d"
            maskColor="rgba(13, 17, 23, 0.75)"
            className="!bg-workbench-surface/90 !border-workbench-border !rounded-lg overflow-hidden shadow-xl"
          />
        </ReactFlow>
      ) : (
        <div className="flex flex-col items-center justify-center h-full text-center px-4">
          <TreeDeciduous className="w-12 h-12 text-workbench-muted/40 mb-3" />
          <h3 className="text-sm font-semibold text-workbench-bright">No Syntax Tree Available</h3>
          <p className="text-xs text-workbench-muted max-w-sm mt-1">
            Write or select a MiniLang program in the editor. Valid code is parsed automatically to generate the interactive tree graph.
          </p>
        </div>
      )}
    </div>
  );
}

export function ASTCanvas(props: ASTCanvasProps) {
  return (
    <ReactFlowProvider>
      <InnerASTCanvas {...props} />
    </ReactFlowProvider>
  );
}
