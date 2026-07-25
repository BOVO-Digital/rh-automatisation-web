export function Footer() {
  return (
    <footer className="w-full bg-slate-900/50 border-t border-slate-800 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="font-bold text-white text-lg tracking-tight">
          Assistant<span className="text-blue-500">RH</span>
        </div>
        
        <a href="mailto:contact@entreprise.com" className="text-slate-400 hover:text-blue-400 transition-colors">
          contact@entreprise.com
        </a>
        
        <div className="text-slate-500 text-sm">
          © 2026 — Tous droits réservés
        </div>
      </div>
    </footer>
  );
}
