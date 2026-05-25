export default function Footer({ lineCount, errorCount = 0, warningCount = 0 }) {
  const hasProblems = errorCount > 0 || warningCount > 0;

  return (
    <footer className="flex items-center justify-between px-4 py-1.5 bg-slate-800 border-t border-slate-700 text-xs text-slate-400 select-none">
      <div className="flex items-center gap-4">
        <span>programa.nova</span>
        <span>Nova3D</span>
        <span>{lineCount} líneas</span>
      </div>
      <div className="flex items-center gap-3">
        {/* Error/Warning counters */}
        {errorCount > 0 && (
          <span className="footer-diagnostic footer-diagnostic-error">
            <svg viewBox="0 0 16 16" fill="currentColor" className="footer-diag-icon">
              <circle cx="8" cy="8" r="6" />
              <path d="M8 4v5" stroke="white" strokeWidth="1.5" strokeLinecap="round" fill="none" />
              <circle cx="8" cy="11.5" r="0.8" fill="white" />
            </svg>
            {errorCount}
          </span>
        )}
        {warningCount > 0 && (
          <span className="footer-diagnostic footer-diagnostic-warning">
            <svg viewBox="0 0 16 16" fill="currentColor" className="footer-diag-icon">
              <path d="M8 1.5L1 14h14L8 1.5z" />
              <path d="M8 6v4" stroke="white" strokeWidth="1.3" strokeLinecap="round" fill="none" />
              <circle cx="8" cy="12" r="0.7" fill="white" />
            </svg>
            {warningCount}
          </span>
        )}

        {/* Status indicator */}
        <span className="flex items-center gap-1.5">
          <span className={`w-2 h-2 rounded-full ${hasProblems ? (errorCount > 0 ? 'bg-red-500' : 'bg-amber-500') : 'bg-emerald-500'}`} />
          <span>{hasProblems ? `${errorCount + warningCount} problema${(errorCount + warningCount) !== 1 ? 's' : ''}` : 'Listo'}</span>
        </span>
      </div>
    </footer>
  );
}
