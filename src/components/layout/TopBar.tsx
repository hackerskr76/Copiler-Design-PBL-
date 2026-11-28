import { useState } from 'react';
import {
  BookOpen,
  Code2,
  Download,
  HelpCircle,
  Play,
  RotateCcw,
  TreeDeciduous,
  X,
} from 'lucide-react';
import { Diagnostic } from '../../compiler/diagnostics/Diagnostic';

interface TopBarProps {
  onRunAnalyse: () => void;
  onReset: () => void;
  diagnostics: Diagnostic[];
  onExportJson: () => void;
  isAnalysing?: boolean;
}

export function TopBar({
  onRunAnalyse,
  onReset,
  diagnostics,
  onExportJson,
  isAnalysing,
}: TopBarProps) {
  const [showGrammarModal, setShowGrammarModal] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);

  const errorCount = diagnostics.filter((d) => d.severity === 'error').length;
  const warningCount = diagnostics.filter((d) => d.severity === 'warning').length;

  return (
    <>
      <header className="h-13 bg-workbench-surface border-b border-workbench-border px-4 flex items-center justify-between select-none shrink-0 z-20">
        {/* Left: Branding & Language Indicator */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-workbench-accent via-indigo-600 to-purple-600 flex items-center justify-center shadow-md shadow-workbench-accent/20">
              <TreeDeciduous className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm tracking-tight text-workbench-bright">
                  AST Studio
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-workbench-card text-workbench-accent border border-workbench-border font-semibold">
                  v1.0
                </span>
              </div>
              <p className="text-[10px] text-workbench-muted hidden sm:block">
                Abstract Syntax Tree Generator & Visualiser
              </p>
            </div>
          </div>

          <div className="h-5 w-px bg-workbench-border mx-1 hidden sm:block" />

          {/* Grammar & Language Badge */}
          <button
            onClick={() => setShowGrammarModal(true)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-workbench-card/80 hover:bg-workbench-card border border-workbench-border text-xs text-workbench-text hover:text-workbench-bright transition-colors"
          >
            <Code2 className="w-3.5 h-3.5 text-workbench-accent" />
            <span>MiniLang Grammar</span>
          </button>
        </div>

        {/* Center: Compilation Status */}
        <div className="hidden md:flex items-center gap-2">
          {errorCount > 0 ? (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
              <span>Compilation Failed ({errorCount} error{errorCount === 1 ? '' : 's'})</span>
            </div>
          ) : warningCount > 0 ? (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span>Parsed with Warnings ({warningCount})</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Pipeline Clean • AST Synchronized</span>
            </div>
          )}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={onReset}
            title="Reset code to default"
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-workbench-card hover:bg-workbench-hover border border-workbench-border text-workbench-muted hover:text-workbench-bright text-xs transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            onClick={onExportJson}
            title="Export AST as formatted JSON"
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-workbench-card hover:bg-workbench-hover border border-workbench-border text-workbench-muted hover:text-workbench-bright text-xs transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-workbench-purple" />
            <span className="hidden sm:inline">Export JSON</span>
          </button>

          <button
            onClick={onRunAnalyse}
            disabled={isAnalysing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-workbench-accent hover:bg-workbench-accentHover text-white text-xs font-semibold shadow-md shadow-workbench-accent/20 transition-all"
          >
            <Play className="w-3.5 h-3.5 fill-white" />
            <span>Parse & Analyse</span>
          </button>

          <button
            onClick={() => setShowAboutModal(true)}
            title="About AST Studio & Compiler Design Viva Guide"
            className="p-1.5 rounded-lg text-workbench-muted hover:text-workbench-bright hover:bg-workbench-card transition-colors"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* MiniLang Grammar Modal */}
      {showGrammarModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-workbench-surface border border-workbench-border rounded-xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="px-4 py-3 border-b border-workbench-border flex items-center justify-between bg-workbench-bg/70">
              <div className="flex items-center gap-2">
                <Code2 className="w-4 h-4 text-workbench-accent" />
                <h3 className="font-semibold text-workbench-bright text-sm">
                  MiniLang Formal Grammar Specification
                </h3>
              </div>
              <button
                onClick={() => setShowGrammarModal(false)}
                className="text-workbench-muted hover:text-workbench-bright"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-4 text-xs font-mono text-workbench-text leading-relaxed">
              <div>
                <span className="text-workbench-accent font-bold">1. Program & Statements:</span>
                <pre className="mt-1 p-2.5 rounded bg-workbench-bg border border-workbench-border">
{`Program        ::= Statement* EOF
Statement      ::= VarDecl | FnDecl | IfStmt | WhileStmt | ReturnStmt | Block | ExprStmt
VarDecl        ::= "let" IDENTIFIER ("=" Expression)? ";"
FnDecl         ::= ("fn" | "function") IDENTIFIER "(" ParameterList? ")" Block
ParameterList  ::= IDENTIFIER ("," IDENTIFIER)*
IfStmt         ::= "if" "("? Expression ")"? Statement ("else" Statement)?
WhileStmt      ::= "while" "("? Expression ")"? Statement
ReturnStmt     ::= "return" Expression? ";"
Block          ::= "{" Statement* "}"
ExprStmt       ::= Expression ";"`}
                </pre>
              </div>

              <div>
                <span className="text-workbench-orange font-bold">2. Expression Precedence (Pratt Parser):</span>
                <pre className="mt-1 p-2.5 rounded bg-workbench-bg border border-workbench-border">
{`Expression     ::= Assignment
Assignment     ::= IDENTIFIER "=" Expression | LogicalOr
LogicalOr      ::= LogicalAnd ("||" LogicalAnd)*
LogicalAnd     ::= Equality ("&&" Equality)*
Equality       ::= Relational (("==" | "!=") Relational)*
Relational     ::= Additive (("<" | "<=" | ">" | ">=") Additive)*
Additive       ::= Multiplicative (("+" | "-") Multiplicative)*
Multiplicative ::= Unary (("*" | "/" | "%") Unary)*
Unary          ::= ("-" | "+" | "!") Unary | Call
Call           ::= Primary ("(" ArgumentList? ")")*
Primary        ::= NUMBER | STRING | BOOLEAN | IDENTIFIER | "(" Expression ")"`}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* About & Viva Guide Modal */}
      {showAboutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-workbench-surface border border-workbench-border rounded-xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden text-xs">
            <div className="px-4 py-3 border-b border-workbench-border flex items-center justify-between bg-workbench-bg/70">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-workbench-accent" />
                <h3 className="font-semibold text-workbench-bright text-sm">
                  AST Studio — Compiler Design Academic Project
                </h3>
              </div>
              <button
                onClick={() => setShowAboutModal(false)}
                className="text-workbench-muted hover:text-workbench-bright"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-workbench-text leading-relaxed">
              <div className="space-y-1">
                <h4 className="font-semibold text-workbench-bright text-sm">Overview</h4>
                <p>
                  <strong>AST Studio</strong> is a complete, educational compiler explorer demonstrating real compiler frontend architecture: handwritten lexical analysis, Pratt top-down operator precedence expression parsing, recursive-descent statement parsing, semantic analysis with symbol tables, and AST constant folding optimization.
                </p>
              </div>

              <div className="space-y-2 border-t border-workbench-border/60 pt-3">
                <h4 className="font-semibold text-workbench-bright text-sm">Viva Q&A Highlights</h4>
                <div className="space-y-2">
                  <div className="p-2.5 rounded bg-workbench-card/50 border border-workbench-border/50">
                    <span className="font-semibold text-workbench-accent block mb-0.5">
                      Q: Why use Pratt Parsing for expressions instead of standard recursive descent?
                    </span>
                    <p className="text-[11px] text-workbench-muted">
                      Pratt parsing handles arbitrary operator precedence and associativity without creating deep, repetitive non-terminal chains in the call stack or grammar, making it far cleaner and faster for arithmetic and logical operators.
                    </p>
                  </div>

                  <div className="p-2.5 rounded bg-workbench-card/50 border border-workbench-border/50">
                    <span className="font-semibold text-workbench-accent block mb-0.5">
                      Q: What is the fundamental difference between an AST and a Concrete Parse Tree (CST)?
                    </span>
                    <p className="text-[11px] text-workbench-muted">
                      A Parse Tree (CST) represents the exact concrete grammar derivation with every terminal punctuation token (parentheses, semicolons). An AST strips this syntax scaffolding and retains only the essential semantic hierarchy required by compiler backends.
                    </p>
                  </div>
                </div>
              </div>

              <div className="border-t border-workbench-border/60 pt-3 text-[11px] text-workbench-muted flex items-center justify-between">
                <span>Built with React 18, TypeScript, Vite, Tailwind CSS, Monaco Editor, & React Flow.</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
