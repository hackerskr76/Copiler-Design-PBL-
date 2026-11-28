import { Token } from '../lexer/Token';
import { ASTNode } from '../ast/nodes';

export type ParseTraceAction =
  | 'ENTER_RULE'
  | 'CONSUME_TOKEN'
  | 'PRATT_NUD'
  | 'PRATT_LED'
  | 'PRECEDENCE_DECISION'
  | 'REDUCE_NODE'
  | 'SYNCHRONIZE';

export interface ParseTraceStep {
  step: number;
  action: ParseTraceAction;
  ruleName: string;
  token?: Token;
  description: string;
  explanation: string;
  resultNode?: ASTNode;
}

export class ParseTraceRecorder {
  private steps: ParseTraceStep[] = [];
  private stepCounter = 1;
  private maxSteps: number = 200; // Limit so huge files don't cause memory issues

  public reset(): void {
    this.steps = [];
    this.stepCounter = 1;
  }

  public record(
    action: ParseTraceAction,
    ruleName: string,
    description: string,
    explanation: string,
    token?: Token,
    resultNode?: ASTNode
  ): void {
    if (this.steps.length >= this.maxSteps) return;

    this.steps.push({
      step: this.stepCounter++,
      action,
      ruleName,
      token,
      description,
      explanation,
      resultNode,
    });
  }

  public getSteps(): ParseTraceStep[] {
    return this.steps;
  }
}
