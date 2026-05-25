import { useState, useCallback, useEffect, useRef } from 'react';
import Header from './components/Header';
import Editor from './components/Editor';
import Footer from './components/Footer';
import ProblemsPanel from './components/ProblemsPanel';
import CompileModal from './components/CompileModal';
import { analyze } from './lang/nova3dAnalyzer';

const DEFAULT_CODE = `scene "Sistema Solar"

sphere sun radius 5
color sun yellow

sphere earth radius 2
color earth blue

position earth (15,0,0)

light sunlight type point intensity 10
position sunlight (0,0,0)

camera main position (0,20,40)

animate earth orbit sun speed 2

render hd`;

export default function App() {
  const [code, setCode] = useState(DEFAULT_CODE);
  const [diagnostics, setDiagnostics] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [compiled, setCompiled] = useState(false);
  const debounceRef = useRef(null);

  const lineCount = code.split('\n').length;
  const errorCount = diagnostics.filter(d => d.severity === 'error').length;
  const warningCount = diagnostics.filter(d => d.severity === 'warning').length;

  // Run analysis with debounce
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      const result = analyze(code);
      setDiagnostics(result);
    }, 300);
    return () => clearTimeout(debounceRef.current);
  }, [code]);

  const handleCompile = useCallback(() => {
    setCompiled(false);
    setModalOpen(true);
  }, []);

  const handleCompileDone = useCallback(() => {
    setCompiled(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setModalOpen(false);
    setCompiled(false);
  }, []);

  const handleDownload = useCallback(() => {
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'programa.nova';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [code]);

  const handleDiagnosticClick = useCallback((line) => {
    // Could scroll editor to line in the future
  }, []);

  return (
    <div className="flex flex-col h-screen bg-slate-900">
      <Header onCompile={handleCompile} />
      <Editor code={code} onChange={setCode} diagnostics={diagnostics} />
      <ProblemsPanel diagnostics={diagnostics} onDiagnosticClick={handleDiagnosticClick} />
      <Footer lineCount={lineCount} errorCount={errorCount} warningCount={warningCount} />
      {modalOpen && (
        <CompileModal
          lineCount={lineCount}
          compiled={compiled}
          onCompileDone={handleCompileDone}
          onClose={handleCloseModal}
          onDownload={handleDownload}
          diagnostics={diagnostics}
        />
      )}
    </div>
  );
}
