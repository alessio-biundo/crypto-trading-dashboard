import { useState } from 'react';
import Sidebar from './components/Sidebar';
import BottomNav from './components/BottomNav'; // 1. Importiamo il nuovo componente
import Dashboard from './views/Dashboard';
import Transactions from './views/Transaction';
import Portfolio from './views/Portfolio';
import Profile from './views/Profile';
import { usePortfolio } from './hooks/usePortfolio';
import { useEffect } from 'react';
import { connectWebSocket, disconnectWebSocket } from './services/twelveData';

export default function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  
  useEffect(() => {
    // Avvia la telefonata real-time con Twelve Data
    connectWebSocket();
  
    // Chiude la connessione se l'utente chiude l'app
    return () => {
      disconnectWebSocket();
    };
  }, []);



  // 1. Prendiamo lo stato isDarkMode direttamente da Zustand qui in App.tsx
  const isDarkMode = usePortfolio((state) => state.isDarkMode);

  const renderView = () => {
    switch (currentView) {
      case 'dashboard': return <Dashboard />;
      case 'portfolio': return <Portfolio />;
      case 'transactions': return <Transactions />;
      case 'profile': return <Profile />;
      default: return <Dashboard />;
    }
  };

  return (
    <div 
      className="flex h-screen w-screen overflow-hidden relative bg-slate-50 text-slate-900 transition-all duration-300"
      style={isDarkMode ? { filter: 'invert(0.9) hue-rotate(180deg)', backgroundColor: '#090d16' } : {}}
    >
      {/* SIDEBAR */}
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />

      {/* AREA CONTENUTI CENTRALI */}
      {renderView()}

      {/* BOTTOM NAV */}
      <BottomNav currentView={currentView} onViewChange={setCurrentView} />
    </div>
  );
}