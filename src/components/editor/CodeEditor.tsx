import { useRef, useEffect } from 'react';
import Editor, { Monaco, OnMount } from '@monaco-editor/react';
import type * as MonacoType from 'monaco-editor';
import { Diagnostic } from '../../compiler/diagnostics/Diagnostic';
import { SAMPLE_PROGRAMS, SampleProgram } from '../../examples/examples';
import { Play, Trash2, FileText, CheckCircle2, AlertTriangle, AlertCircle } from 'lucide-react';

interface CodeEditorProps {
  code: string;
  onChange: (value: string) => void;
  diagnostics: Diagnostic[];
  onSelectSample: (sample: SampleProgram) => void;
  activeSampleId?: string;
  onRunAnalyse: () => void;
  targetLine?: number | null;
}

export function CodeEditor({
  code,
  onChange,
  diagnostics,
  onSelectSample,
  activeSampleId,
  onRunAnalyse,
  targetLine,
}: CodeEditorProps) {
  const editorRef = useRef<MonacoType.editor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<Monaco | null>(null);

  const handleEditorDidMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    // Register MiniLang language and syntax definitions
    monaco.languages.register({ id: 'minilang' });

    monaco.languages.setMonarchTokensProvider('minilang', {
      keywords: ['let', 'if', 'else', 'while', 'fn', 'function', 'return', 'true', 'false'],
      operators: ['=', '+', '-', '*', '/', '%', '==', '!=', '<', '>', '<=', '>=', '&&', '||', '!'],
      symbols: /[=><!~?:&|+\-*\/\^%]+/,
      escapes: /\\(?:[abfnrtv\\"']|x[0-9A-Fa-f]{1,4}|u[0-9A-Fa-f]{4}|U[0-9A-Fa-f]{8})/,
      tokenizer: {
        root: [
          [/[a-zA-Z_]\w*/, {
            cases: {
              '@keywords': 'keyword',
              '@default': 'identifier',
            },
          }],
          { include: '@whitespace' },
          [/[{}()\[\]]/, '@brackets'],
          [/@symbols/, {
            cases: {
              '@operators': 'operator',
              '@default': '',
            },
          }],
          [/\d*\.\d+([eE][\-+]?\d+)?/, 'number.float'],
          [/\d+/, 'number'],
          [/[;,.]/, 'delimiter'],
          [/"([^"\\]|\\.)*"/, 'string'],
          [/'([^'\\]|\\.)*'/, 'string'],
        ],
        whitespace: [
          [/[ \t\r\n]+/, 'white'],
          [/\/\*/, 'comment', '@comment'],
          [/\/\/.*$/, 'comment'],
        ],
        comment: [
          [/[^\/*]+/, 'comment'],
          [/\/\*/, 'comment', '@push'],
          ['\\*/', 'comment', '@pop'],
          [/[\/*]/, 'comment'],
        ],
      },
    });

    // Define Monaco dark theme matching our workbench
    monaco.editor.defineTheme('minilang-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'keyword', foreground: '58a6ff', fontStyle: 'bold' },
        { token: 'identifier', foreground: 'e6edf3' },
        { token: 'number', foreground: 'bc8cff' },
        { token: 'string', foreground: 'a5d6ff' },
        { token: 'operator', foreground: 'd29922' },
        { token: 'comment', foreground: '8b949e', fontStyle: 'italic' },
        { token: 'delimiter', foreground: 'c9d1d9' },
      ],
      colors: {
        'editor.background': '#161b22',
        'editor.foreground': '#c9d1d9',
        'editorLineNumber.foreground': '#484f58',
        'editorLineNumber.activeForeground': '#58a6ff',
        'editor.selectionBackground': '#1f6feb40',
        'editor.lineHighlightBackground': '#21262d50',
      },
    });

    monaco.editor.setTheme('minilang-dark');
  };

  // Synchronize diagnostics into editor error markers
  useEffect(() => {
    if (!editorRef.current || !monacoRef.current) return;
    const model = editorRef.current.getModel();
    if (!model) return;

    const markers: MonacoType.editor.IMarkerData[] = diagnostics.map((d) => {
      const severity =
        d.severity === 'error'
          ? monacoRef.current!.MarkerSeverity.Error
          : d.severity === 'warning'
          ? monacoRef.current!.MarkerSeverity.Warning
          : monacoRef.current!.MarkerSeverity.Info;

      return {
        severity,
        message: d.message + (d.suggestedFix ? ` (Fix: ${d.suggestedFix})` : ''),
        startLineNumber: d.line,
        startColumn: d.column,
        endLineNumber: d.span?.endLine || d.line,
        endColumn: (d.span?.endColumn || d.column) + 1,
      };
    });

    monacoRef.current.editor.setModelMarkers(model, 'minilang-compiler', markers);
  }, [diagnostics]);

  // Jump to line if targetLine changes
  useEffect(() => {
    if (targetLine && editorRef.current) {
      editorRef.current.revealLineInCenter(targetLine);
      editorRef.current.setPosition({ lineNumber: targetLine, column: 1 });
      editorRef.current.focus();
    }
  }, [targetLine]);

  const errorCount = diagnostics.filter((d) => d.severity === 'error').length;
  const warningCount = diagnostics.filter((d) => d.severity === 'warning').length;

  return (
    <div className="flex flex-col h-full bg-workbench-surface border-r border-workbench-border">
      {/* Top Bar / Controls */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-workbench-border bg-workbench-bg/70 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <FileText className="w-4 h-4 text-workbench-accent shrink-0" />
          <span className="text-xs font-semibold text-workbench-bright shrink-0">Source Code</span>

          {/* Sample Selector Dropdown */}
          <select
            value={activeSampleId || ''}
            onChange={(e) => {
              const sample = SAMPLE_PROGRAMS.find((s) => s.id === e.target.value);
              if (sample) onSelectSample(sample);
            }}
            className="text-[11px] bg-workbench-card text-workbench-text border border-workbench-border rounded px-2 py-1 focus:outline-none focus:border-workbench-accent truncate max-w-[170px]"
          >
            <option value="" disabled>Select Sample Program...</option>
            {SAMPLE_PROGRAMS.map((sample) => (
              <option key={sample.id} value={sample.id}>
                {sample.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => onChange('')}
            title="Clear editor"
            className="p-1.5 text-workbench-muted hover:text-workbench-danger hover:bg-workbench-card rounded transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={onRunAnalyse}
            title="Parse and analyse code"
            className="flex items-center gap-1 px-2.5 py-1 bg-workbench-accent hover:bg-workbench-accentHover text-white text-xs font-medium rounded transition-all shadow-sm"
          >
            <Play className="w-3 h-3 fill-white" />
            <span>Parse</span>
          </button>
        </div>
      </div>

      {/* Monaco Editor Container */}
      <div className="flex-1 min-h-0">
        <Editor
          height="100%"
          language="minilang"
          theme="minilang-dark"
          value={code}
          onChange={(val) => onChange(val || '')}
          onMount={handleEditorDidMount}
          options={{
            fontSize: 13,
            fontFamily: "'Fira Code', 'JetBrains Mono', Consolas, monospace",
            minimap: { enabled: false },
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            wordWrap: 'on',
            renderWhitespace: 'selection',
            fixedOverflowWidgets: true,
            padding: { top: 8, bottom: 8 },
          }}
        />
      </div>

      {/* Editor Status Bar */}
      <div className="flex items-center justify-between px-3 py-1.5 border-t border-workbench-border bg-workbench-bg/90 text-[11px]">
        <div className="flex items-center gap-2">
          <span className="font-mono text-workbench-accent font-semibold">MiniLang v1.0</span>
          <span className="text-workbench-muted">•</span>
          <span className="text-workbench-muted">{code.split('\n').length} lines</span>
        </div>

        <div className="flex items-center gap-2">
          {errorCount > 0 ? (
            <span className="flex items-center gap-1 text-workbench-danger font-medium">
              <AlertCircle className="w-3 h-3" />
              {errorCount} {errorCount === 1 ? 'error' : 'errors'}
            </span>
          ) : warningCount > 0 ? (
            <span className="flex items-center gap-1 text-workbench-warning font-medium">
              <AlertTriangle className="w-3 h-3" />
              {warningCount} {warningCount === 1 ? 'warning' : 'warnings'}
            </span>
          ) : (
            <span className="flex items-center gap-1 text-workbench-success font-medium">
              <CheckCircle2 className="w-3 h-3" />
              Ready
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
