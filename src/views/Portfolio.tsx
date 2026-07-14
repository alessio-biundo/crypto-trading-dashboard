import { usePortfolio } from '../hooks/usePortfolio';
import { ResponsiveContainer, LineChart, Line } from 'recharts';
import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react';

type LangType = 'IT' | 'EN' | 'FR';

// Dizionario per le traduzioni del Portfolio
const t = {
  IT: {
    title: "Il tuo Portfolio",
    subtitle: "Bilancio complessivo e performance degli asset in tempo reale",
    total: "Valore Totale Portfolio (Liquidità + Asset)",
    cash: "Disponibilità Contanti",
    live: "Live",
    activeTitle: "I tuoi Asset Attivi",
    empty: "Il tuo portafoglio è vuoto. Esegui un ordine d'acquisto nella Dashboard per iniziare!",
    allocated: "Allocato",
    spotPrice: "Prezzo di Mercato Spot (WS Live)"
  },
  EN: {
    title: "Your Portfolio",
    subtitle: "Overall balance and asset performance in real time",
    total: "Total Portfolio Value (Cash + Assets)",
    cash: "Cash Availability",
    live: "Live",
    activeTitle: "Your Active Assets",
    empty: "Your portfolio is empty. Place a buy order on the Dashboard to get started!",
    allocated: "Allocated",
    spotPrice: "Spot Market Price (WS Live)"
  },
  FR: {
    title: "Votre Portefeuille",
    subtitle: "Solde global et performance des actifs en temps réel",
    total: "Valeur Totale du Portefeuille (Liquidités + Actifs)",
    cash: "Disponibilité Trésorerie",
    live: "Live",
    activeTitle: "Vos Actifs Actifs",
    empty: "Votre portefeuille è vide. Passez un ordre d'achat dans le Dashboard pour commencer!",
    allocated: "Alloué",
    spotPrice: "Prix du Marché Spot (WS Live)"
  }
};

export default function Portfolio() {
  // Tipizzazione esplicita per evitare l'errore di indice TypeScript
  const lang = (usePortfolio((state) => (state as any).language) as LangType) || 'IT';
  
  const balance = usePortfolio((state) => state.balance);
  const assets = usePortfolio((state) => state.assets);
  const prices = usePortfolio((state) => state.prices);
  const isDarkMode = usePortfolio((state) => state.isDarkMode);

  // Calcolo del valore reale degli asset
  const totalAssetsValue = assets.reduce((sum, asset) => {
    const livePrice = prices[asset.symbol] || prices[`${asset.symbol}/USD`] || asset.currentPrice;
    const assetWeightValue = (asset.allocation / 100) * 49570.42; 
    const firstPrice = asset.trend && asset.trend.length > 0 ? asset.trend[0] : livePrice;
    const priceMultiplier = firstPrice !== 0 ? livePrice / firstPrice : 1;
    return sum + (assetWeightValue * priceMultiplier); 
  }, 0);

  // SOMMA REALE: Risolve l'asset fittizio non letto
  const totalPortfolioValue = balance + totalAssetsValue;

  return (
    <main className={`flex-1 h-full flex flex-col overflow-y-auto pb-16 md:pb-0 transition-colors duration-200 ${isDarkMode ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      
      {/* NAVBAR IN ALTO TRADOTTA */}
      <header className="h-20 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-8 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-white m-0">{t[lang].title}</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">{t[lang].subtitle}</p>
        </div>
      </header>

      {/* CONTENUTO */}
      <div className="p-8 max-w-7xl w-full mx-auto flex flex-col gap-8">
        
        {/* CARD BILANCIO TOTALE DINAMICO */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 text-white shadow-md flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider m-0">{t[lang].total}</p>
            <h2 className="text-3xl font-black mt-1 m-0 font-mono">
              $ {totalPortfolioValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h2>
            <div className="flex items-center gap-4 mt-2">
              <span className="text-xs text-slate-400">
                {t[lang].cash}: <strong className="text-white font-mono">${balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</strong>
              </span>
              <div className="flex items-center gap-1 text-emerald-400 text-xs font-bold">
                <TrendingUp className="w-4 h-4" />
                <span>{t[lang].live}</span>
              </div>
            </div>
          </div>
          <div className="p-4 bg-white/10 rounded-xl backdrop-blur-sm">
            <DollarSign className="w-8 h-8 text-emerald-400" />
          </div>
        </div>

        {/* GRIGLIA DEGLI ASSET AGGIORNATI */}
        <div>
          <h3 className="font-bold text-slate-700 dark:text-slate-300 mb-4 text-sm uppercase tracking-wide">{t[lang].activeTitle}</h3>
          
          {assets.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-8 text-center">
              <p className="text-sm text-slate-400 m-0">{t[lang].empty}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              
              {assets.map((asset) => {
                const livePrice = prices[asset.symbol] || prices[`${asset.symbol}/USD`] || asset.currentPrice;
                const firstPrice = asset.trend && asset.trend.length > 0 ? asset.trend[0] : livePrice;
                const percentChange = firstPrice !== 0 ? ((livePrice - firstPrice) / firstPrice) * 100 : 0;
                const isPositive = percentChange >= 0;

                const visualTrend = asset.trend && asset.trend.length > 0 ? [...asset.trend] : [livePrice];
                if (visualTrend.length > 1) {
                  visualTrend[visualTrend.length - 1] = livePrice;
                }
                const chartData = visualTrend.map((valore) => ({ v: valore }));

                return (
                  <div key={asset.id} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col gap-4">
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-white m-0">{asset.name}</h4>
                        <span className="text-xs text-slate-400 dark:text-slate-400 font-semibold">{asset.symbol} • {t[lang].allocated}</span>
                      </div>
                      <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-lg ${
                        isPositive ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400' : 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400'
                      }`}>
                        {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        {isPositive ? '+' : ''}{percentChange.toFixed(2)}%
                      </span>
                    </div>

                    <div>
                      <p className="text-2xl font-black text-slate-800 dark:text-white m-0 font-mono">
                        $ {livePrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                      </p>
                      <p className="text-xs text-slate-400 dark:text-slate-500 m-0">{t[lang].spotPrice}</p>
                    </div>

                    <div className="h-12 w-full mt-2">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData}>
                          <Line 
                            type="monotone" 
                            dataKey="v" 
                            stroke={isPositive ? '#10b981' : '#ef5350'} 
                            strokeWidth={2} 
                            dot={false} 
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>

                  </div>
                );
              })}

            </div>
          )}
        </div>

      </div>
    </main>
  );
}