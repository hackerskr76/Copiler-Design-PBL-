import { ASTNode, ProgramNode } from '../ast/nodes';
import { Diagnostic, createDiagnostic } from '../diagnostics/Diagnostic';
import { Scope, SymbolEntry } from './symbolTable';

export interface SemanticResult {
  diagnostics: Diagnostic[];
  globalScope: Scope;
}

export class SemanticAnalyzer {
  private currentScope: Scope;
  private globalScope: Scope;
  private diagnostics: Diagnostic[] = [];

  constructor() {
    this.globalScope = new Scope('global');
    this.currentScope = this.globalScope;
  }

  public analyze(ast: ProgramNode | null): SemanticResult {
    this.diagnostics = [];
    this.globalScope = new Scope('global');
    this.currentScope = this.globalScope;

    if (!ast) {
      return { diagnostics: [], globalScope: this.globalScope };
    }

    this.visit(ast);

    // Check for unused variables in all scopes
    this.checkUnusedVariables(this.globalScope);

    return {
      diagnostics: this.diagnostics,
      globalScope: this.globalScope,
    };
  }

  private enterScope(name: string): void {
    this.currentScope = new Scope(name, this.currentScope);
  }

  private exitScope(): void {
    if (this.currentScope.parent) {
      this.currentScope = this.currentScope.parent;
    }
  }

  private visit(node: ASTNode): void {
    switch (node.type) {
      case 'Program':
        for (const stmt of node.body) {
          this.visit(stmt);
        }
        break;

      case 'VariableDeclaration': {
        const name = node.identifier.name;
        const existing = this.currentScope.lookupCurrentScope(name);

        if (existing) {
          this.diagnostics.push(
            createDiagnostic(
              'semantic',
              'error',
              `Identifier '${name}' has already been declared in this scope (at line ${existing.line})`,
              node.identifier.span.startLine,
              node.identifier.span.startColumn,
              node.identifier.span,
              `Use a unique variable name or remove the duplicate 'let'`
            )
          );
        } else {
          const entry: SymbolEntry = {
            name,
            kind: 'variable',
            line: node.identifier.span.startLine,
            column: node.identifier.span.startColumn,
            span: node.identifier.span,
            isInitialized: node.initializer !== null,
            references: 0,
          };
          this.currentScope.define(entry);
        }

        if (node.initializer) {
          this.visit(node.initializer);
        }
        break;
      }

      case 'FunctionDeclaration': {
        const name = node.name.name;
        const existing = this.currentScope.lookupCurrentScope(name);

        if (existing) {
          this.diagnostics.push(
            createDiagnostic(
              'semantic',
              'error',
              `Function '${name}' has already been declared in this scope`,
              node.name.span.startLine,
              node.name.span.startColumn,
              node.name.span
            )
          );
        } else {
          const entry: SymbolEntry = {
            name,
            kind: 'function',
            line: node.name.span.startLine,
            column: node.name.span.startColumn,
            span: node.name.span,
            isInitialized: true,
            references: 0,
            paramCount: node.params.length,
          };
          this.currentScope.define(entry);
        }

        // Enter function scope
        this.enterScope(`function:${name}`);

        // Register parameters
        for (const param of node.params) {
          const paramExisting = this.currentScope.lookupCurrentScope(param.name);
          if (paramExisting) {
            this.diagnostics.push(
              createDiagnostic(
                'semantic',
                'error',
                `Duplicate parameter name '${param.name}' in function '${name}'`,
                param.span.startLine,
                param.span.startColumn,
                param.span
              )
            );
          } else {
            this.currentScope.define({
              name: param.name,
              kind: 'parameter',
              line: param.span.startLine,
              column: param.span.startColumn,
              span: param.span,
              isInitialized: true,
              references: 0,
            });
          }
        }

        // Visit body
        for (const stmt of node.body.statements) {
          this.visit(stmt);
        }

        this.exitScope();
        break;
      }

      case 'BlockStatement': {
        this.enterScope('block');
        for (const stmt of node.statements) {
          this.visit(stmt);
        }
        this.exitScope();
        break;
      }

      case 'ExpressionStatement':
        this.visit(node.expression);
        break;

      case 'IfStatement':
        this.visit(node.condition);
        this.visit(node.consequent);
        if (node.alternate) {
          this.visit(node.alternate);
        }
        break;

      case 'WhileStatement':
        this.visit(node.condition);
        this.visit(node.body);
        break;

      case 'ReturnStatement':
        if (node.argument) {
          this.visit(node.argument);
        }
        break;

      case 'AssignmentExpression': {
        const name = node.target.name;
        const symbol = this.currentScope.lookup(name);

        if (!symbol) {
          this.diagnostics.push(
            createDiagnostic(
              'semantic',
              'error',
              `Cannot assign to undeclared variable '${name}'`,
              node.target.span.startLine,
              node.target.span.startColumn,
              node.target.span,
              `Declare '${name}' using 'let ${name} = ...;' before assignment`
            )
          );
        } else {
          symbol.references++;
          symbol.isInitialized = true;
        }

        this.visit(node.value);
        break;
      }

      case 'BinaryExpression':
        this.visit(node.left);
        this.visit(node.right);
        break;

      case 'UnaryExpression':
        this.visit(node.operand);
        break;

      case 'CallExpression': {
        const calleeName = node.callee.name;
        const symbol = this.currentScope.lookup(calleeName);

        if (!symbol) {
          this.diagnostics.push(
            createDiagnostic(
              'semantic',
              'error',
              `Call to undeclared function '${calleeName}'`,
              node.callee.span.startLine,
              node.callee.span.startColumn,
              node.callee.span,
              `Define function '${calleeName}' before calling it`
            )
          );
        } else {
          symbol.references++;
          if (symbol.paramCount !== undefined && symbol.paramCount !== node.args.length) {
            this.diagnostics.push(
              createDiagnostic(
                'semantic',
                'warning',
                `Function '${calleeName}' expects ${symbol.paramCount} argument(s), but got ${node.args.length}`,
                node.span.startLine,
                node.span.startColumn,
                node.span,
                `Pass ${symbol.paramCount} argument(s) to match the function definition`
              )
            );
          }
        }

        for (const arg of node.args) {
          this.visit(arg);
        }
        break;
      }

      case 'Identifier': {
        const symbol = this.currentScope.lookup(node.name);
        if (!symbol) {
          this.diagnostics.push(
            createDiagnostic(
              'semantic',
              'error',
              `Use of undeclared variable '${node.name}'`,
              node.span.startLine,
              node.span.startColumn,
              node.span,
              `Declare '${node.name}' using 'let ${node.name};'`
            )
          );
        } else {
          symbol.references++;
        }
        break;
      }

      case 'NumericLiteral':
      case 'BooleanLiteral':
      case 'StringLiteral':
        // No-op for literals
        break;
    }
  }

  private checkUnusedVariables(scope: Scope): void {
    for (const [name, sym] of scope.symbols.entries()) {
      if (sym.kind === 'variable' && sym.references === 0) {
        this.diagnostics.push(
          createDiagnostic(
            'semantic',
            'warning',
            `Variable '${name}' is declared but never read`,
            sym.line,
            sym.column,
            sym.span,
            `Remove unused variable '${name}' or reference it in an expression`
          )
        );
      }
    }

    for (const child of scope.children) {
      this.checkUnusedVariables(child);
    }
  }
}
