import { ASTNode } from './nodes';

export function getChildren(node: ASTNode): ASTNode[] {
  switch (node.type) {
    case 'Program':
      return [...node.body];
    case 'VariableDeclaration':
      return node.initializer ? [node.identifier, node.initializer] : [node.identifier];
    case 'FunctionDeclaration':
      return [node.name, ...node.params, node.body];
    case 'BlockStatement':
      return [...node.statements];
    case 'ExpressionStatement':
      return [node.expression];
    case 'IfStatement':
      return node.alternate
        ? [node.condition, node.consequent, node.alternate]
        : [node.condition, node.consequent];
    case 'WhileStatement':
      return [node.condition, node.body];
    case 'ReturnStatement':
      return node.argument ? [node.argument] : [];
    case 'BinaryExpression':
      return [node.left, node.right];
    case 'UnaryExpression':
      return [node.operand];
    case 'AssignmentExpression':
      return [node.target, node.value];
    case 'CallExpression':
      return [node.callee, ...node.args];
    case 'Identifier':
    case 'NumericLiteral':
    case 'BooleanLiteral':
    case 'StringLiteral':
      return [];
    default:
      return [];
  }
}

export function walkAST(node: ASTNode, visitor: (node: ASTNode, parent: ASTNode | null, depth: number) => void): void {
  function traverse(current: ASTNode, parent: ASTNode | null, depth: number) {
    visitor(current, parent, depth);
    const children = getChildren(current);
    for (const child of children) {
      traverse(child, current, depth + 1);
    }
  }
  traverse(node, null, 0);
}

export function findNodeById(root: ASTNode, id: string): ASTNode | null {
  let found: ASTNode | null = null;
  walkAST(root, (node) => {
    if (node.id === id) {
      found = node;
    }
  });
  return found;
}

export function findParentNode(root: ASTNode, targetId: string): ASTNode | null {
  let targetParent: ASTNode | null = null;
  walkAST(root, (node, parent) => {
    if (node.id === targetId) {
      targetParent = parent;
    }
  });
  return targetParent;
}

export interface ASTStatistics {
  totalTokens: number;
  totalNodes: number;
  maxDepth: number;
  declarationCount: number;
  expressionCount: number;
  statementCount: number;
  literalCount: number;
  identifierCount: number;
  parseDurationMs: number;
  errorCount: number;
  warningCount: number;
}

export function calculateASTStatistics(
  root: ASTNode | null,
  totalTokens: number,
  parseDurationMs: number,
  errorCount: number,
  warningCount: number
): ASTStatistics {
  if (!root) {
    return {
      totalTokens,
      totalNodes: 0,
      maxDepth: 0,
      declarationCount: 0,
      expressionCount: 0,
      statementCount: 0,
      literalCount: 0,
      identifierCount: 0,
      parseDurationMs,
      errorCount,
      warningCount,
    };
  }

  let totalNodes = 0;
  let maxDepth = 0;
  let declarationCount = 0;
  let expressionCount = 0;
  let statementCount = 0;
  let literalCount = 0;
  let identifierCount = 0;

  walkAST(root, (node, _parent, depth) => {
    totalNodes++;
    if (depth > maxDepth) maxDepth = depth;

    switch (node.category) {
      case 'declaration':
      case 'function':
        if (node.type === 'FunctionDeclaration' || node.type === 'VariableDeclaration') {
          declarationCount++;
        }
        break;
      case 'statement':
      case 'control-flow':
        statementCount++;
        break;
      case 'expression':
        expressionCount++;
        break;
      case 'literal':
        literalCount++;
        break;
      case 'identifier':
        identifierCount++;
        break;
    }
  });

  return {
    totalTokens,
    totalNodes,
    maxDepth,
    declarationCount,
    expressionCount,
    statementCount,
    literalCount,
    identifierCount,
    parseDurationMs,
    errorCount,
    warningCount,
  };
}

export function getNodeEducationalExplanation(node: ASTNode): string {
  switch (node.type) {
    case 'Program':
      return 'The root node of the Abstract Syntax Tree. It contains the sequence of top-level statements that comprise the MiniLang program.';
    case 'VariableDeclaration':
      return `Declares a variable in the current lexical scope using 'let'. If an initializer expression is present, its evaluated result is bound to identifier '${node.identifier.name}'.`;
    case 'FunctionDeclaration':
      return `Defines a reusable named subroutine '${node.name.name}' with ${node.params.length} formal parameter(s). It establishes a new nested block scope for execution.`;
    case 'BlockStatement':
      return `A compound statement enclosed in curly braces '{ ... }'. It introduces a new lexical scope; variables declared inside shadow outer variables and cease to exist upon exit.`;
    case 'ExpressionStatement':
      return `Wraps an expression so it can occur wherever a statement is expected. Its evaluated value is typically discarded unless assigned or returned.`;
    case 'IfStatement':
      return `A conditional branch. The condition expression is evaluated; if truthy, the consequent block executes. If falsy and an 'else' alternate branch exists, that branch executes instead.`;
    case 'WhileStatement':
      return `A pre-tested iterative loop construct. The loop condition is evaluated before each iteration; the body repeatedly executes as long as the condition remains true.`;
    case 'ReturnStatement':
      return `Transfers control flow back to the caller of the enclosing function, optionally returning the evaluated value of its argument expression.`;
    case 'BinaryExpression': {
      const opDesc: Record<string, string> = {
        '+': 'addition / string concatenation',
        '-': 'subtraction',
        '*': 'multiplication',
        '/': 'division',
        '%': 'modulo (remainder)',
        '==': 'equality comparison',
        '!=': 'inequality comparison',
        '<': 'less-than relational comparison',
        '>': 'greater-than relational comparison',
        '<=': 'less-than-or-equal relational comparison',
        '>=': 'greater-than-or-equal relational comparison',
        '&&': 'short-circuit logical AND',
        '||': 'short-circuit logical OR',
      };
      const desc = opDesc[node.operator] || 'binary operation';
      return `Represents a binary ${desc} with operator '${node.operator}'. In Pratt parsing, its binding precedence determines whether it captures adjacent operands before outer expressions.`;
    }
    case 'UnaryExpression':
      return `Represents a unary operation with operator '${node.operator}'. It binds with high precedence to its single operand expression.`;
    case 'AssignmentExpression':
      return `Assigns the value of the right-hand expression to the variable denoted by '${node.target.name}'. It evaluates to the assigned value.`;
    case 'CallExpression':
      return `Invokes function '${node.callee.name}' passing ${node.args.length} argument expression(s). Arguments are evaluated left-to-right before invocation.`;
    case 'Identifier':
      return `A symbolic reference to a named variable, constant, or function '${node.name}'. In semantic analysis, it is resolved against the active symbol table.`;
    case 'NumericLiteral':
      return `A terminal constant numerical value '${node.value}' (${node.raw}). Being an atomic leaf node, it has no children.`;
    case 'BooleanLiteral':
      return `A boolean constant literal '${node.value}'. Evaluates directly to logical true or false.`;
    case 'StringLiteral':
      return `An immutable text string literal "${node.value}". Represented as a leaf node in the AST without quote delimiters.`;
    default:
      return 'An AST node representing a component of the program structure.';
  }
}
