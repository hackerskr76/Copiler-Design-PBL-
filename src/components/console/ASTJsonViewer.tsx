import { useState } from 'react';
import { ASTNode } from '../../compiler/ast/nodes';
import { serializeAST, validateASTJson } from '../../compiler/ast/serialize';
import { Check, Copy, Download, FileCode, Upload } from 'lucide-react';

interface ASTJsonViewerProps {
  ast: ASTNode | null;
  onImportAST?: (importedAST: ASTNode) => void;
}

export function ASTJsonViewer({ ast, onImportAST }: ASTJsonViewerProps) {
  const [includeSpans, setIncludeSpans] = useState(true);
  const [copied, setCopied] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  const jsonString = serializeAST(ast, includeSpans);

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ast-export.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const result = validateASTJson(content);
      if (result.valid && result.ast && onImportAST) {
        setImportError(null);
        onImportAST(result.ast);
      } else {
        setImportError(result.error || 'Invalid AST JSON');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="flex flex-col h-full bg-workbench-bg overflow-hidden text-xs">
      {/* Action Bar */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-workbench-border bg-workbench-surface">
        <div className="flex items-center gap-2">
          <FileCode className="w-4 h-4 text-workbench-accent" />
          <span className="font-semibold text-workbench-bright">
            Abstract Syntax Tree Serialization (JSON)
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Include Spans Toggle */}
          <label className="flex items-center gap-1.5 text-[11px] text-workbench-muted hover:text-workbench-bright cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeSpans}
              onChange={(e) => setIncludeSpans(e.target.checked)}
              className="rounded bg-workbench-card border-workbench-border text-workbench-accent focus:ring-0"
            />
            <span>Include Source Spans</span>
          </label>

          <span className="text-workbench-border">|</span>

          {/* Copy Button */}
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 px-2.5 py-1 bg-workbench-card hover:bg-workbench-hover text-workbench-text hover:text-workbench-bright rounded border border-workbench-border transition-colors text-[11px]"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-workbench-success" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy JSON'}</span>
          </button>

          {/* Download Button */}
          <button
            onClick={handleDownload}
            className="flex items-center gap-1 px-2.5 py-1 bg-workbench-card hover:bg-workbench-hover text-workbench-text hover:text-workbench-bright rounded border border-workbench-border transition-colors text-[11px]"
          >
            <Download className="w-3.5 h-3.5 text-workbench-accent" />
            <span>Download</span>
          </button>

          {/* Import JSON Input */}
          {onImportAST && (
            <label className="flex items-center gap-1 px-2.5 py-1 bg-workbench-card hover:bg-workbench-hover text-workbench-text hover:text-workbench-bright rounded border border-workbench-border transition-colors text-[11px] cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-workbench-purple" />
              <span>Import</span>
              <input
                type="file"
                accept=".json"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          )}
        </div>
      </div>

      {importError && (
        <div className="px-3 py-1.5 bg-rose-950/40 border-b border-rose-600/40 text-rose-300 text-[11px]">
          JSON Import Error: {importError}
        </div>
      )}

      {/* JSON Viewer Pre */}
      <div className="flex-1 overflow-auto p-3 font-mono text-[11px] text-workbench-bright leading-relaxed">
        <pre>{jsonString}</pre>
      </div>
    </div>
  );
}
