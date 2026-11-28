import { SourceSpan } from '../diagnostics/Diagnostic';

export type ASTNodeType =
  | 'Program'
  | 'VariableDeclaration'
  | 'FunctionDeclaration'
  | 'BlockStatement'
  | 'ExpressionStatement'
  | 'IfStatement'
  | 'WhileStatement'
  | 'ReturnStatement'
  | 'BinaryExpression'
  | 'UnaryExpression'
  | 'AssignmentExpression'
  | 'CallExpression'
  | 'Identifier'
  | 'NumericLiteral'
  | 'BooleanLiteral'
  | 'StringLiteral';

export type NodeCategory =
  | 'program'
  | 'statement'
  | 'declaration'
  | 'control-flow'
  | 'expression'
  | 'literal'
  | 'identifier'
  | 'function';

export type BinaryOperator =
  | '+' | '-' | '*' | '/' | '%'
  | '==' | '!=' | '<' | '>' | '<=' | '>='
  | '&&' | '||';

export type UnaryOperator = '+' | '-' | '!';

export interface BaseASTNode {
  id: string;
  type: ASTNodeType;
  span: SourceSpan;
  category: NodeCategory;
}

export interface ProgramNode extends BaseASTNode {
  type: 'Program';
  category: 'program';
  body: StatementNode[];
}

export interface VariableDeclarationNode extends BaseASTNode {
  type: 'VariableDeclaration';
  category: 'declaration';
  identifier: IdentifierNode;
  initializer: ExpressionNode | null;
}

export interface FunctionDeclarationNode extends BaseASTNode {
  type: 'FunctionDeclaration';
  category: 'function';
  name: IdentifierNode;
  params: IdentifierNode[];
  body: BlockStatementNode;
}

export interface BlockStatementNode extends BaseASTNode {
  type: 'BlockStatement';
  category: 'statement';
  statements: StatementNode[];
}

export interface ExpressionStatementNode extends BaseASTNode {
  type: 'ExpressionStatement';
  category: 'statement';
  expression: ExpressionNode;
}

export interface IfStatementNode extends BaseASTNode {
  type: 'IfStatement';
  category: 'control-flow';
  condition: ExpressionNode;
  consequent: StatementNode;
  alternate: StatementNode | null;
}

export interface WhileStatementNode extends BaseASTNode {
  type: 'WhileStatement';
  category: 'control-flow';
  condition: ExpressionNode;
  body: StatementNode;
}

export interface ReturnStatementNode extends BaseASTNode {
  type: 'ReturnStatement';
  category: 'statement';
  argument: ExpressionNode | null;
}

export interface BinaryExpressionNode extends BaseASTNode {
  type: 'BinaryExpression';
  category: 'expression';
  operator: BinaryOperator;
  left: ExpressionNode;
  right: ExpressionNode;
}

export interface UnaryExpressionNode extends BaseASTNode {
  type: 'UnaryExpression';
  category: 'expression';
  operator: UnaryOperator;
  operand: ExpressionNode;
  prefix: boolean;
}

export interface AssignmentExpressionNode extends BaseASTNode {
  type: 'AssignmentExpression';
  category: 'expression';
  target: IdentifierNode;
  value: ExpressionNode;
}

export interface CallExpressionNode extends BaseASTNode {
  type: 'CallExpression';
  category: 'function';
  callee: IdentifierNode;
  args: ExpressionNode[];
}

export interface IdentifierNode extends BaseASTNode {
  type: 'Identifier';
  category: 'identifier';
  name: string;
}

export interface NumericLiteralNode extends BaseASTNode {
  type: 'NumericLiteral';
  category: 'literal';
  value: number;
  raw: string;
}

export interface BooleanLiteralNode extends BaseASTNode {
  type: 'BooleanLiteral';
  category: 'literal';
  value: boolean;
}

export interface StringLiteralNode extends BaseASTNode {
  type: 'StringLiteral';
  category: 'literal';
  value: string;
  raw: string;
}

export type StatementNode =
  | VariableDeclarationNode
  | FunctionDeclarationNode
  | BlockStatementNode
  | ExpressionStatementNode
  | IfStatementNode
  | WhileStatementNode
  | ReturnStatementNode;

export type ExpressionNode =
  | BinaryExpressionNode
  | UnaryExpressionNode
  | AssignmentExpressionNode
  | CallExpressionNode
  | IdentifierNode
  | NumericLiteralNode
  | BooleanLiteralNode
  | StringLiteralNode;

export type ASTNode = ProgramNode | StatementNode | ExpressionNode;

export function isExpressionNode(node: ASTNode): node is ExpressionNode {
  return [
    'BinaryExpression',
    'UnaryExpression',
    'AssignmentExpression',
    'CallExpression',
    'Identifier',
    'NumericLiteral',
    'BooleanLiteral',
    'StringLiteral',
  ].includes(node.type);
}

export function isStatementNode(node: ASTNode): node is StatementNode {
  return [
    'VariableDeclaration',
    'FunctionDeclaration',
    'BlockStatement',
    'ExpressionStatement',
    'IfStatement',
    'WhileStatement',
    'ReturnStatement',
  ].includes(node.type);
}
