import { Home, Wallet, ArrowLeftRight, User, Sun, Moon } from 'lucide-react';
import { usePortfolio } from '../hooks/usePortfolio';

interface SidebarProps {
  currentView: string;
  onViewChange: (view: string) => void;
}

type LangType = 'IT' | 'EN' | 'FR';

// Dizionario completo delle traduzioni per la Sidebar
const navTranslations = {
  IT: {
    dashboard: "Dashboard",
    portfolio: "Portfolio",
    transactions: "Transazioni",
    profile: "Profilo",
    lightMode: "Modalità Luce",
    darkMode: "Modalità Scura"
  },
  EN: {
    dashboard: "Dashboard",
    portfolio: "Portfolio",
    transactions: "Transactions",
    profile: "Profile",
    lightMode: "Light Mode",
    darkMode: "Dark Mode"
  },
  FR: {
    dashboard: "Tableau de bord",
    portfolio: "Portefeuille",
    transactions: "Transactions",
    profile: "Profil",
    lightMode: "Mode Lumineux",
    darkMode: "Mode Sombre"
  }
};

export default function Sidebar({ currentView, onViewChange }: SidebarProps) {
  const isDarkMode = usePortfolio((state) => state.isDarkMode);
  const toggleDarkMode = usePortfolio((state) => state.toggleDarkMode);

  // Recuperiamo la lingua live dallo store centralizzato con il cast corretto
  const lang = (usePortfolio((state) => (state as any).language) as LangType) || 'IT';

  return (
    <aside className="hidden md:flex flex-col w-64 h-full bg-white border-r border-slate-200 p-6 dark:bg-slate-900 dark:border-slate-800 transition-colors">
      
      {/* LOGO */}
      <div className="flex items-center gap-3 mb-10">
        <span className="font-black text-xl tracking-tight text-slate-800 dark:text-white">
          Green<span className="text-emerald-500 font-light">Vest</span>
        </span>
      </div>

      {/* NAVIGAZIONE DINAIMCA E TRADOTTA */}
      <nav className="flex flex-col gap-2 flex-1">
        
        {/* BOTTONE DASHBOARD */}
        <button 
          onClick={() => onViewChange('dashboard')}
          className={`flex items-center gap-4 px-4 py-3 rounded-xl font-medium w-full text-left transition-colors cursor-pointer ${
            currentView === 'dashboard' 
              ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400' 
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
          }`}
        >
          <Home className="w-5 h-5" /> {navTranslations[lang].dashboard}
        </button>

        {/* BOTTONE PORTFOLIO */}
        <button 
          onClick={() => onViewChange('portfolio')}
          className={`flex items-center gap-4 px-4 py-3 rounded-xl font-medium w-full text-left transition-colors cursor-pointer ${
            currentView === 'portfolio' 
              ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400' 
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
          }`}
        >
          <Wallet className="w-5 h-5" /> {navTranslations[lang].portfolio}
        </button>

        {/* BOTTONE TRANSAZIONI */}
        <button 
          onClick={() => onViewChange('transactions')}
          className={`flex items-center gap-4 px-4 py-3 rounded-xl font-medium w-full text-left transition-colors cursor-pointer ${
            currentView === 'transactions' 
              ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400' 
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
          }`}
        >
          <ArrowLeftRight className="w-5 h-5" /> {navTranslations[lang].transactions}
        </button>

        {/* BOTTONE PROFILO */}
        <button 
          onClick={() => onViewChange('profile')}
          className={`flex items-center gap-4 px-4 py-3 rounded-xl font-medium w-full text-left transition-colors cursor-pointer ${
            currentView === 'profile' 
              ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400' 
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
          }`}
        >
          <User className="w-5 h-5" /> {navTranslations[lang].profile}
        </button>

      </nav>

      {/* ☀️ / 🌙 BOTTONE DARK MODE TRADOTTO */}
      <div className="border-t border-slate-100 dark:border-slate-800 pt-4 mt-auto">
        <button
          onClick={toggleDarkMode}
          className="flex items-center gap-4 px-4 py-3 rounded-xl font-medium w-full text-left transition-all duration-200 cursor-pointer
            text-slate-600 hover:bg-slate-50 bg-transparent
            dark:text-slate-400 dark:hover:bg-slate-800/50"
        >
          {isDarkMode ? (
            <>
              <Sun className="w-5 h-5 text-amber-500" />
              <span>{navTranslations[lang].lightMode}</span>
            </>
          ) : (
            <>
              <Moon className="w-5 h-5 text-indigo-500" />
              <span>{navTranslations[lang].darkMode}</span>
            </>
          )}
        </button>
      </div>

    </aside>
  );
}