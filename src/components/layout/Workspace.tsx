import { useState, useEffect, useCallback } from 'react';
import { CodeEditor } from '../editor/CodeEditor';
import { ASTCanvas } from '../visualizer/ASTCanvas';
import { NodeInspector } from '../inspector/NodeInspector';
import { ConsolePanel } from '../console/ConsolePanel';
import { ASTNode } from '../../compiler/ast/nodes';
import { CSTNode } from '../../compiler/cst/cst';
import { compileSource, CompilationResult } from '../../compiler/index';
import { SAMPLE_PROGRAMS, SampleProgram } from '../../examples/examples';
import {
  Code2,
  Layers,
  TreeDeciduous,
} from 'lucide-react';

export function Workspace() {
  const [code, setCode] = useState<string>(SAMPLE_PROGRAMS[0].code);
  const [activeSampleId, setActiveSampleId] = useState<string>(SAMPLE_PROGRAMS[0].id);
  const [compilationResult, setCompilationResult] = useState<CompilationResult>(() =>
    compileSource(SAMPLE_PROGRAMS[0].code, true)
  );
  const [selectedNode, setSelectedNode] = useState<ASTNode | CSTNode | null>(null);
  const [targetLine, setTargetLine] = useState<number | null>(null);

  // View state
  const [viewMode, setViewMode] = useState<'ast' | 'cst'>('ast');
  const [showOptimized, setShowOptimized] = useState(false);
  const [isConsoleCollapsed, setIsConsoleCollapsed] = useState(false);
  const [isInspectorCollapsed, setIsInspectorCollapsed] = useState(false);

  // Responsive active panel for small screens (< 1024px)
  const [mobileTab, setMobileTab] = useState<'editor' | 'tree' | 'inspector'>('tree');

  const runAnalysis = useCallback((sourceToAnalyze: string) => {
    const result = compileSource(sourceToAnalyze, true);
    setCompilationResult(result);
  }, []);

  // Auto-analyze when code changes
  useEffect(() => {
    const timer = setTimeout(() => {
      runAnalysis(code);
    }, 250);
    return () => clearTimeout(timer);
  }, [code, runAnalysis]);

  const handleSelectSample = (sample: SampleProgram) => {
    setCode(sample.code);
    setActiveSampleId(sample.id);
    setSelectedNode(null);
  };

  const handleJumpToLine = (line: number) => {
    setTargetLine(line);
    // On small screens, switch to editor tab so user sees the jump
    if (window.innerWidth < 1024) {
      setMobileTab('editor');
    }
  };

  const handleImportAST = (importedAST: ASTNode) => {
    // When AST is imported, update current AST visualization
    setCompilationResult((prev) => ({
      ...prev,
      ast: importedAST as any,
    }));
  };

  const handleLoadExample = (newCode: string) => {
    setCode(newCode);
    setActiveSampleId('');
    setSelectedNode(null);
  };

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-workbench-bg overflow-hidden">
      {/* Mobile Tab Switcher (< 1024px) */}
      <div className="lg:hidden flex items-center justify-around bg-workbench-surface border-b border-workbench-border text-xs py-1.5 px-2">
        <button
          onClick={() => setMobileTab('editor')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-medium ${
            mobileTab === 'editor'
              ? 'bg-workbench-accent text-white'
              : 'text-workbench-muted'
          }`}
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>Editor</span>
        </button>

        <button
          onClick={() => setMobileTab('tree')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-medium ${
            mobileTab === 'tree'
              ? 'bg-workbench-accent text-white'
              : 'text-workbench-muted'
          }`}
        >
          <TreeDeciduous className="w-3.5 h-3.5" />
          <span>Tree Graph</span>
        </button>

        <button
          onClick={() => setMobileTab('inspector')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-medium ${
            mobileTab === 'inspector'
              ? 'bg-workbench-accent text-white'
              : 'text-workbench-muted'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Inspector</span>
        </button>
      </div>

      {/* Main Workspace 3-Column Split */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* Left Column: Code Editor */}
        <div
          className={`${
            mobileTab === 'editor' ? 'flex' : 'hidden'
          } lg:flex flex-col w-full lg:w-[380px] xl:w-[420px] 2xl:w-[460px] shrink-0 border-r border-workbench-border`}
        >
          <CodeEditor
            code={code}
            onChange={setCode}
            diagnostics={compilationResult.diagnostics}
            onSelectSample={handleSelectSample}
            activeSampleId={activeSampleId}
            onRunAnalyse={() => runAnalysis(code)}
            targetLine={targetLine}
          />
        </div>

        {/* Center Column: AST Tree Visualizer Canvas */}
        <div
          className={`${
            mobileTab === 'tree' ? 'flex' : 'hidden'
          } lg:flex flex-col flex-1 min-w-0 h-full relative`}
        >
          <ASTCanvas
            ast={compilationResult.ast}
            cst={compilationResult.cst}
            optimization={compilationResult.optimization}
            selectedNodeId={selectedNode?.id || null}
            onSelectNode={setSelectedNode}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            showOptimized={showOptimized}
            onToggleOptimized={setShowOptimized}
            isInspectorCollapsed={isInspectorCollapsed}
            onToggleInspector={() => setIsInspectorCollapsed(!isInspectorCollapsed)}
          />
        </div>

        {/* Right Column: Node Inspector */}
        {!isInspectorCollapsed && (
          <div
            className={`${
              mobileTab === 'inspector' ? 'flex' : 'hidden'
            } lg:flex flex-col w-full lg:w-[300px] xl:w-[340px] shrink-0 border-l border-workbench-border`}
          >
            <NodeInspector
              selectedNode={selectedNode}
              astRoot={compilationResult.ast}
              onSelectNode={setSelectedNode}
              onJumpToLine={handleJumpToLine}
            />
          </div>
        )}
      </div>

      {/* Bottom Panel: Resizable/Collapsible Compiler Console */}
      <div
        className={`transition-all duration-200 shrink-0 ${
          isConsoleCollapsed ? 'h-9' : 'h-56 sm:h-64 md:h-72'
        }`}
      >
        <ConsolePanel
          tokens={compilationResult.tokens}
          diagnostics={compilationResult.diagnostics}
          ast={compilationResult.ast}
          statistics={compilationResult.statistics}
          traceSteps={compilationResult.traceSteps}
          onJumpToLine={handleJumpToLine}
          onImportAST={handleImportAST}
          onLoadExample={handleLoadExample}
          isCollapsed={isConsoleCollapsed}
          onToggleCollapse={() => setIsConsoleCollapsed(!isConsoleCollapsed)}
        />
      </div>
    </div>
  );
}
