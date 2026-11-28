import { ASTNode } from '../../compiler/ast/nodes';
import { getChildren } from '../../compiler/ast/traversal';
import { CSTNode } from '../../compiler/cst/cst';

export interface GraphNodeData {
  id: string;
  label: string;
  subtitle?: string;
  value?: string | number | boolean;
  category: string;
  nodeType: string;
  span?: {
    startLine: number;
    startColumn: number;
    endLine: number;
    endColumn: number;
  };
  rawNode: ASTNode | CSTNode;
  isCST?: boolean;
  isTerminal?: boolean;
  childCount: number;
  isCollapsed: boolean;
  onToggleCollapse?: (id: string) => void;
  [key: string]: unknown;
}

export interface GraphNode {
  id: string;
  type: string;
  data: GraphNodeData;
  position: { x: number; y: number };
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  type?: string;
  animated?: boolean;
  style?: Record<string, unknown>;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export function convertASTToGraph(
  root: ASTNode | null,
  collapsedNodeIds: Set<string>,
  onToggleCollapse: (id: string) => void
): GraphData {
  if (!root) {
    return { nodes: [], edges: [] };
  }

  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];

  function traverse(node: ASTNode, parentId: string | null) {
    const children = getChildren(node);
    const isCollapsed = collapsedNodeIds.has(node.id);

    let label: string = node.type;
    let subtitle: string | undefined;
    let value: string | number | boolean | undefined;

    switch (node.type) {
      case 'BinaryExpression':
        label = `Binary: '${node.operator}'`;
        subtitle = `Operator: ${node.operator}`;
        break;
      case 'UnaryExpression':
        label = `Unary: '${node.operator}'`;
        subtitle = `Operator: ${node.operator}`;
        break;
      case 'VariableDeclaration':
        label = `let ${node.identifier.name}`;
        subtitle = `Declaration`;
        break;
      case 'FunctionDeclaration':
        label = `fn ${node.name.name}(...)`;
        subtitle = `${node.params.length} param(s)`;
        break;
      case 'CallExpression':
        label = `call ${node.callee.name}()`;
        subtitle = `${node.args.length} arg(s)`;
        break;
      case 'Identifier':
        label = node.name;
        subtitle = 'Identifier';
        value = node.name;
        break;
      case 'NumericLiteral':
        label = String(node.value);
        subtitle = 'Numeric Literal';
        value = node.value;
        break;
      case 'BooleanLiteral':
        label = String(node.value);
        subtitle = 'Boolean Literal';
        value = node.value;
        break;
      case 'StringLiteral':
        label = `"${node.value}"`;
        subtitle = 'String Literal';
        value = node.value;
        break;
      case 'AssignmentExpression':
        label = `${node.target.name} =`;
        subtitle = 'Assignment';
        break;
      case 'IfStatement':
        label = 'if (...)';
        subtitle = 'Conditional';
        break;
      case 'WhileStatement':
        label = 'while (...)';
        subtitle = 'Loop';
        break;
      case 'BlockStatement':
        label = '{ ... }';
        subtitle = `Block (${node.statements.length} stmts)`;
        break;
      case 'ReturnStatement':
        label = 'return';
        subtitle = node.argument ? 'with expr' : 'void';
        break;
      case 'ExpressionStatement':
        label = 'ExprStmt';
        subtitle = 'Statement';
        break;
      case 'Program':
        label = 'Program Root';
        subtitle = `${node.body.length} statement(s)`;
        break;
    }

    nodes.push({
      id: node.id,
      type: 'customASTNode',
      data: {
        id: node.id,
        label,
        subtitle,
        value,
        category: node.category,
        nodeType: node.type,
        span: node.span,
        rawNode: node,
        childCount: children.length,
        isCollapsed,
        onToggleCollapse,
      },
      position: { x: 0, y: 0 },
    });

    if (parentId) {
      edges.push({
        id: `e-${parentId}->${node.id}`,
        source: parentId,
        target: node.id,
        type: 'smoothstep',
        style: { stroke: '#4b5563', strokeWidth: 2 },
      });
    }

    if (!isCollapsed) {
      for (const child of children) {
        traverse(child, node.id);
      }
    }
  }

  traverse(root, null);
  return { nodes, edges };
}

export function convertCSTToGraph(
  root: CSTNode | null,
  collapsedNodeIds: Set<string>,
  onToggleCollapse: (id: string) => void
): GraphData {
  if (!root) {
    return { nodes: [], edges: [] };
  }

  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];

  function traverse(node: CSTNode, parentId: string | null) {
    const isCollapsed = collapsedNodeIds.has(node.id);
    const category = node.isTerminal ? 'literal' : 'statement';

    nodes.push({
      id: node.id,
      type: 'customASTNode',
      data: {
        id: node.id,
        label: node.name,
        subtitle: node.rule || (node.isTerminal ? 'Terminal Token' : 'Grammar Non-Terminal'),
        value: node.token?.lexeme,
        category,
        nodeType: node.isTerminal ? 'Terminal' : 'NonTerminal',
        span: node.token?.span,
        rawNode: node,
        isCST: true,
        isTerminal: node.isTerminal,
        childCount: node.children.length,
        isCollapsed,
        onToggleCollapse,
      },
      position: { x: 0, y: 0 },
    });

    if (parentId) {
      edges.push({
        id: `cst-e-${parentId}->${node.id}`,
        source: parentId,
        target: node.id,
        type: 'smoothstep',
        style: { stroke: node.isTerminal ? '#10b981' : '#6366f1', strokeWidth: 1.5 },
      });
    }

    if (!isCollapsed) {
      for (const child of node.children) {
        traverse(child, node.id);
      }
    }
  }

  traverse(root, null);
  return { nodes, edges };
}
