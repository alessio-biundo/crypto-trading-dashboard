import { usePortfolio } from '../hooks/usePortfolio';
import { ArrowUpRight, ArrowDownLeft } from 'lucide-react';

type LangType = 'IT' | 'EN' | 'FR';

// Dizionario completo delle traduzioni per la pagina Transazioni
const t = {
  IT: {
    title: "Storico Transazioni",
    subtitle: "Tutti i movimenti di compravendita e liquidità effettuati",
    thData: "Data",
    thAsset: "Dettaglio / Asset",
    thTipo: "Tipo",
    thImporto: "Importo",
    thStato: "Stato",
    empty: "Nessun movimento registrato. Esegui un'operazione d'acquisto o vendita dalla Dashboard!",
    cashMovement: "Movimento di Cassa",
    qty: "Q.tà",
    completed: "Completato"
  },
  EN: {
    title: "Transaction History",
    subtitle: "All executed buying, selling, and cash movements",
    thData: "Date",
    thAsset: "Details / Asset",
    thTipo: "Type",
    thImporto: "Amount",
    thStato: "Status",
    empty: "No registered movements. Execute a buy or sell transaction from the Dashboard!",
    cashMovement: "Cash Movement",
    qty: "Qty",
    completed: "Completed"
  },
  FR: {
    title: "Historique des Transactions",
    subtitle: "Tous les mouvements d'achat, de vente et de trésorerie effectués",
    thData: "Date",
    thAsset: "Détails / Actif",
    thTipo: "Type",
    thImporto: "Montant",
    thStato: "Statut",
    empty: "Aucun mouvement enregistré. Effectuez une transaction d'achat ou de vente depuis le Dashboard!",
    cashMovement: "Mouvement de Caisse",
    qty: "Qté",
    completed: "Complété"
  }
};

export default function Transactions() {
  // Preleva lo storico centralizzato, il tema scuro e la lingua dallo store di Zustand
  const transactions = usePortfolio((state) => state.transactions);
  const isDarkMode = usePortfolio((state) => state.isDarkMode);
  
  // Cast esplicito per evitare errori di indice TypeScript
  const lang = (usePortfolio((state) => (state as any).language) as LangType) || 'IT';

  return (
    <main className={`flex-1 h-full flex flex-col overflow-y-auto pb-16 md:pb-0 transition-colors duration-200 ${isDarkMode ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      
      {/* NAVBAR IN ALTO TRADOTTA */}
      <header className="h-20 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-8 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-white m-0">{t[lang].title}</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">{t[lang].subtitle}</p>
        </div>
      </header>

      {/* CONTENUTO TABELLA */}
      <div className="p-8 max-w-7xl w-full mx-auto flex flex-col gap-6">
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-900/50 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-700">
                <th className="p-4 pl-6">{t[lang].thData}</th>
                <th className="p-4">{t[lang].thAsset}</th>
                <th className="p-4">{t[lang].thTipo}</th>
                <th className="p-4">{t[lang].thImporto}</th>
                <th className="p-4 pr-6">{t[lang].thStato}</th>
              </tr>
            </thead>
            <tbody className="text-xs font-medium">
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-400 dark:text-slate-500">
                    {t[lang].empty}
                  </td>
                </tr>
              ) : (
                transactions.map((tx) => {
                  // Controlla se è un afflusso o un deflusso di denaro
                  const isIncoming = tx.type === 'Income' || tx.type === 'SELL';
                  
                  return (
                    <tr key={tx.id} className="border-b border-slate-100 dark:border-slate-700/50 hover:bg-slate-50/50 dark:hover:bg-slate-700/30 transition-colors">
                      {/* DATA */}
                      <td className="p-4 pl-6 text-slate-500 dark:text-slate-400 font-mono">
                        {tx.date}
                      </td>
                      
                      {/* DETTAGLIO / ASSET TRADOTTO */}
                      <td className="p-4">
                        <div className="font-bold text-slate-800 dark:text-white">
                          {tx.symbol === 'CASH' ? t[lang].cashMovement : tx.symbol}
                        </div>
                        {tx.quantity && tx.priceAtTransaction && (
                          <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                            {t[lang].qty}: {tx.quantity.toFixed(4)} @ ${tx.priceAtTransaction.toLocaleString('en-US')}
                          </div>
                        )}
                      </td>
                      
                      {/* TIPO */}
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                          isIncoming 
                            ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400' 
                            : 'bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400'
                        }`}>
                          {isIncoming ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownLeft className="w-3.5 h-3.5" />}
                          {tx.type}
                        </span>
                      </td>
                      
                      {/* IMPORTO */}
                      <td className={`p-4 text-sm font-bold font-mono ${isIncoming ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                        {isIncoming ? '+' : '-'}${tx.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      
                      {/* STATO TRADOTTO */}
                      <td className="p-4 pr-6">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
                          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                          {t[lang].completed}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}