import { useRef } from 'react';
import { TopBar } from '../components/layout/TopBar';
import { Workspace } from '../components/layout/Workspace';

export function App() {
  const workspaceRef = useRef<HTMLDivElement>(null);

  const handleGlobalExportJson = () => {
    // Find the export json button in console or trigger download
    const downloadBtn = document.querySelector('button[title="Download AST as JSON"]') as HTMLButtonElement;
    if (downloadBtn) {
      downloadBtn.click();
    } else {
      // Direct click on the AST JSON copy or download
      const copyBtn = document.querySelector('button:has-text("Download")') as HTMLButtonElement;
      if (copyBtn) copyBtn.click();
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-workbench-bg font-sans select-none">
      <TopBar
        onRunAnalyse={() => {
          // Trigger analyse in active workspace
          const parseBtn = document.querySelector('button[title="Parse and analyse code"]') as HTMLButtonElement;
          if (parseBtn) parseBtn.click();
        }}
        onReset={() => {
          const resetBtn = document.querySelector('button[title="Clear editor"]') as HTMLButtonElement;
          if (resetBtn) resetBtn.click();
        }}
        diagnostics={[]}
        onExportJson={handleGlobalExportJson}
      />

      <div ref={workspaceRef} className="flex-1 min-h-0 flex flex-col">
        <Workspace />
      </div>
    </div>
  );
}

export default App;
