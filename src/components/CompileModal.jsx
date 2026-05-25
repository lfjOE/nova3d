import { useState, useEffect, useRef } from 'react';

const PHASES = [
  'Analizando léxico',
  'Construyendo el árbol sintáctico',
  'Verificando semántica',
  'Generando escena gráfica',
  'Optimizando renderizado',
];

export default function CompileModal({ lineCount, compiled, onCompileDone, onClose, onDownload, diagnostics = [] }) {
  const [phase, setPhase] = useState(0);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef(null);

  const errors = diagnostics.filter(d => d.severity === 'error');
  const warnings = diagnostics.filter(d => d.severity === 'warning');
  const hasErrors = errors.length > 0;

  useEffect(() => {
    const totalTime = 2000;
    const intervals = PHASES.length;
    const perPhase = totalTime / intervals;
    let frame;
    const start = performance.now();

    function tick(now) {
      const elapsed = now - start;
      const pct = Math.min(elapsed / totalTime, 1);
      const idx = Math.min(Math.floor(pct * intervals), intervals - 1);

      setPhase(idx);
      setProgress(pct * 100);

      if (pct < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setProgress(100);
        setPhase(intervals - 1);
        onCompileDone();
      }
    }

    frame = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(frame);
  }, [onCompileDone]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="bg-slate-800 rounded-xl border border-slate-700 shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-700">
          <span className="text-sm font-medium text-slate-200">
            {!compiled ? 'Compilando...' : (hasErrors ? 'Compilación con errores' : 'Compilación finalizada')}
          </span>
          {compiled && (
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
              aria-label="Cerrar"
            >
              ✕
            </button>
          )}
        </div>

        {/* Body */}
        <div className="px-5 py-5">
          {!compiled ? (
            <>
              {/* Spinner */}
              <div className="flex justify-center mb-5">
                <div className="w-10 h-10 border-3 border-slate-600 border-t-cyan-400 rounded-full animate-spin" />
              </div>

              {/* Progress bar */}
              <div className="w-full bg-slate-700 rounded-full h-2 mb-4 overflow-hidden">
                <div
                  className="h-full bg-cyan-500 rounded-full transition-all duration-100 ease-linear"
                  style={{ width: `${progress}%` }}
                />
              </div>

              {/* Phase messages */}
              <div className="space-y-1.5">
                {PHASES.map((label, i) => (
                  <div key={label} className="flex items-center gap-2 text-sm">
                    {i < phase ? (
                      <span className="text-emerald-400 font-bold">✓</span>
                    ) : i === phase ? (
                      <span className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <span className="w-4 h-4 flex items-center justify-center text-slate-600">○</span>
                    )}
                    <span className={i <= phase ? 'text-slate-200' : 'text-slate-500'}>
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : hasErrors ? (
            /* Error state */
            <div className="flex flex-col items-center py-2">
              <div className="w-14 h-14 rounded-full bg-red-500/20 flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <p className="text-lg font-semibold text-slate-100 mb-3">Compilación fallida</p>
              <div className="w-full rounded-lg px-4 py-3 text-sm text-slate-300 space-y-1"
                   style={{ background: '#1e293b' }}>
                <div className="flex justify-between">
                  <span className="text-slate-400">Archivo</span>
                  <span>programa.nova</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Líneas</span>
                  <span>{lineCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Errores</span>
                  <span className="text-red-400">{errors.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Advertencias</span>
                  <span className="text-amber-400">{warnings.length}</span>
                </div>
              </div>

              {/* Error list */}
              <div className="w-full mt-3 max-h-40 overflow-y-auto space-y-1">
                {errors.slice(0, 10).map((e, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-red-300 bg-red-500/10 rounded px-3 py-1.5">
                    <span className="text-red-400 font-mono shrink-0">Ln {e.line}</span>
                    <span>{e.message}</span>
                  </div>
                ))}
                {errors.length > 10 && (
                  <div className="text-xs text-slate-500 text-center py-1">
                    ... y {errors.length - 10} errores más
                  </div>
                )}
              </div>

              <p className="text-xs text-slate-500 mt-3">Corrige los errores en el panel de Problemas</p>
            </div>
          ) : (
            /* Success state */
            <div className="flex flex-col items-center py-2">
              <div className="w-14 h-14 rounded-full bg-emerald-500/20 flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-lg font-semibold text-slate-100 mb-3">Compilación exitosa</p>
              <div className="w-full rounded-lg px-4 py-3 text-sm text-slate-300 space-y-1"
                   style={{ background: '#1e293b' }}>
                <div className="flex justify-between">
                  <span className="text-slate-400">Archivo</span>
                  <span>programa.nova</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Líneas</span>
                  <span>{lineCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Errores</span>
                  <span className="text-emerald-400">0</span>
                </div>
                {warnings.length > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-400">Advertencias</span>
                    <span className="text-amber-400">{warnings.length}</span>
                  </div>
                )}
              </div>
              <button
                onClick={onDownload}
                className="mt-4 w-full py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-medium rounded-md
                           transition-colors cursor-pointer"
              >
                Descargar .nova
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
