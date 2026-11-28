import {
  ASTNodeType,
  BinaryExpressionNode,
  BinaryOperator,
  BlockStatementNode,
  BooleanLiteralNode,
  CallExpressionNode,
  ExpressionNode,
  ExpressionStatementNode,
  FunctionDeclarationNode,
  IdentifierNode,
  IfStatementNode,
  WhileStatementNode,
  NumericLiteralNode,
  ProgramNode,
  ReturnStatementNode,
  StatementNode,
  StringLiteralNode,
  UnaryExpressionNode,
  UnaryOperator,
  VariableDeclarationNode,
  AssignmentExpressionNode,
} from './nodes';
import { SourceSpan } from '../diagnostics/Diagnostic';

let nextNodeId = 1;

export function resetNodeIdCounter(): void {
  nextNodeId = 1;
}

export function generateNodeId(type: ASTNodeType): string {
  return `${type}_${nextNodeId++}`;
}

export function createProgram(body: StatementNode[], span: SourceSpan): ProgramNode {
  return {
    id: generateNodeId('Program'),
    type: 'Program',
    category: 'program',
    body,
    span,
  };
}

export function createVariableDeclaration(
  identifier: IdentifierNode,
  initializer: ExpressionNode | null,
  span: SourceSpan
): VariableDeclarationNode {
  return {
    id: generateNodeId('VariableDeclaration'),
    type: 'VariableDeclaration',
    category: 'declaration',
    identifier,
    initializer,
    span,
  };
}

export function createFunctionDeclaration(
  name: IdentifierNode,
  params: IdentifierNode[],
  body: BlockStatementNode,
  span: SourceSpan
): FunctionDeclarationNode {
  return {
    id: generateNodeId('FunctionDeclaration'),
    type: 'FunctionDeclaration',
    category: 'function',
    name,
    params,
    body,
    span,
  };
}

export function createBlockStatement(statements: StatementNode[], span: SourceSpan): BlockStatementNode {
  return {
    id: generateNodeId('BlockStatement'),
    type: 'BlockStatement',
    category: 'statement',
    statements,
    span,
  };
}

export function createExpressionStatement(expression: ExpressionNode, span: SourceSpan): ExpressionStatementNode {
  return {
    id: generateNodeId('ExpressionStatement'),
    type: 'ExpressionStatement',
    category: 'statement',
    expression,
    span,
  };
}

export function createIfStatement(
  condition: ExpressionNode,
  consequent: StatementNode,
  alternate: StatementNode | null,
  span: SourceSpan
): IfStatementNode {
  return {
    id: generateNodeId('IfStatement'),
    type: 'IfStatement',
    category: 'control-flow',
    condition,
    consequent,
    alternate,
    span,
  };
}

export function createWhileStatement(
  condition: ExpressionNode,
  body: StatementNode,
  span: SourceSpan
): WhileStatementNode {
  return {
    id: generateNodeId('WhileStatement'),
    type: 'WhileStatement',
    category: 'control-flow',
    condition,
    body,
    span,
  };
}

export function createReturnStatement(argument: ExpressionNode | null, span: SourceSpan): ReturnStatementNode {
  return {
    id: generateNodeId('ReturnStatement'),
    type: 'ReturnStatement',
    category: 'statement',
    argument,
    span,
  };
}

export function createBinaryExpression(
  operator: BinaryOperator,
  left: ExpressionNode,
  right: ExpressionNode,
  span: SourceSpan
): BinaryExpressionNode {
  return {
    id: generateNodeId('BinaryExpression'),
    type: 'BinaryExpression',
    category: 'expression',
    operator,
    left,
    right,
    span,
  };
}

export function createUnaryExpression(
  operator: UnaryOperator,
  operand: ExpressionNode,
  prefix: boolean,
  span: SourceSpan
): UnaryExpressionNode {
  return {
    id: generateNodeId('UnaryExpression'),
    type: 'UnaryExpression',
    category: 'expression',
    operator,
    operand,
    prefix,
    span,
  };
}

export function createAssignmentExpression(
  target: IdentifierNode,
  value: ExpressionNode,
  span: SourceSpan
): AssignmentExpressionNode {
  return {
    id: generateNodeId('AssignmentExpression'),
    type: 'AssignmentExpression',
    category: 'expression',
    target,
    value,
    span,
  };
}

export function createCallExpression(
  callee: IdentifierNode,
  args: ExpressionNode[],
  span: SourceSpan
): CallExpressionNode {
  return {
    id: generateNodeId('CallExpression'),
    type: 'CallExpression',
    category: 'function',
    callee,
    args,
    span,
  };
}

export function createIdentifier(name: string, span: SourceSpan): IdentifierNode {
  return {
    id: generateNodeId('Identifier'),
    type: 'Identifier',
    category: 'identifier',
    name,
    span,
  };
}

export function createNumericLiteral(value: number, raw: string, span: SourceSpan): NumericLiteralNode {
  return {
    id: generateNodeId('NumericLiteral'),
    type: 'NumericLiteral',
    category: 'literal',
    value,
    raw,
    span,
  };
}

export function createBooleanLiteral(value: boolean, span: SourceSpan): BooleanLiteralNode {
  return {
    id: generateNodeId('BooleanLiteral'),
    type: 'BooleanLiteral',
    category: 'literal',
    value,
    span,
  };
}

export function createStringLiteral(value: string, raw: string, span: SourceSpan): StringLiteralNode {
  return {
    id: generateNodeId('StringLiteral'),
    type: 'StringLiteral',
    category: 'literal',
    value,
    raw,
    span,
  };
}
