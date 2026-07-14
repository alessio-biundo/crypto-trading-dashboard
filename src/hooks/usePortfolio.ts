import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { AssetPortfolio } from '../types/market';
type LangType = 'IT' | 'EN' | 'FR';

export interface TransactionRecord {
  id: string;
  symbol: string;
  type: 'BUY' | 'SELL' | 'Income' | 'Expenses';
  amount: number;
  quantity?: number;
  priceAtTransaction?: number;
  date: string;
}

interface PortfolioState {
  // STATO
  balance: number;
  assets: AssetPortfolio[];
  watchlist: string[];
  isDarkMode: boolean;
  prices: { [symbol: string]: number };
  transactions: TransactionRecord[];

  // AZIONI
  toggleDarkMode: () => void;
  addToWatchlist: (symbol: string) => void;
  removeFromWatchlist: (symbol: string) => void;
  executeTransaction: (type: 'Income' | 'Expenses', amount: number) => void;
  buyAsset: (symbol: string, name: string, quantity: number, price: number) => { success: boolean; message: string };
  sellAsset: (symbol: string, quantity: number, price: number) => { success: boolean; message: string };
  updatePrice: (symbol: string, price: number) => void;
  initWebSocket: () => void;
  setBalance: (newBalance: number) => void;

  language: LangType;
  setLanguage: (lang: LangType) => void;
}

let globalSocket: WebSocket | undefined;

