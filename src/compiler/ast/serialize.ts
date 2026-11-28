import { ASTNode } from './nodes';

export function serializeAST(node: ASTNode | null, includeSpans: boolean = true): string {
  if (!node) return 'null';

  const replacer = (key: string, value: unknown) => {
    // Avoid cyclical references if any, and optionally omit spans for ultra-clean view
    if (!includeSpans && key === 'span') {
      return undefined;
    }
    return value;
  };

  return JSON.stringify(node, replacer, 2);
}

export function validateASTJson(jsonString: string): { valid: boolean; error?: string; ast?: ASTNode } {
  try {
    const parsed = JSON.parse(jsonString);
    if (!parsed || typeof parsed !== 'object') {
      return { valid: false, error: 'Parsed JSON root is not an object.' };
    }

    if (!('type' in parsed) || typeof parsed.type !== 'string') {
      return { valid: false, error: "Missing required 'type' property on AST root." };
    }

    if (parsed.type !== 'Program') {
      return { valid: false, error: `Root node must have type 'Program', but got '${parsed.type}'.` };
    }

    if (!Array.isArray(parsed.body)) {
      return { valid: false, error: "Root 'Program' node must contain a 'body' array of statements." };
    }

    return { valid: true, ast: parsed as ASTNode };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Invalid JSON format';
    return { valid: false, error: message };
  }
}
