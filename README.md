# AST Studio — Abstract Syntax Tree Generator & Visualiser

> **An Interactive Educational Compiler Engineering Workbench for Compiler Design & Programming Language Theory**

---

## Academic Project Synopsis

**Project Title:** AST Studio: Web-Based Abstract Syntax Tree Generator and Visualiser  
**Domain:** Compiler Design / Systems Engineering / Programming Languages  
**Frontend Architecture:** React 18, TypeScript (Strict Mode), Vite, Tailwind CSS, Monaco Editor, React Flow (@xyflow/react), Dagre Tree Layout  
**Compiler Frontend:** Handwritten Lexer, Pratt Top-Down Operator Precedence Expression Parser, Recursive-Descent Statement Parser, Symbol Table Scope Manager, Constant-Folding AST Optimizer, Concrete Syntax Tree (Parse Tree) Derivation Engine.

### Executive Summary
Compilers are the foundation of computer science, yet visualizing how unstructured text is transformed into semantic syntax trees remains one of the greatest pedagogical hurdles for undergraduate students. **AST Studio** bridges the gap between theoretical compiler textbooks and practical software engineering. Unlike simplistic toys or static graph simulators, AST Studio contains a complete, production-grade compiler frontend implemented from scratch in pure TypeScript. It tokenizes source code, parses expressions using Vaughan Pratt’s top-down operator precedence algorithm, constructs strongly typed Abstract Syntax Trees (AST) using TypeScript discriminated unions, builds Concrete Syntax Trees (CST) to expose terminal grammar symbols, performs symbol table semantic validation, and transforms trees via compile-time constant folding.

---

