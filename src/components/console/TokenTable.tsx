import { useState } from 'react';
import { Token, TokenType } from '../../compiler/lexer/Token';
import { Hash, Search } from 'lucide-react';

interface TokenTableProps {
  tokens: Token[];
  onJumpToLine: (line: number) => void;
}

export function TokenTable({ tokens, onJumpToLine }: TokenTableProps) {
  const [filter, setFilter] = useState('');

  const filteredTokens = tokens.filter(
    (t) =>
      t.type.toLowerCase().includes(filter.toLowerCase()) ||
      t.lexeme.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-workbench-bg overflow-hidden text-xs">
      {/* Search / Filter Bar */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-workbench-border bg-workbench-surface">
        <div className="flex items-center gap-2">
          <Hash className="w-3.5 h-3.5 text-workbench-accent" />
          <span className="font-semibold text-workbench-bright">
            Lexical Token Stream ({tokens.length} total)
          </span>
        </div>

        <div className="flex items-center gap-1.5 px-2 py-0.5 bg-workbench-card rounded border border-workbench-border">
          <Search className="w-3 h-3 text-workbench-muted" />
          <input
            type="text"
            placeholder="Filter tokens..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-36 bg-transparent text-[11px] text-workbench-bright focus:outline-none font-mono"
          />
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full text-left border-collapse font-mono text-[11px]">
          <thead className="sticky top-0 bg-workbench-card/90 backdrop-blur-sm border-b border-workbench-border text-workbench-muted text-[10px] uppercase tracking-wider">
            <tr>
              <th className="py-2 px-3">#</th>
              <th className="py-2 px-3">Token Type</th>
              <th className="py-2 px-3">Lexeme</th>
              <th className="py-2 px-3">Literal Value</th>
              <th className="py-2 px-3">Line:Col</th>
              <th className="py-2 px-3">Offset Span</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-workbench-border/40">
            {filteredTokens.map((token, index) => {
              const isEof = token.type === TokenType.EOF;
              return (
                <tr
                  key={`${token.line}-${token.column}-${index}`}
                  onClick={() => onJumpToLine(token.line)}
                  className="hover:bg-workbench-surface cursor-pointer transition-colors"
                >
                  <td className="py-1.5 px-3 text-workbench-muted text-[10px]">{index + 1}</td>
                  <td className="py-1.5 px-3">
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-workbench-card border border-workbench-border text-workbench-accent">
                      {token.type}
                    </span>
                  </td>
                  <td className="py-1.5 px-3 text-workbench-bright font-semibold">
                    {isEof ? '<EOF>' : token.lexeme}
                  </td>
                  <td className="py-1.5 px-3 text-workbench-purple">
                    {token.literal !== undefined ? String(token.literal) : '-'}
                  </td>
                  <td className="py-1.5 px-3 text-workbench-muted hover:text-workbench-accent">
                    L{token.line}:C{token.column}
                  </td>
                  <td className="py-1.5 px-3 text-workbench-muted text-[10px]">
                    [{token.start}..{token.end}]
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {filteredTokens.length === 0 && (
          <div className="p-8 text-center text-workbench-muted text-xs">
            No tokens match the filter.
          </div>
        )}
      </div>
    </div>
  );
}
