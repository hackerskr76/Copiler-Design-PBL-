import { SourceSpan } from '../diagnostics/Diagnostic';

export type SymbolKind = 'variable' | 'function' | 'parameter';

export interface SymbolEntry {
  name: string;
  kind: SymbolKind;
  line: number;
  column: number;
  span?: SourceSpan;
  isInitialized: boolean;
  references: number;
  paramCount?: number;
}

export class Scope {
  public name: string;
  public parent: Scope | null;
  public symbols: Map<string, SymbolEntry> = new Map();
  public children: Scope[] = [];

  constructor(name: string, parent: Scope | null = null) {
    this.name = name;
    this.parent = parent;
    if (parent) {
      parent.children.push(this);
    }
  }

  public define(symbol: SymbolEntry): boolean {
    if (this.symbols.has(symbol.name)) {
      return false; // Duplicate in this scope
    }
    this.symbols.set(symbol.name, symbol);
    return true;
  }

  public lookup(name: string): SymbolEntry | null {
    if (this.symbols.has(name)) {
      return this.symbols.get(name)!;
    }
    if (this.parent) {
      return this.parent.lookup(name);
    }
    return null;
  }

  public lookupCurrentScope(name: string): SymbolEntry | null {
    return this.symbols.get(name) || null;
  }
}
