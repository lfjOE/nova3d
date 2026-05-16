import { useRef, useEffect, useCallback } from 'react';

export default function Editor({ code, onChange }) {
  const textareaRef = useRef(null);
  const lineNumbersRef = useRef(null);
  const lines = code.split('\n');

  const syncScroll = useCallback(() => {
    if (textareaRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  }, []);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const ta = textareaRef.current;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const newCode = code.substring(0, start) + '  ' + code.substring(end);
      onChange(newCode);
      requestAnimationFrame(() => {
        ta.selectionStart = ta.selectionEnd = start + 2;
      });
    }
  }, [code, onChange]);

  return (
    <div className="flex flex-1 min-h-0 overflow-hidden">
      {/* Line numbers gutter */}
      <div
        ref={lineNumbersRef}
        className="overflow-hidden text-slate-500 text-sm font-mono py-3 px-3 select-none text-right leading-5"
        style={{ minWidth: '3rem', background: '#111827' }}
        aria-hidden="true"
      >
        {lines.map((_, i) => (
          <div key={i + 1} className="h-5">
            {i + 1}
          </div>
        ))}
      </div>

      {/* Code textarea */}
      <textarea
        ref={textareaRef}
        value={code}
        onChange={(e) => onChange(e.target.value)}
        onScroll={syncScroll}
        onKeyDown={handleKeyDown}
        spellCheck={false}
        className="flex-1 bg-slate-900 text-slate-100 font-mono text-sm p-3 resize-none outline-none
                   border-0 leading-5 overflow-auto"
        style={{ tabSize: 2 }}
        aria-label="Editor de código Nova3D"
      />
    </div>
  );
}
