export default function Header({ onCompile }) {
  return (
    <header className="flex items-center justify-between px-5 py-3 bg-slate-800 border-b border-slate-700 select-none">
      <div className="flex items-center gap-3">
        <span className="text-lg font-bold text-cyan-400 tracking-wide">
          Nova3D IDE
        </span>
        <span className="text-sm text-slate-400 bg-slate-700 px-2 py-0.5 rounded">
          programa.nova
        </span>
      </div>
      <button
        onClick={onCompile}
        className="px-5 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-medium rounded-md
                   transition-colors duration-150 cursor-pointer"
      >
        Compilar
      </button>
    </header>
  );
}
