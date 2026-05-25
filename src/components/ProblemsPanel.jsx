import { useState, useCallback, useRef, useEffect } from 'react';

/**
 * Problems Panel — VS Code-style bottom panel showing diagnostics.
 * @param {{ diagnostics: Array<{line:number, column:number, severity:string, message:string}>, onDiagnosticClick?: (line:number)=>void }} props
 */
export default function ProblemsPanel({ diagnostics, onDiagnosticClick }) {
  const [collapsed, setCollapsed] = useState(false);
  const [height, setHeight] = useState(180);
  const dragRef = useRef(null);
  const isDragging = useRef(false);
  const startY = useRef(0);
  const startH = useRef(0);

  const errors = diagnostics.filter(d => d.severity === 'error');
  const warnings = diagnostics.filter(d => d.severity === 'warning');

  // Drag-to-resize handle
  const onMouseDown = useCallback((e) => {
    e.preventDefault();
    isDragging.current = true;
    startY.current = e.clientY;
    startH.current = height;
    document.body.style.cursor = 'ns-resize';
    document.body.style.userSelect = 'none';
  }, [height]);

  useEffect(() => {
    const onMouseMove = (e) => {
      if (!isDragging.current) return;
      const delta = startY.current - e.clientY;
      const newH = Math.max(80, Math.min(500, startH.current + delta));
      setHeight(newH);
    };
    const onMouseUp = () => {
      isDragging.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
    return () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  return (
    <div className="problems-panel" style={{ flexShrink: 0 }}>
      {/* Resize handle */}
      {!collapsed && (
        <div
          ref={dragRef}
          className="problems-resize-handle"
          onMouseDown={onMouseDown}
        />
      )}

      {/* Tab bar */}
      <div className="problems-tab-bar">
        <button
          className="problems-tab-btn"
          onClick={() => setCollapsed(!collapsed)}
        >
          <svg
            className={`problems-chevron ${collapsed ? '' : 'problems-chevron-open'}`}
            viewBox="0 0 16 16"
            fill="currentColor"
          >
            <path d="M6 4l4 4-4 4" />
          </svg>
          <span>Problemas</span>
          {diagnostics.length > 0 && (
            <span className={`problems-badge ${errors.length > 0 ? 'problems-badge-error' : 'problems-badge-warning'}`}>
              {diagnostics.length}
            </span>
          )}
        </button>

        <div className="problems-tab-summary">
          {errors.length > 0 && (
            <span className="problems-summary-item problems-summary-error">
              <svg viewBox="0 0 16 16" fill="currentColor" className="problems-icon">
                <circle cx="8" cy="8" r="6" />
                <path d="M8 4v5" stroke="white" strokeWidth="1.5" strokeLinecap="round" fill="none" />
                <circle cx="8" cy="11.5" r="0.8" fill="white" />
              </svg>
              {errors.length}
            </span>
          )}
          {warnings.length > 0 && (
            <span className="problems-summary-item problems-summary-warning">
              <svg viewBox="0 0 16 16" fill="currentColor" className="problems-icon">
                <path d="M8 1.5L1 14h14L8 1.5z" />
                <path d="M8 6v4" stroke="white" strokeWidth="1.3" strokeLinecap="round" fill="none" />
                <circle cx="8" cy="12" r="0.7" fill="white" />
              </svg>
              {warnings.length}
            </span>
          )}
          {diagnostics.length === 0 && (
            <span className="problems-summary-clean">
              <svg viewBox="0 0 16 16" fill="currentColor" className="problems-icon problems-icon-clean">
                <circle cx="8" cy="8" r="6" />
                <path d="M5 8l2 2 4-4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              </svg>
              Sin problemas
            </span>
          )}
        </div>
      </div>

      {/* Diagnostic list */}
      {!collapsed && (
        <div className="problems-list" style={{ height: `${height}px` }}>
          {diagnostics.length === 0 ? (
            <div className="problems-empty">
              <span>No se detectaron problemas en el código.</span>
            </div>
          ) : (
            diagnostics.map((d, i) => (
              <button
                key={`${d.line}-${d.column}-${i}`}
                className="problems-row"
                onClick={() => onDiagnosticClick?.(d.line)}
              >
                {d.severity === 'error' ? (
                  <svg viewBox="0 0 16 16" fill="currentColor" className="problems-row-icon problems-row-icon-error">
                    <circle cx="8" cy="8" r="6" />
                    <path d="M8 4v5" stroke="white" strokeWidth="1.5" strokeLinecap="round" fill="none" />
                    <circle cx="8" cy="11.5" r="0.8" fill="white" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 16 16" fill="currentColor" className="problems-row-icon problems-row-icon-warning">
                    <path d="M8 1.5L1 14h14L8 1.5z" />
                    <path d="M8 6v4" stroke="white" strokeWidth="1.3" strokeLinecap="round" fill="none" />
                    <circle cx="8" cy="12" r="0.7" fill="white" />
                  </svg>
                )}
                <span className="problems-row-message">{d.message}</span>
                <span className="problems-row-location">
                  programa.nova [{d.line},{d.column}]
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