export const usePortfolio = create<PortfolioState>()(
  persist(
    (set, get) => ({
      // STATI INIZIALI (Verranno sovrascritti dal LocalStorage se presenti)
      balance: 10000, // Parte con i tuoi 10k fittizi
      isDarkMode: false,
      watchlist: ['BTC', 'ETH', 'SOL'],
      prices: {
        BTC: 62800,
        ETH: 1500,
        SOL: 150,
        XAU: 2350,
      },
      assets: [
        { id: '1', name: 'Bitcoin', symbol: 'BTC', allocation: 0, currentPrice: 62800, trend: [62800] },
        { id: '2', name: 'Ethereum', symbol: 'ETH', allocation: 0, currentPrice: 3450, trend: [3450] },
        { id: '3', name: 'Solana', symbol: 'SOL', allocation: 0, currentPrice: 150, trend: [150] }
      ],
      transactions: [],

      setBalance: (newBalance) => set({ balance: newBalance }),

      updatePrice: (symbol, price) => set((state) => {
        const updatedPrices = { ...state.prices, [symbol]: price };

        // Aggiorna anche il prezzo corrente all'interno del grafico degli asset attivi
        const updatedAssets = state.assets.map(asset => {
          if (asset.symbol === symbol) {
            const currentTrend = asset.trend || [asset.currentPrice];
            // Mantiene gli ultimi 10 punti storici sul grafico senza intasarlo
            const newTrend = [...currentTrend, price].slice(-10);
            return { ...asset, currentPrice: price, trend: newTrend };
          }
          return asset;
        });

        return { prices: updatedPrices, assets: updatedAssets };
      }),

      toggleDarkMode: () => set((state) => {
        const nextMode = !state.isDarkMode;
        if (nextMode) {
          document.documentElement.classList.add('dark');
          document.body.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
          document.body.classList.remove('dark');
        }
        return { isDarkMode: nextMode };
      }),

      addToWatchlist: (symbol) => {
        const currentWatchlist = get().watchlist;
        if (currentWatchlist.includes(symbol)) return;

        const updatedWatchlist = [...currentWatchlist, symbol];
        set({ watchlist: updatedWatchlist });

        if (globalSocket && globalSocket.readyState === WebSocket.OPEN) {
          const formattedSymbol = symbol.includes('/') || symbol === 'GOLD' ? symbol : `${symbol}/USD`;
          globalSocket.send(JSON.stringify({ action: "subscribe", params: { symbols: formattedSymbol } }));
        }
      },

      removeFromWatchlist: (symbol) => set((state) => ({
        watchlist: state.watchlist.filter((s) => s !== symbol)
      })),

      executeTransaction: (type, amount) => set((state) => {
        const newTransaction: TransactionRecord = {
          id: crypto.randomUUID(),
          symbol: 'CASH',
          type,
          amount,
          date: new Date().toLocaleDateString('it-IT')
        };
        return {
          balance: type === 'Income' ? state.balance + amount : state.balance - amount,
          transactions: [newTransaction, ...state.transactions]
        };
      }),

      // 🛒 AZIONE COMPRA: Aggiorna l'asset senza duplicarlo o resettarlo
      buyAsset: (symbol, name, quantity, price) => {
        const totalCost = quantity * price;
        if (get().balance < totalCost) {
          return { success: false, message: 'Saldo contanti insufficiente!' };
        }

        set((state) => {
          const existingAssetIdx = state.assets.findIndex(a => a.symbol === symbol);
          let updatedAssets = [...state.assets];

          if (existingAssetIdx > -1) {
            // L'asset esiste: aggiorniamo il prezzo e accumuliamo l'allocazione simulata
            const existing = updatedAssets[existingAssetIdx];
            updatedAssets[existingAssetIdx] = {
              ...existing,
              currentPrice: price,
              allocation: existing.allocation + Math.round((totalCost / 100)), // Incrementa il peso visivo
              trend: [...(existing.trend || [price]), price].slice(-10)
            };
          } else {
            // Nuovo asset: viene aggiunto stabilmente all'elenco e ai grafici
            updatedAssets.push({
              id: crypto.randomUUID(),
              name,
              symbol,
              allocation: Math.max(1, Math.round(totalCost / 100)),
              currentPrice: price,
              trend: [price, price]
            });
          }

          const newTx: TransactionRecord = {
            id: crypto.randomUUID(),
            symbol,
            type: 'BUY',
            amount: totalCost,
            quantity,
            priceAtTransaction: price,
            date: new Date().toLocaleDateString('it-IT')
          };

          return {
            balance: state.balance - totalCost,
            assets: updatedAssets,
            transactions: [newTx, ...state.transactions]
          };
        });

        return { success: true, message: 'Acquisto eseguito con successo!' };
      },

      // 🛒 AZIONE VENDI: Riduce l'allocazione o la mantiene visibile a 0 sul grafico invece di cancellarla
      sellAsset: (symbol, quantity, price) => {
        const totalReturn = quantity * price;
        const existingAsset = get().assets.find(a => a.symbol === symbol);

        if (!existingAsset) {
          return { success: false, message: 'Non possiedi questo asset nel portafoglio!' };
        }

        set((state) => {
          const updatedAssets = state.assets.map(a => {
            if (a.symbol === symbol) {
              // Invece di eliminarlo con filter, abbassiamo la quota allocata.
              // Così l'asset rimane fisso nella pagina Portfolio e mantiene lo storico del grafico!
              const newAllocation = Math.max(0, a.allocation - Math.round(totalReturn / 100));
              return { ...a, currentPrice: price, allocation: newAllocation };
            }
            return a;
          });

          const newTx: TransactionRecord = {
            id: crypto.randomUUID(),
            symbol,
            type: 'SELL',
            amount: totalReturn,
            quantity,
            priceAtTransaction: price,
            date: new Date().toLocaleDateString('it-IT')
          };

          return {
            balance: state.balance + totalReturn,
            assets: updatedAssets,
            transactions: [newTx, ...state.transactions]
          };
        });

        return { success: true, message: 'Vendita eseguita con successo!' };
      },

      initWebSocket: () => {
        if (globalSocket) return;
        const apiKey = import.meta.env.VITE_TWELVE_DATA_API_KEY;
        globalSocket = new WebSocket(`wss://ws.twelvedata.com/v1/quotes/price?apikey=${apiKey}`);

        globalSocket.onopen = () => {
          console.log("WebSocket GreenVest connesso a Twelve Data");
          const currentWatchlist = get().watchlist;

          if (currentWatchlist.length > 0 && sessionStorage.getItem('twelve_data_api_blocked') !== 'true') {
            const symbolsString = currentWatchlist.map(sym => sym.includes('/') || sym === 'GOLD' ? sym : `${sym}/USD`).join(',');
            fetch(`https://api.twelvedata.com/price?symbol=${symbolsString}&apikey=${apiKey}`)
              .then(res => {
                if (res.status === 429) {
                  sessionStorage.setItem('twelve_data_api_blocked', 'true');
                  throw new Error("429");
                }
                return res.json();
              })
              .then(data => {
                const pricesData = data.price ? { [data.symbol]: data } : data;
                set((state) => {
                  const updatedPrices = { ...state.prices };
                  Object.keys(pricesData).forEach((key) => {
                    if (pricesData[key].price) {
                      const p = parseFloat(pricesData[key].price);
                      updatedPrices[key] = p;
                      updatedPrices[key.replace('/USD', '').trim()] = p;
                    }
                  });
                  return { prices: updatedPrices };
                });
              })
              .catch(() => console.warn("Intercettato blocco API 429. Fallback attivo."));
          }

          const symbolsToSubscribe = currentWatchlist.map(sym => sym.includes('/') || sym === 'GOLD' ? sym : `${sym}/USD`).join(',');
          globalSocket?.send(JSON.stringify({ action: "subscribe", params: { symbols: symbolsToSubscribe } }));
        };

        globalSocket.onmessage = (event) => {
          const data = JSON.parse(event.data);
          if (data.event === "price" && data.price) {
            const livePrice = parseFloat(data.price);
            const apiSymbol = data.symbol; // Es: "ETH/USD" o "BTC/USD"

            // Puliamo il simbolo eliminando spazi e il suffisso /USD
            const cleanSymbol = apiSymbol.replace('/USD', '').replace(' ', '').trim();
            const spaceSymbol = `${cleanSymbol} / USD`;

            // 1) Aggiorna l'oggetto 'prices' globale dello store in tutte le sue varianti
            set((state) => {
              const updatedPrices = {
                ...state.prices,
                [apiSymbol]: livePrice,
                [cleanSymbol]: livePrice,
                [spaceSymbol]: livePrice,
              };

              // 2) FORZA l'aggiornamento del prezzo corrente anche dentro l'array degli asset del Portfolio!
              // Questo è il pezzo mancante che fa muovere la grafica di ETH in tempo reale come BTC
              const updatedAssets = state.assets.map(asset => {
                if (asset.symbol === cleanSymbol || asset.symbol === apiSymbol) {
                  const currentTrend = asset.trend || [asset.currentPrice];
                  const newTrend = [...currentTrend, livePrice].slice(-10);
                  return { ...asset, currentPrice: livePrice, trend: newTrend };
                }
                return asset;
              });

              return { prices: updatedPrices, assets: updatedAssets };
            });
          }
        };

        globalSocket.onclose = () => {
          globalSocket = undefined;
          setTimeout(() => get().initWebSocket(), 5000);
        };
      },
      language: (localStorage.getItem('greenvest_lang') as LangType) || 'IT',

      setLanguage: (lang: LangType) => {
        localStorage.setItem('greenvest_lang', lang);
        set({ language: lang });
      },

    }),
    {
      name: 'greenvest-portfolio-storage', // Nome della chiave salvata in LocalStorage
      storage: createJSONStorage(() => localStorage),
      // Salviamo solo lo stato del conto, watchlist, asset e storico transazioni. 
      // Il WebSocket viene escluso per evitare conflitti al riavvio.
      partialize: (state) => ({
        balance: state.balance,
        assets: state.assets,
        watchlist: state.watchlist,
        isDarkMode: state.isDarkMode,
        transactions: state.transactions,
      }),
    }
  )

);