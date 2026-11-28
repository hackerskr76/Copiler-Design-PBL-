import { Layers, Split, TreeDeciduous } from 'lucide-react';

interface CSTComparePanelProps {
  onLoadExample: (code: string) => void;
}

export function CSTComparePanel({ onLoadExample }: CSTComparePanelProps) {
  const exampleCode = '(10 + 2) * 3;';

  return (
    <div className="flex flex-col h-full bg-workbench-bg overflow-y-auto p-4 text-xs font-sans space-y-4">
      {/* Header Banner */}
      <div className="p-3 rounded-lg bg-workbench-card/70 border border-workbench-border flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Split className="w-5 h-5 text-workbench-accent" />
          <div>
            <h3 className="font-semibold text-workbench-bright text-xs">
              Concrete Parse Tree (CST) vs. Abstract Syntax Tree (AST)
            </h3>
            <p className="text-[11px] text-workbench-muted">
              Understanding why compilers strip grammar boilerplate and punctuation during syntax analysis.
            </p>
          </div>
        </div>

        <button
          onClick={() => onLoadExample(exampleCode)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-workbench-accent hover:bg-workbench-accentHover text-white rounded text-xs font-medium transition-all shadow-sm shrink-0"
        >
          <span>Load `(10 + 2) * 3` Example</span>
        </button>
      </div>

      {/* Comparison Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Concrete Parse Tree Card */}
        <div className="p-4 rounded-lg bg-workbench-surface border border-workbench-border space-y-3">
          <div className="flex items-center gap-2 text-purple-400 font-semibold text-xs border-b border-workbench-border/60 pb-2">
            <Layers className="w-4 h-4" />
            <span>Concrete Parse Tree (Parse Tree / CST)</span>
          </div>

          <ul className="space-y-2 text-[11px] text-workbench-text leading-relaxed">
            <li className="flex items-start gap-2">
              <span className="text-workbench-purple font-bold">•</span>
              <span>
                <strong>Grammar Derivations:</strong> Contains a node for every non-terminal production rule in the formal grammar (e.g., <code>&lt;AdditiveExpr&gt;</code>, <code>&lt;MultiplicativeExpr&gt;</code>).
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-workbench-purple font-bold">•</span>
              <span>
                <strong>Concrete Punctuation:</strong> Explicitly stores delimiters and punctuation tokens like parentheses <code>'('</code>, <code>')'</code>, and semicolons <code>';'</code> as terminal leaves.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-workbench-purple font-bold">•</span>
              <span>
                <strong>High Redundancy:</strong> Contains deep chains of single-child derivation nodes that add parsing overhead without extra semantic meaning.
              </span>
            </li>
          </ul>
        </div>

        {/* Abstract Syntax Tree Card */}
        <div className="p-4 rounded-lg bg-workbench-surface border border-workbench-border space-y-3">
          <div className="flex items-center gap-2 text-workbench-accent font-semibold text-xs border-b border-workbench-border/60 pb-2">
            <TreeDeciduous className="w-4 h-4" />
            <span>Abstract Syntax Tree (AST)</span>
          </div>

          <ul className="space-y-2 text-[11px] text-workbench-text leading-relaxed">
            <li className="flex items-start gap-2">
              <span className="text-workbench-accent font-bold">•</span>
              <span>
                <strong>Pure Semantic Structure:</strong> Omits syntactic scaffolding. Operators and operands are directly linked (e.g., <code>BinaryExpression('*')</code>).
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-workbench-accent font-bold">•</span>
              <span>
                <strong>Parentheses Implicit in Hierarchy:</strong> Parentheses dictate tree grouping during Pratt parsing, but are discarded as separate nodes. For <code>(10 + 2) * 3</code>, the addition subtree simply becomes the left child of multiplication.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-workbench-accent font-bold">•</span>
              <span>
                <strong>Optimized for Compiler Backends:</strong> Minimalist representation ideal for semantic analysis, type checking, constant folding, and code generation.
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