## Table of Contents
1. [Problem Statement](#1-problem-statement)
2. [Project Objectives](#2-project-objectives)
3. [Key Features](#3-key-features)
4. [Compiler Architecture & Pipeline](#4-compiler-architecture--pipeline)
5. [Pratt Parsing & Operator Precedence](#5-pratt-parsing--operator-precedence)
6. [AST vs. Concrete Parse Tree (CST) Comparison](#6-ast-vs-concrete-parse-tree-cst-comparison)
7. [MiniLang Formal Grammar Specification (EBNF)](#7-minilang-formal-grammar-specification-ebnf)
8. [Technology Stack](#8-technology-stack)
9. [Project Folder Structure](#9-project-folder-structure)
10. [Setup & Execution Instructions](#10-setup--execution-instructions)
11. [Automated Verification & Test Suite](#11-automated-verification--test-suite)
12. [Sample Programs Library](#12-sample-programs-library)
13. [Compiler Design Viva Examination Guide](#13-compiler-design-viva-examination-guide)
14. [Known Limitations & Future Enhancements](#14-known-limitations--future-enhancements)
15. [Academic References](#15-academic-references)

---

## 1. Problem Statement
Traditional Compiler Design courses often focus heavily on mathematical formalisms (Context-Free Grammars, LL/LR parsing tables, and Chomsky hierarchies) while relying on legacy CLI tools like Flex and Bison. Students frequently struggle to:
- Intuitively understand why operator precedence dictates tree nesting (e.g., why `*` binds tighter than `+`).
- Grasp the critical distinction between a Concrete Syntax Tree (with terminal punctuation) and an Abstract Syntax Tree (pure semantic structure).
- Visualize how lexical tokens map to source spans and error diagnostics.
- Trace recursive descent and Pratt parser state transitions in real time.

AST Studio solves these problems by providing an interactive, zero-installation browser-based workbench that surfaces internal compiler data structures with complete transparency.

---

## 2. Project Objectives
1. **Real Compiler Implementation:** Write a genuine lexical analyzer and Pratt parser without using regular-expression split hacks or hardcoded trees.
2. **Interactive Node-and-Edge Visualizer:** Automatically layout AST nodes with hierarchical top-to-bottom positioning, category-based color tokens, zoom, pan, minimap, and subtree collapse/expand.
3. **Comprehensive Diagnostic Feedback:** Provide line-and-column accurate diagnostics with error recovery synchronization for lexical, syntax, and semantic errors.
4. **Concrete vs. Abstract Tree Comparison:** Render both the Concrete Parse Tree (retaining grammar terminals like parentheses and semicolons) and the Abstract Syntax Tree side by side.
5. **Real AST Optimization:** Perform true compile-time constant folding on the AST without modifying user source code, displaying transformation records and before/after trees.
6. **Data Serialization & Export:** Enable one-click export of the generated AST as deterministic JSON and the visual graph as high-resolution SVG or PNG images.

---

## 3. Key Features

### 🖥️ Professional IDE Workbench Layout
- **Monaco Code Editor:** Industry-standard editing experience with line numbers, code folding, bracket matching, syntax highlighting, and inline diagnostic markers.
- **Top Navigation Bar:** Sample program selector, MiniLang grammar cheatsheet modal, viva preparation reference, and compilation status indicators.
- **Node Inspector Panel:** Deep inspection of selected AST/CST nodes, category badges, operator attributes, source span offsets, parent/children navigation links, and dynamic educational explanations.
- **Collapsible Compiler Console:**
  - **Diagnostics Tab:** Real-time errors, warnings, and suggested fixes with one-click line jumping.
  - **Tokens Tab:** Complete searchable table of lexical tokens with lexemes, literals, line numbers, and character spans.
  - **AST JSON Tab:** Deterministic, formatted JSON viewer with copy to clipboard, download, and schema-validated JSON import.
  - **Parse Trace Tab:** Step-by-step interactive stepper documenting Pratt parser lookahead and binding power decisions.
  - **Statistics Tab:** Measured metrics including token counts, node counts, max depth, declaration/expression counts, and parse latency in milliseconds.
  - **AST vs CST Tab:** Pedagogical guide detailing why parentheses and punctuation exist in CSTs but are stripped into semantic AST hierarchies.

---

## 4. Compiler Architecture & Pipeline

The system follows a strict staged architecture:

```
                  ┌────────────────────────┐
                  │      SOURCE CODE       │
                  └───────────┬────────────┘
                              │
                    Lexical Analysis (Lexer)
                              │
                              ▼
                  ┌────────────────────────┐
                  │      TOKEN STREAM      │
                  │ (Lexemes, Types, Spans)│
                  └───────────┬────────────┘
                              │
                    Syntax Analysis (Parser)
                    [Pratt + Recursive Descent]
                              │
               ┌──────────────┴──────────────┐
               ▼                             ▼
     ┌───────────────────┐         ┌───────────────────┐
     │  ABSTRACT SYNTAX  │         │  CONCRETE PARSE   │
     │    TREE (AST)     │         │    TREE (CST)     │
     └─────────┬─────────┘         └───────────────────┘
               │
      Semantic Analysis
      (Symbol Table & Scopes)
               │
               ▼
     ┌───────────────────┐
     │ AST OPTIMIZATION  │
     │ (Constant Folded) │
     └─────────┬─────────┘
               │
    Interactive Visualizer & Export
       (React Flow, Dagre, JSON)
```

### Module Responsibilities:
- `src/compiler/lexer/`: Scans raw strings into tokens (`Token.ts`) using character stream inspection, tracking 1-based lines, columns, and 0-based character offsets (`Lexer.ts`).
- `src/compiler/ast/`: Strongly typed discriminated union node definitions (`nodes.ts`), factory functions (`builders.ts`), traversal/walker algorithms (`traversal.ts`), and deterministic JSON serialization (`serialize.ts`).
- `src/compiler/parser/`: Vaughan Pratt expression parsing with token precedence mapping (`precedence.ts`), recursive-descent statement parsing, panic-mode error synchronization (`Parser.ts`), and real trace event logging (`ParseTrace.ts`).
- `src/compiler/cst/`: Constructs concrete parse tree retaining production rules and terminal tokens (`cst.ts`).
- `src/compiler/semantic/`: Manages scope hierarchies, detects duplicate declarations, catches undeclared variables, validates function argument arity, and emits unused variable warnings (`symbolTable.ts`, `analyzer.ts`).
- `src/compiler/optimizer/`: AST transformation module that recursively folds pure constant arithmetic, relational, logical, and string operations (`constantFolding.ts`).

---

## 5. Pratt Parsing & Operator Precedence

MiniLang expressions are parsed using **Pratt Parsing** (Top-Down Operator Precedence). Unlike traditional recursive descent, which requires a new grammar rule and call stack frame for every precedence level, Pratt parsing relies on two functions:
1. **Null Denotation (`nud`):** Handles tokens that appear at the beginning of an expression (literals, identifiers, unary prefix operators `+`, `-`, `!`, and grouping parentheses `(`).
2. **Left Denotation (`led`):** Handles tokens that appear in the middle or end of an expression (binary operators `+`, `*`, `&&`, assignment `=`, function calls `(`).

### Precedence Hierarchy:
| Level | Precedence Name | Operators | Associativity |
|:---:|:---|:---|:---|
| 1 | `ASSIGNMENT` | `=` | Right-to-Left |
| 2 | `LOGICAL_OR` | `\|\|` | Left-to-Right |
| 3 | `LOGICAL_AND` | `&&` | Left-to-Right |
| 4 | `EQUALITY` | `==`, `!=` | Left-to-Right |
| 5 | `RELATIONAL` | `<`, `<=`, `>`, `>=` | Left-to-Right |
| 6 | `SUM` | `+`, `-` | Left-to-Right |
| 7 | `PRODUCT` | `*`, `/`, `%` | Left-to-Right |
| 8 | `PREFIX` | `!`, `-`, `+` | Prefix |
| 9 | `CALL` | `(` | Left-to-Right |

#### Concrete Walkthrough: `10 + 2 * 3`
1. `parseExpression(LOWEST)` calls `parsePrefix()` on `10` -> returns `NumericLiteral(10)`.
2. Lookahead token is `+` (Precedence `SUM = 6`). Since `6 > LOWEST`, `parseInfix()` is invoked.
3. Infix `+` consumes token and calls `parseExpression(SUM)` for its right-hand side.
4. `parsePrefix()` on `2` -> returns `NumericLiteral(2)`.
5. Lookahead token is `*` (Precedence `PRODUCT = 7`). Since `7 > SUM (6)`, the while-loop continues: `*` binds more tightly!
6. Infix `*` consumes token and parses `3` with precedence `PRODUCT` -> returns `NumericLiteral(3)`.
7. `BinaryExpression('*', 2, 3)` is constructed as the right child of `+`.
8. Final AST: `Add(10, Multiply(2, 3))`.

---

## 6. AST vs. Concrete Parse Tree (CST) Comparison

| Feature | Concrete Syntax Tree (Parse Tree / CST) | Abstract Syntax Tree (AST) |
|:---|:---|:---|
| **Grammar Derivations** | Contains internal nodes for every grammar rule (`<AdditiveExpr>`, `<Term>`). | Omits intermediate non-terminals; links operands directly. |
| **Punctuation & Delimiters** | Stores terminal leaves: parentheses `'('`, `')'`, semicolons `';'`. | Punctuation is stripped; parentheses determine structure without existing as nodes. |
| **Node Count** | High redundancy (e.g. 15+ nodes for `(10 + 2) * 3`). | Minimalist and semantic (e.g. 5 nodes for `Multiply(Add(10, 2), 3)`). |
| **Primary Use** | Grammar verification and syntax validation. | Semantic analysis, type checking, optimization, code generation. |

---

## 7. MiniLang Formal Grammar Specification (EBNF)

```ebnf
Program        ::= Statement* EOF

Statement      ::= VariableDeclaration
                 | FunctionDeclaration
                 | IfStatement
                 | WhileStatement
                 | ReturnStatement
                 | BlockStatement
                 | ExpressionStatement

VariableDeclaration ::= "let" IDENTIFIER ("=" Expression)? ";"

FunctionDeclaration ::= ("fn" | "function") IDENTIFIER "(" ParameterList? ")" BlockStatement
ParameterList       ::= IDENTIFIER ("," IDENTIFIER)*

IfStatement         ::= "if" "("? Expression ")"? Statement ("else" Statement)?
WhileStatement      ::= "while" "("? Expression ")"? Statement
ReturnStatement     ::= "return" Expression? ";"
BlockStatement      ::= "{" Statement* "}"
ExpressionStatement ::= Expression ";"

Expression     ::= Assignment
Assignment     ::= IDENTIFIER "=" Expression | LogicalOr
LogicalOr      ::= LogicalAnd ("||" LogicalAnd)*
LogicalAnd     ::= Equality ("&&" Equality)*
Equality       ::= Relational (("==" | "!=") Relational)*
Relational     ::= Additive (("<" | "<=" | ">" | ">=") Additive)*
Additive       ::= Multiplicative (("+" | "-") Multiplicative)*
Multiplicative ::= Unary (("*" | "/" | "%") Unary)*
Unary          ::= ("-" | "+" | "!") Unary | Call
Call           ::= Primary ("(" ArgumentList? ")")*
ArgumentList   ::= Expression ("," Expression)*

Primary        ::= NUMBER
                 | STRING
                 | BOOLEAN
                 | IDENTIFIER
                 | "(" Expression ")"
```

---

## 8. Technology Stack

- **Core Framework:** React 18.3.1 with React DOM
- **Language:** TypeScript 5.7.3 configured in strict mode (`noUnusedLocals`, `noFallthroughCasesInSwitch`)
- **Build Tool:** Vite 6.1.0 with `@vitejs/plugin-react`
- **Styling:** Tailwind CSS 3.4.17 with PostCSS and custom dark IDE theme tokens
- **Code Editor:** `@monaco-editor/react` (Monaco Editor v4.7.0) with custom Monarch language tokenizer
- **Visualizer Engine:** `@xyflow/react` (React Flow v12.4.4)
- **Hierarchical Layout:** `dagre` 0.8.5 graph layout engine
- **Export Utilities:** `html-to-image` for client-side raster and vector image capture
- **Iconography:** `lucide-react`
- **Testing Framework:** Vitest 3.0.6, `@testing-library/react` 16.2.0, `@testing-library/jest-dom` 6.6.3, `jsdom` 26.0.0

---

## 9. Project Folder Structure

```
e:/compiler design project/
├── index.html                     # Application HTML entry point
├── package.json                   # Dependencies, build, and test scripts
├── tsconfig.json                  # Strict TypeScript configuration
├── vite.config.ts                 # Vite bundler & Vitest test runner config
├── tailwind.config.js             # Tailwind CSS tokens & color palette
├── postcss.config.js              # PostCSS autoprefixer pipeline
├── src/
│   ├── app/
│   │   └── App.tsx                # Application layout coordinator
│   ├── compiler/
│   │   ├── index.ts               # Compiler pipeline facade & compileSource()
│   │   ├── diagnostics/
│   │   │   └── Diagnostic.ts      # Diagnostic data model & severity levels
│   │   ├── lexer/
│   │   │   ├── Token.ts           # TokenType enumeration & Token interface
│   │   │   └── Lexer.ts           # Handwritten tokenizer with span tracking
│   │   ├── ast/
│   │   │   ├── nodes.ts           # Strongly typed discriminated unions
│   │   │   ├── builders.ts        # Node creation factory functions
│   │   │   ├── traversal.ts       # AST visitor, statistics, & explanations
│   │   │   └── serialize.ts       # Deterministic JSON serializer & validator
│   │   ├── parser/
│   │   │   ├── precedence.ts      # Precedence table & token binding power
│   │   │   ├── ParseTrace.ts      # Structured trace recorder for Pratt parser
│   │   │   └── Parser.ts          # Pratt + recursive-descent parser with sync
│   │   ├── cst/
│   │   │   └── cst.ts             # Concrete Syntax Tree (Parse Tree) builder
│   │   ├── semantic/
│   │   │   ├── symbolTable.ts     # Scope stack & symbol entry tracker
│   │   │   └── analyzer.ts        # Undeclared, duplicate, and arity checker
│   │   └── optimizer/
│   │       └── constantFolding.ts # Constant folding AST transformation engine
│   ├── components/
│   │   ├── layout/
│   │   │   ├── TopBar.tsx         # Navigation, grammar modal, viva guide
│   │   │   └── Workspace.tsx      # 3-column responsive layout coordinator
│   │   ├── editor/
│   │   │   └── CodeEditor.tsx     # Monaco Editor with MiniLang Monarch tokens
│   │   ├── visualizer/
│   │   │   ├── ASTCanvas.tsx      # React Flow interactive graph canvas
│   │   │   ├── CustomASTNode.tsx  # Styled custom tree node with collapse toggle
│   │   │   ├── astToGraph.ts      # AST/CST to React Flow element converter
│   │   │   └── treeLayout.ts      # Dagre hierarchical layout generator
│   │   ├── inspector/
│   │   │   └── NodeInspector.tsx  # Selected node property inspector
│   │   └── console/
│   │       ├── ConsolePanel.tsx   # Collapsible console container & tabs
│   │       ├── TokenTable.tsx     # Searchable lexical token stream table
│   │       ├── DiagnosticsPanel.tsx # Categorized errors with suggested fixes
│   │       ├── ASTJsonViewer.tsx  # Formatted JSON with copy/download/import
│   │       ├── StatisticsPanel.tsx # Measured compilation metrics cards
│   │       ├── ParseTracePanel.tsx # Step-by-step Pratt parser execution trace
│   │       └── CSTComparePanel.tsx# AST vs CST comparison educational guide
│   ├── examples/
│   │   └── examples.ts            # 11 functional academic sample programs
│   ├── styles/
│   │   └── index.css              # Tailwind base layer & dark scrollbar styles
│   ├── tests/
│   │   ├── setup.ts               # Testing Library jest-dom extensions
│   │   ├── lexer.test.ts          # Tokenizer tests
│   │   ├── parser.test.ts         # Pratt precedence & statement tests
│   │   ├── semantic.test.ts       # Scope & symbol table tests
│   │   ├── optimizer.test.ts      # Constant folding transformation tests
│   │   ├── cst.test.ts            # CST vs AST comparison tests
│   │   └── ui.test.tsx            # Component rendering & interaction tests
│   └── main.tsx                   # React DOM root entry
```

---

## 10. Setup & Execution Instructions

### Prerequisites
- **Node.js:** v18.0.0 or higher (Tested on v24.14.1)
- **Package Manager:** npm v9.0.0 or higher (Tested on v11.11.0)

### 1. Clone or Open Project
```bash
cd "e:\compiler design project"
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run Development Server
```bash
npm run dev
```
The application will start immediately at `http://localhost:5173`. Open this URL in any modern web browser (Chrome, Firefox, Safari, Edge).

### 4. Run Automated Test Suite
```bash
npm run test
```
Executes all 30 unit, integration, and UI tests using Vitest.

### 5. Build for Production
```bash
npm run build
```
Type-checks the codebase via `tsc` and bundles optimized production assets into `dist/`.

### 6. Preview Production Build
```bash
npm run preview
```
Spins up a lightweight local server to inspect the production distribution.

---

## 11. Automated Verification & Test Suite

The test suite consists of **30 comprehensive tests** across 6 distinct test specifications:

```
 RUN  v3.2.7 E:/compiler design project

 ✓ src/tests/lexer.test.ts (6 tests)
   - tokenizes numeric integers and decimal literals
   - tokenizes identifiers and keywords
   - tokenizes multi-character operators correctly (==, !=, <=, >=, &&, ||)
   - tokenizes string literals with escape sequences
   - skips comments and tracks line/column offsets
   - records diagnostic on unexpected characters without crashing

 ✓ src/tests/parser.test.ts (7 tests)
   - correctly handles operator precedence: 10 + 2 * 3
   - correctly respects parentheses grouping: (10 + 2) * 3
   - maintains left-associativity for subtraction: 10 - 5 - 2
   - parses variable declarations and assignments
   - parses conditional if-else statements and while loops
   - parses function declarations, returns, and calls
   - records diagnostics and recovers from syntax errors

 ✓ src/tests/semantic.test.ts (5 tests)
   - detects duplicate declarations in the same scope
   - permits shadowing in a nested block scope
   - detects use of undeclared variable
   - detects assignment to undeclared variable
   - detects function call parameter mismatch and undeclared functions

 ✓ src/tests/cst.test.ts (1 test)
   - CST includes terminal punctuation and grammar non-terminals

 ✓ src/tests/optimizer.test.ts (5 tests)
   - folds arithmetic expressions: 2 + 3 * 4 -> 14
   - folds boolean logic: true && false and !true
   - folds string concatenation: "hello " + "world"
   - does NOT fold expressions involving variables
   - handles division by zero safely without crashing or corrupting tree

 ✓ src/tests/ui.test.tsx (6 tests)
   - NodeInspector displays node properties and educational concept
   - DiagnosticsPanel displays errors, warnings, and suggested fixes
   - TokenTable lists all tokens and supports search filter
   - StatisticsPanel renders compilation metrics cleanly
   - ASTJsonViewer renders formatted JSON and handles copying
   - CSTComparePanel explains AST vs CST and triggers example loading

 Test Files  6 passed (6)
      Tests  30 passed (30)
```

---

## 12. Sample Programs Library

AST Studio includes 11 pre-configured sample programs accessible via the top editor dropdown:

1. **Arithmetic Precedence:** Demonstrates why `10 + 2 * 3` produces an addition root with multiplication child.
2. **Parenthesised Expressions:** Demonstrates how `(10 + 2) * 3` resets precedence to evaluate addition first.
3. **Variables & Assignments:** Illustrates `let` declarations and subsequent assignment expressions.
4. **Nested Arithmetic & Logic:** Demonstrates complex deep expressions blending arithmetic, relational comparisons, and boolean logic (`&&`, `||`).
5. **Conditional (If / Else):** Shows branching with consequent and alternate statement blocks.
6. **While Loop & Iteration:** Illustrates loop headers and accumulated block mutation.
7. **Nested Blocks & Lexical Scope:** Shows block-level scoping and variable shadowing in nested scopes.
8. **Functions & Subroutines:** Illustrates `fn` declarations, parameter lists, returns, and function calls.
9. **Syntax Error Recovery Demo:** Demonstrates parser error synchronization (`synchronize()`) recovering from missing tokens without crashing.
10. **Semantic Error Detection Demo:** Demonstrates symbol table validation flagging undeclared identifiers and duplicate variables in the same scope.
11. **Constant Folding Optimization:** Demonstrates compile-time evaluation of constant arithmetic (`2 + 3 * 4` -> `14`), boolean logic (`true && !false` -> `true`), and string concatenation.

---

## 13. Compiler Design Viva Examination Guide

Below are the most common Compiler Design viva questions and how AST Studio exemplifies their answers:

### Q1: What is the difference between a Lexer and a Parser?
**Answer:** The **Lexer (Lexical Analyzer)** converts a raw character stream into a flat sequence of discrete tokens (lexemes with types like `NUMBER`, `IDENTIFIER`, `PLUS`). The **Parser (Syntax Analyzer)** takes this token sequence and verifies that it conforms to the language's grammar, organizing tokens into a hierarchical tree structure (the AST).

### Q2: Why is an AST preferred over a Parse Tree in modern compiler pipelines?
**Answer:** A Concrete Parse Tree retains every grammar production rule and syntax token (like parentheses, commas, and semicolons). An AST abstracts away these syntactic delimiters and represents only the meaningful semantic operations and operands. This reduces tree size, accelerates analysis, and simplifies intermediate code generation.

### Q3: How does Pratt Parsing solve the limitations of standard recursive descent?
**Answer:** In traditional recursive descent, handling 10 levels of operator precedence requires 10 nested functions and call-stack frames (`expr -> logicalOr -> equality -> rel -> add -> mul -> ...`). Pratt parsing uses numerical binding power (precedence values) to parse expressions in a compact loop, achieving cleaner code, better performance, and trivial handling of associativity.

### Q4: How does error recovery work in your parser?
**Answer:** When an unexpected token is encountered, the parser records a structured diagnostic and calls `synchronize()`. In panic mode synchronization, the parser discards tokens until it encounters a synchronization boundary (such as a semicolon `;` or a statement-initiating keyword like `let`, `if`, `while`, `fn`), allowing it to resume parsing subsequent statements without crashing.

### Q5: What is Constant Folding and when is it safe to apply?
**Answer:** Constant folding is an AST optimization pass that evaluates constant expressions at compile time rather than at runtime. It is only safe to fold subtrees whose operands are pure literals with no side effects or runtime variables. AST Studio safely evaluates numeric arithmetic, string concatenation, and boolean logic while avoiding division by zero.

---

## 14. Known Limitations & Future Enhancements

### Current Scope & Limitations:
1. **Frontend-Only Pipeline:** AST Studio focuses specifically on the compiler frontend (Lexing, Parsing, Semantic Analysis, AST Transformation). It does not generate target machine code (e.g. LLVM IR, x86 assembly, or bytecode).
2. **Single-File Compilation:** The symbol table currently validates single-file scopes and does not support multi-file imports or modules.
3. **Data Types:** MiniLang supports numbers (integers and floats), booleans, and strings. User-defined structs, objects, or arrays are not yet part of the MiniLang specification.

### Future Enhancements:
- **Intermediate Representation (3-Address Code / SSA):** Add a visual pass generating Three-Address Code (TAC) or Static Single Assignment (SSA) form.
- **Virtual Machine Bytecode Interpreter:** Build an in-browser stack-based bytecode VM to execute the generated AST directly.
- **Interactive Parsing Step-Through Animation:** Provide an animated step-by-step token consumption view synced to the graph.

---

## 15. Academic References

1. Aho, A. V., Lam, M. S., Sethi, R., & Ullman, J. D. (2006). *Compilers: Principles, Techniques, and Tools* (2nd ed.). Addison-Wesley (The "Dragon Book").
2. Pratt, V. R. (1973). "Top down operator precedence". *Proceedings of the 1st Annual ACM SIGACT-SIGPLAN Symposium on Principles of Programming Languages*, pp. 41–51.
3. Nystrom, R. (2021). *Crafting Interpreters*. Genever Bench.
4. Cooper, K. D., & Torczon, L. (2011). *Engineering a Compiler* (2nd ed.). Morgan Kaufmann.
5. Appel, A. W. (2002). *Modern Compiler Implementation in Java*. Cambridge University Press.

---

*AST Studio is distributed under the MIT License for educational and academic use.*
