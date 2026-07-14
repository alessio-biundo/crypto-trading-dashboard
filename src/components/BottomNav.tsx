import { Home, Wallet, ArrowLeftRight, User } from 'lucide-react';

interface BottomNavProps {
  currentView: string;
  onViewChange: (view: string) => void;
}

export default function BottomNav({ currentView, onViewChange }: BottomNavProps) {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-slate-200 flex items-center justify-around px-4 pb-safe z-50">
      
      {/* HOME / DASHBOARD */}
      <button 
        onClick={() => onViewChange('dashboard')}
        className={`flex flex-col items-center justify-center gap-1 flex-1 h-full text-xs font-medium transition-colors ${
          currentView === 'dashboard' ? 'text-emerald-600' : 'text-slate-400'
        }`}
      >
        <Home className="w-5 h-5" />
        <span>Home</span>
      </button>

      {/* PORTFOLIO */}
      <button 
        onClick={() => onViewChange('portfolio')}
        className={`flex flex-col items-center justify-center gap-1 flex-1 h-full text-xs font-medium transition-colors ${
          currentView === 'portfolio' ? 'text-emerald-600' : 'text-slate-400'
        }`}
      >
        <Wallet className="w-5 h-5" />
        <span>Portfolio</span>
      </button>

      {/* TRANSAZIONI */}
      <button 
        onClick={() => onViewChange('transactions')}
        className={`flex flex-col items-center justify-center gap-1 flex-1 h-full text-xs font-medium transition-colors ${
          currentView === 'transactions' ? 'text-emerald-600' : 'text-slate-400'
        }`}
      >
        <ArrowLeftRight className="w-5 h-5" />
        <span>Transazioni</span>
      </button>

      {/* PROFILO */}
      <button 
        onClick={() => onViewChange('profile')}
        className={`flex flex-col items-center justify-center gap-1 flex-1 h-full text-xs font-medium transition-colors ${
          currentView === 'profile' ? 'text-emerald-600' : 'text-slate-400'
        }`}
      >
        <User className="w-5 h-5" />
        <span>Profilo</span>
      </button>

    </nav>
  );
}