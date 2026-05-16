export default function Footer({ lineCount }) {
  return (
    <footer className="flex items-center justify-between px-4 py-1.5 bg-slate-800 border-t border-slate-700 text-xs text-slate-400 select-none">
      <div className="flex items-center gap-4">
        <span>programa.nova</span>
        <span>Nova3D</span>
        <span>{lineCount} líneas</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-emerald-500" />
        <span>Listo</span>
      </div>
    </footer>
  );
}
