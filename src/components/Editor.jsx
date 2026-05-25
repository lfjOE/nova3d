import { useRef, useCallback, useMemo } from 'react';
import { highlight } from '../lang/nova3dHighlighter';

export default function Editor({ code, onChange, diagnostics = [] }) {
  const textareaRef = useRef(null);
  const lineNumbersRef = useRef(null);
  const highlightRef = useRef(null);
  const lines = code.split('\n');

  // Build a map of line -> worst severity for gutter markers
  const lineMarkers = {};
  for (const d of diagnostics) {
    const existing = lineMarkers[d.line];
    if (!existing || (d.severity === 'error' && existing !== 'error')) {
      lineMarkers[d.line] = d.severity;
    }
  }

  // Memoize highlighted HTML so we don't re-highlight on every render
  const highlightedHtml = useMemo(() => highlight(code), [code]);

  const syncScroll = useCallback(() => {
    const ta = textareaRef.current;
    if (ta && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = ta.scrollTop;
    }
    if (ta && highlightRef.current) {
      highlightRef.current.scrollTop = ta.scrollTop;
      highlightRef.current.scrollLeft = ta.scrollLeft;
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
        className="editor-gutter"
        aria-hidden="true"
      >
        {lines.map((_, i) => {
          const lineNum = i + 1;
          const marker = lineMarkers[lineNum];
          return (
            <div
              key={lineNum}
              className={`editor-gutter-line ${marker ? `gutter-${marker}` : ''}`}
            >
              {marker && (
                <span className={`gutter-marker gutter-marker-${marker}`} />
              )}
              <span>{lineNum}</span>
            </div>
          );
        })}
      </div>

      {/* Code area — highlight layer + transparent textarea */}
      <div className="editor-code-area">
        {/* Syntax-highlighted layer (behind the textarea) */}
        <pre
          ref={highlightRef}
          className="editor-highlight-layer"
          aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: highlightedHtml }}
        />

        {/* Transparent textarea for actual editing */}
        <textarea
          ref={textareaRef}
          value={code}
          onChange={(e) => onChange(e.target.value)}
          onScroll={syncScroll}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          className="editor-textarea"
          style={{ tabSize: 2 }}
          aria-label="Editor de código Nova3D"
        />
      </div>
    </div>
  );
}
