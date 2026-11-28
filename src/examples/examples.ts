export interface SampleProgram {
  id: string;
  title: string;
  category: 'Basics' | 'Control Flow' | 'Functions' | 'Errors' | 'Optimization';
  description: string;
  code: string;
}

export const SAMPLE_PROGRAMS: SampleProgram[] = [
  {
    id: 'arithmetic-precedence',
    title: '1. Arithmetic Precedence',
    category: 'Basics',
    description: 'Demonstrates how Pratt parsing enforces multiplication (*) binding tighter than addition (+).',
    code: `// Arithmetic Precedence Demonstration
// Notice how (2 * 3) forms a subtree child of the addition operator (+)
let result = 10 + 2 * 3;
`,
  },
  {
    id: 'parenthesized-expressions',
    title: '2. Parenthesised Expressions',
    category: 'Basics',
    description: 'Demonstrates how parentheses reset precedence, elevating addition above multiplication.',
    code: `// Parenthesized Grouping Demonstration
// Parentheses force (10 + 2) to evaluate before multiplying by 3
let grouped = (10 + 2) * 3;
`,
  },
  {
    id: 'variables-and-assignments',
    title: '3. Variables & Assignments',
    category: 'Basics',
    description: 'Variable declaration with let, initialization, and subsequent assignment expressions.',
    code: `// Variable Declarations and Assignments
let score = 50;
let bonus = 25;
score = score + bonus;
let finalScore = score * 2;
`,
  },
  {
    id: 'nested-arithmetic-logic',
    title: '4. Nested Arithmetic & Logic',
    category: 'Basics',
    description: 'Deeply nested expressions blending arithmetic, relational comparisons, and logical operators.',
    code: `// Complex Nested Expression
let a = 5;
let b = 10;
let c = 15;
let condition = (a + b < c) && (c % 2 == 1 || a * 2 >= b);
`,
  },
  {
    id: 'conditional-statements',
    title: '5. Conditional (If / Else)',
    category: 'Control Flow',
    description: 'If-else branching with nested statement blocks and comparison condition.',
    code: `// Conditional Branching
let marks = 85;
let grade = "Pass";

if (marks >= 90) {
  grade = "Grade A";
} else if (marks >= 75) {
  grade = "Grade B";
} else {
  grade = "Grade C";
}
`,
  },
  {
    id: 'while-loops',
    title: '6. While Loop & Iteration',
    category: 'Control Flow',
    description: 'Pre-tested while loop accumulating a sum and mutating a loop counter.',
    code: `// While Loop Accumulator
let counter = 1;
let sum = 0;

while (counter <= 5) {
  sum = sum + counter;
  counter = counter + 1;
}
`,
  },
  {
    id: 'nested-scopes',
    title: '7. Nested Blocks & Lexical Scope',
    category: 'Control Flow',
    description: 'Demonstrates block-scoped variables shadowing outer scope declarations.',
    code: `// Lexical Scoping and Shadowing
let globalVar = 100;

{
  // Inner block shadows globalVar
  let globalVar = 200;
  let innerVar = 50;
  let sum = globalVar + innerVar;
}

// Outer globalVar remains untouched
let check = globalVar;
`,
  },
  {
    id: 'function-declarations',
    title: '8. Functions & Subroutines',
    category: 'Functions',
    description: 'Named functions with formal parameters, return statements, and call expressions.',
    code: `// Functions and Call Expressions
fn calculateArea(width, height) {
  let area = width * height;
  return area;
}

let w = 12;
let h = 8;
let result = calculateArea(w, h);
`,
  },
  {
    id: 'syntax-errors-demo',
    title: '9. Syntax Error Recovery Demo',
    category: 'Errors',
    description: 'Demonstrates how the parser detects syntax errors and recovers using synchronization.',
    code: `// Syntax Error Recovery Demo
// Notice the missing identifier and invalid operator sequence
let = 100;
let validVar = 50;
let broken = 10 + * 20;
let restored = validVar + 10;
`,
  },
  {
    id: 'semantic-errors-demo',
    title: '10. Semantic Error Detection Demo',
    category: 'Errors',
    description: 'Demonstrates symbol table scope checking: undeclared variables and duplicate declarations.',
    code: `// Semantic Error Detection Demo
let registered = 10;
let registered = 20; // Duplicate declaration in same scope

let total = registered + unknownVar; // Undeclared variable access
missingTarget = 40; // Assignment to undeclared identifier
`,
  },
  {
    id: 'constant-folding-demo',
    title: '11. Constant Folding Optimization',
    category: 'Optimization',
    description: 'Demonstrates AST constant folding: compile-time evaluation of pure constant subtrees.',
    code: `// Constant Folding Demonstration
// Toggle "Optimized AST" to see these compile-time folded into constant literals!
let arithmetic = 2 + 3 * 4;
let booleanLogic = true && !false;
let stringConcat = "Compiler " + "Design";
let dynamicExpr = arithmetic + 10;
`,
  },
];
