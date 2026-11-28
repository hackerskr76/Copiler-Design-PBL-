import {
  BinaryExpressionNode,
  ExpressionNode,
  ProgramNode,
  StatementNode,
  UnaryExpressionNode,
} from '../ast/nodes';
import {
  createBinaryExpression,
  createBooleanLiteral,
  createNumericLiteral,
  createProgram,
  createStringLiteral,
  createUnaryExpression,
  createVariableDeclaration,
  createExpressionStatement,
  createBlockStatement,
  createIfStatement,
  createWhileStatement,
  createReturnStatement,
  createAssignmentExpression,
  createCallExpression,
} from '../ast/builders';

export interface TransformationRecord {
  id: string;
  originalExpr: string;
  foldedResult: string;
  rule: string;
  line: number;
}

export interface OptimizationResult {
  originalAST: ProgramNode;
  optimizedAST: ProgramNode;
  transformations: TransformationRecord[];
  foldCount: number;
}

export class ConstantFolder {
  private transformations: TransformationRecord[] = [];

  public optimize(ast: ProgramNode): OptimizationResult {
    this.transformations = [];

    // Deep clone the AST before transforming
    const clonedAST: ProgramNode = JSON.parse(JSON.stringify(ast));
    const optimizedBody = clonedAST.body.map((stmt) => this.foldStatement(stmt));
    const optimizedAST = createProgram(optimizedBody, ast.span);

    return {
      originalAST: ast,
      optimizedAST,
      transformations: this.transformations,
      foldCount: this.transformations.length,
    };
  }

  private foldStatement(stmt: StatementNode): StatementNode {
    switch (stmt.type) {
      case 'VariableDeclaration':
        return createVariableDeclaration(
          stmt.identifier,
          stmt.initializer ? this.foldExpression(stmt.initializer) : null,
          stmt.span
        );

      case 'ExpressionStatement':
        return createExpressionStatement(
          this.foldExpression(stmt.expression),
          stmt.span
        );

      case 'BlockStatement':
        return createBlockStatement(
          stmt.statements.map((s) => this.foldStatement(s)),
          stmt.span
        );

      case 'IfStatement':
        return createIfStatement(
          this.foldExpression(stmt.condition),
          this.foldStatement(stmt.consequent),
          stmt.alternate ? this.foldStatement(stmt.alternate) : null,
          stmt.span
        );

      case 'WhileStatement':
        return createWhileStatement(
          this.foldExpression(stmt.condition),
          this.foldStatement(stmt.body),
          stmt.span
        );

      case 'ReturnStatement':
        return createReturnStatement(
          stmt.argument ? this.foldExpression(stmt.argument) : null,
          stmt.span
        );

      default:
        return stmt;
    }
  }

  private foldExpression(expr: ExpressionNode): ExpressionNode {
    switch (expr.type) {
      case 'BinaryExpression':
        return this.foldBinary(expr);

      case 'UnaryExpression':
        return this.foldUnary(expr);

      case 'AssignmentExpression':
        return createAssignmentExpression(
          expr.target,
          this.foldExpression(expr.value),
          expr.span
        );

      case 'CallExpression':
        return createCallExpression(
          expr.callee,
          expr.args.map((a) => this.foldExpression(a)),
          expr.span
        );

      default:
        return expr;
    }
  }

  private foldBinary(expr: BinaryExpressionNode): ExpressionNode {
    const left = this.foldExpression(expr.left);
    const right = this.foldExpression(expr.right);

    // Numeric arithmetic folding
    if (left.type === 'NumericLiteral' && right.type === 'NumericLiteral') {
      const lVal = left.value;
      const rVal = right.value;
      let result: number | boolean | null = null;
      let isComparison = false;

      switch (expr.operator) {
        case '+': result = lVal + rVal; break;
        case '-': result = lVal - rVal; break;
        case '*': result = lVal * rVal; break;
        case '/':
          if (rVal === 0) {
            // Do not fold division by zero; keep safe
            return createBinaryExpression(expr.operator, left, right, expr.span);
          }
          result = lVal / rVal;
          break;
        case '%':
          if (rVal === 0) return createBinaryExpression(expr.operator, left, right, expr.span);
          result = lVal % rVal;
          break;
        case '==': result = lVal === rVal; isComparison = true; break;
        case '!=': result = lVal !== rVal; isComparison = true; break;
        case '<': result = lVal < rVal; isComparison = true; break;
        case '<=': result = lVal <= rVal; isComparison = true; break;
        case '>': result = lVal > rVal; isComparison = true; break;
        case '>=': result = lVal >= rVal; isComparison = true; break;
      }

      if (result !== null) {
        const originalText = `${left.raw || lVal} ${expr.operator} ${right.raw || rVal}`;
        if (isComparison) {
          const folded = createBooleanLiteral(result as boolean, expr.span);
          this.recordTransform(originalText, String(result), 'Constant Relational Folding', expr.span.startLine);
          return folded;
        } else {
          const numResult = Math.round((result as number) * 1e10) / 1e10; // clean float
          const folded = createNumericLiteral(numResult, String(numResult), expr.span);
          this.recordTransform(originalText, String(numResult), 'Constant Arithmetic Folding', expr.span.startLine);
          return folded;
        }
      }
    }

    // String concatenation folding: "foo" + "bar"
    if (expr.operator === '+' && left.type === 'StringLiteral' && right.type === 'StringLiteral') {
      const combined = left.value + right.value;
      const originalText = `"${left.value}" + "${right.value}"`;
      const folded = createStringLiteral(combined, `"${combined}"`, expr.span);
      this.recordTransform(originalText, `"${combined}"`, 'Constant String Concatenation', expr.span.startLine);
      return folded;
    }

    // Boolean logical folding
    if (left.type === 'BooleanLiteral' && right.type === 'BooleanLiteral') {
      let boolResult: boolean | null = null;
      if (expr.operator === '&&') boolResult = left.value && right.value;
      if (expr.operator === '||') boolResult = left.value || right.value;
      if (expr.operator === '==') boolResult = left.value === right.value;
      if (expr.operator === '!=') boolResult = left.value !== right.value;

      if (boolResult !== null) {
        const originalText = `${left.value} ${expr.operator} ${right.value}`;
        const folded = createBooleanLiteral(boolResult, expr.span);
        this.recordTransform(originalText, String(boolResult), 'Constant Boolean Logic Folding', expr.span.startLine);
        return folded;
      }
    }

    return createBinaryExpression(expr.operator, left, right, expr.span);
  }

  private foldUnary(expr: UnaryExpressionNode): ExpressionNode {
    const operand = this.foldExpression(expr.operand);

    if (expr.operator === '-' && operand.type === 'NumericLiteral') {
      const val = -operand.value;
      const folded = createNumericLiteral(val, String(val), expr.span);
      this.recordTransform(`-${operand.value}`, String(val), 'Unary Negation Folding', expr.span.startLine);
      return folded;
    }

    if (expr.operator === '+' && operand.type === 'NumericLiteral') {
      return operand;
    }

    if (expr.operator === '!' && operand.type === 'BooleanLiteral') {
      const val = !operand.value;
      const folded = createBooleanLiteral(val, expr.span);
      this.recordTransform(`!${operand.value}`, String(val), 'Logical NOT Folding', expr.span.startLine);
      return folded;
    }

    return createUnaryExpression(expr.operator, operand, expr.prefix, expr.span);
  }

  private recordTransform(originalExpr: string, foldedResult: string, rule: string, line: number): void {
    this.transformations.push({
      id: `fold_${this.transformations.length + 1}`,
      originalExpr,
      foldedResult,
      rule,
      line,
    });
  }
}
