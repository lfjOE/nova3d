import { useState, useCallback } from 'react';
import Header from './components/Header';
import Editor from './components/Editor';
import Footer from './components/Footer';
import CompileModal from './components/CompileModal';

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
  const [modalOpen, setModalOpen] = useState(false);
  const [compiled, setCompiled] = useState(false);

  const lineCount = code.split('\n').length;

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

  return (
    <div className="flex flex-col h-screen bg-slate-900">
      <Header onCompile={handleCompile} />
      <Editor code={code} onChange={setCode} />
      <Footer lineCount={lineCount} />
      {modalOpen && (
        <CompileModal
          lineCount={lineCount}
          compiled={compiled}
          onCompileDone={handleCompileDone}
          onClose={handleCloseModal}
          onDownload={handleDownload}
        />
      )}
    </div>
  );
}
