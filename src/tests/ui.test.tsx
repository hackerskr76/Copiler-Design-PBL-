import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { NodeInspector } from '../components/inspector/NodeInspector';
import { DiagnosticsPanel } from '../components/console/DiagnosticsPanel';
import { TokenTable } from '../components/console/TokenTable';
import { StatisticsPanel } from '../components/console/StatisticsPanel';
import { ASTJsonViewer } from '../components/console/ASTJsonViewer';
import { CSTComparePanel } from '../components/console/CSTComparePanel';
import { createBinaryExpression, createNumericLiteral } from '../compiler/ast/builders';
import { createDiagnostic, SourceSpan } from '../compiler/diagnostics/Diagnostic';
import { compileSource } from '../compiler/index';

const dummySpan: SourceSpan = {
  start: 0,
  end: 5,
  startLine: 1,
  startColumn: 1,
  endLine: 1,
  endColumn: 6,
};

describe('AST Studio UI Components', () => {
  it('NodeInspector displays node properties and educational concept', () => {
    const left = createNumericLiteral(10, '10', dummySpan);
    const right = createNumericLiteral(20, '20', dummySpan);
    const binaryNode = createBinaryExpression('+', left, right, dummySpan);

    const onSelectNode = vi.fn();
    const onJumpToLine = vi.fn();

    render(
      <NodeInspector
        selectedNode={binaryNode}
        astRoot={binaryNode}
        onSelectNode={onSelectNode}
        onJumpToLine={onJumpToLine}
      />
    );

    // Verify node type and operator are displayed
    expect(screen.getByText('BinaryExpression')).toBeInTheDocument();
    expect(screen.getByText('+')).toBeInTheDocument();
    expect(screen.getByText(/Compiler Concept/i)).toBeInTheDocument();
    expect(screen.getByText(/addition \/ string concatenation/i)).toBeInTheDocument();

    // Verify jump to line button works
    const jumpBtn = screen.getByText(/Line 1, Col 1/i);
    fireEvent.click(jumpBtn);
    expect(onJumpToLine).toHaveBeenCalledWith(1);
  });

  it('DiagnosticsPanel displays errors, warnings, and suggested fixes', () => {
    const diag = createDiagnostic(
      'syntax',
      'error',
      'Expected semicolon',
      2,
      10,
      dummySpan,
      "Insert ';' at end of line"
    );
    const onJumpToLine = vi.fn();

    render(<DiagnosticsPanel diagnostics={[diag]} onJumpToLine={onJumpToLine} />);

    expect(screen.getByText('Expected semicolon')).toBeInTheDocument();
    expect(screen.getByText(/Fix: Insert ';' at end of line/i)).toBeInTheDocument();
    expect(screen.getByText(/syntax/i)).toBeInTheDocument();

    // Click diagnostic to jump to line
    fireEvent.click(screen.getByText('Expected semicolon'));
    expect(onJumpToLine).toHaveBeenCalledWith(2);
  });

  it('TokenTable lists all tokens and supports search filter', () => {
    const { tokens } = compileSource('let x = 42;');
    const onJumpToLine = vi.fn();

    render(<TokenTable tokens={tokens} onJumpToLine={onJumpToLine} />);

    expect(screen.getByText('LET')).toBeInTheDocument();
    expect(screen.getAllByText('42').length).toBeGreaterThanOrEqual(1);

    // Filter tokens
    const searchInput = screen.getByPlaceholderText('Filter tokens...');
    fireEvent.change(searchInput, { target: { value: 'LET' } });

    expect(screen.getByText('LET')).toBeInTheDocument();
    expect(screen.queryByText('42')).not.toBeInTheDocument();
  });

  it('StatisticsPanel renders compilation metrics cleanly', () => {
    const { statistics } = compileSource('let x = 10 + 20;');

    render(<StatisticsPanel statistics={statistics} />);

    expect(screen.getByText('AST Node Count')).toBeInTheDocument();
    expect(screen.getByText('Total Tokens')).toBeInTheDocument();
    expect(screen.getByText('Maximum Depth')).toBeInTheDocument();
    expect(screen.getByText('Parse Duration')).toBeInTheDocument();
  });

  it('ASTJsonViewer renders formatted JSON and handles copying', () => {
    const { ast } = compileSource('let a = 1;');

    render(<ASTJsonViewer ast={ast} />);

    expect(screen.getByText(/Program/)).toBeInTheDocument();
    expect(screen.getByText(/VariableDeclaration/)).toBeInTheDocument();

    const copyBtn = screen.getByRole('button', { name: /Copy JSON/i });
    expect(copyBtn).toBeInTheDocument();
  });

  it('CSTComparePanel explains AST vs CST and triggers example loading', () => {
    const onLoadExample = vi.fn();
    render(<CSTComparePanel onLoadExample={onLoadExample} />);

    expect(screen.getByText(/Concrete Parse Tree \(Parse Tree \/ CST\)/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Abstract Syntax Tree \(AST\)/i).length).toBeGreaterThanOrEqual(1);

    const loadBtn = screen.getByRole('button', { name: /Load `\(10 \+ 2\) \* 3` Example/i });
    fireEvent.click(loadBtn);
    expect(onLoadExample).toHaveBeenCalledWith('(10 + 2) * 3;');
  });
});
