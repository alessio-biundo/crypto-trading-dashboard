import { useState, useEffect, useRef } from 'react';
import { createChart, CandlestickSeries } from 'lightweight-charts';
import { Bell, Pencil, TrendingUp, Maximize2, Trash2, Sun, Moon, X, Edit2, Globe } from 'lucide-react';
import { usePortfolio } from '../hooks/usePortfolio';

type Timeframe = '1h' | '4h' | 'D';
type OrderType = 'Mercato' | 'Limite' | 'Stop' | 'Market' | 'Limit' | 'Marché';
type LangType = 'IT' | 'EN' | 'FR';

let isFetchingHistoricalData = false;
const dataCache: Record<string, any[]> = {};

// Struttura dati per salvare i disegni dell'utente
interface SavedDrawing {
  id: string;
  type: 'pencil' | 'trend';
  price: number;
}

const translations = {
  IT: {
    welcome: "Bentornato nel tuo terminale",
    loading: "Caricamento...",
    searchPlaceholder: "Cerca asset globali...",
    add: "+ Aggiungi",
    delete: "Elimina",
    watchlistTitle: "Watchlist",
    orderTitle: "Ordine",
    quantity: "Quantità",
    available: "Disp",
    orderValue: "Valore ordine",
    mode: "Modalità",
    spotMode: "1:1 Spot (No Leva)",
    submitBuy: "Invia Ordine d'Acquisto",
    submitSell: "Invia Ordine di Vendita",
    buyBtn: "COMPRA",
    sellBtn: "VENDI",
    toolPencil: "Strumento Supporto (Clicca sul grafico per posizionare)",
    toolTrend: "Linea di Resistenza (Clicca sul grafico per posizionare)",
    toolFit: "Adatta Grafico",
    toolClear: "Cancella Tutti i Disegni",
    alertQty: "Inserisci una quantità valida!",
    alertBalance: "Inserisci una cifra numerica valida!",
    promptBalance: "Inserisci l'importo del tuo capitale fittizio ($):",
    promptMove: "Inserisci il nuovo prezzo per questa linea:",
    support: "Supporto",
    trendLine: "Linea di Trend",
    orderTypes: ['Mercato', 'Limite', 'Stop']
  },
  EN: {
    welcome: "Welcome back to your terminal",
    loading: "Loading...",
    searchPlaceholder: "Search global assets...",
    add: "+ Add",
    delete: "Delete",
    watchlistTitle: "Watchlist",
    orderTitle: "Order",
    quantity: "Quantity",
    available: "Avail",
    orderValue: "Order Value",
    mode: "Mode",
    spotMode: "1:1 Spot (Sans Effet de Levier)",
    submitBuy: "Submit Buy Order",
    submitSell: "Submit Sell Order",
    buyBtn: "BUY",
    sellBtn: "SELL",
    toolPencil: "Support Tool (Click on chart to place)",
    toolTrend: "Resistance Line (Click on chart to place)",
    toolFit: "Fit Chart Content",
    toolClear: "Clear All Drawings",
    alertQty: "Please enter a valid quantity!",
    alertBalance: "Please enter a valid numeric amount!",
    promptBalance: "Enter your mock balance amount ($):",
    promptMove: "Enter the new price for this line:",
    support: "Support",
    trendLine: "Trend Line",
    orderTypes: ['Market', 'Limit', 'Stop']
  },
  FR: {
    welcome: "Bon retour sur votre terminal",
    loading: "Chargement...",
    searchPlaceholder: "Rechercher des actifs...",
    add: "+ Ajouter",
    delete: "Supprimer",
    watchlistTitle: "Liste de surveillance",
    orderTitle: "Ordre",
    quantity: "Quantité",
    available: "Dispo",
    orderValue: "Valeur de l'ordre",
    mode: "Mode",
    spotMode: "1:1 Spot (No Leverage)",
    submitBuy: "Passer l'ordre d'achat",
    submitSell: "Passer l'ordre de vente",
    buyBtn: "ACHETER",
    sellBtn: "VENDRE",
    toolPencil: "Outil de Support (Cliquer sur le graphique)",
    toolTrend: "Ligne de Résistance (Cliquer sur le graphique)",
    toolFit: "Ajuster le graphique",
    toolClear: "Effacer tous les dessins",
    alertQty: "Veuillez entrer une quantité valide!",
    alertBalance: "Veuillez entrer un montant numérique valide!",
    promptBalance: "Entrez le montant de votre capital fictif ($):",
    promptMove: "Entrez le nouveau prix pour cette ligne:",
    support: "Support",
    trendLine: "Ligne de Tendance",
    orderTypes: ['Marché', 'Limite', 'Stop']
  }
};

export default function Dashboard() {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const seriesRef = useRef<any>(null);
  const chartRef = useRef<any>(null);

  const priceLinesRef = useRef<any[]>([]);
  
  // Mappa per tenere in memoria le istanze reali delle priceLine create da lightweight-charts
  const activePriceLinesMap = useRef<Record<string, any>>({});

  const [activeSymbol, setActiveSymbol] = useState<string>('BTC');
  const [activeTimeframe, setActiveTimeframe] = useState<Timeframe>('D');
  
  const lang = (usePortfolio((state) => (state as any).language) as LangType) || 'IT';
  const setLang = usePortfolio((state) => (state as any).setLanguage);

  const [isOrderPanelOpen, setIsOrderPanelOpen] = useState(false);
  const [tradeType, setTradeType] = useState<'BUY' | 'SELL'>('BUY');
  const [orderType, setOrderType] = useState<string>('Mercato');
  const [quantity, setQuantity] = useState<string>('');
  const [takeProfit, setTakeProfit] = useState(false);
  const [stopLoss, setStopLoss] = useState(false);
  const [activeTool, setActiveTool] = useState<string | null>(null);

  // Stato React per tracciare i dati strutturati dei disegni correnti (id, tipo, prezzo)
  const [drawings, setDrawings] = useState<SavedDrawing[]>([]);

  const watchlist = usePortfolio((state) => state.watchlist);
  const isDarkMode = usePortfolio((state) => state.isDarkMode);
  const toggleDarkMode = usePortfolio((state) => state.toggleDarkMode);
  const balance = usePortfolio((state) => state.balance);
  const setBalance = (usePortfolio as any).getState().setBalance; 

  useEffect(() => {
    setOrderType(translations[lang].orderTypes[0]);
  }, [lang]);

  const currentPrice = usePortfolio((state) =>
    state.prices[activeSymbol] ||
    state.prices[activeSymbol.replace('/USD', '').trim()] ||
    state.prices[`${activeSymbol.replace('/USD', '').trim()} / USD`]
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // 1) Carica i disegni salvati dal localStorage quando cambia l'asset attivo
  useEffect(() => {
    if (seriesRef.current) {
      priceLinesRef.current.forEach(line => seriesRef.current.removePriceLine(line));
      priceLinesRef.current = [];
      
      // Pulisce tutti i vecchi disegni grafici visivi prima di caricare i nuovi
      Object.values(activePriceLinesMap.current).forEach(line => seriesRef.current.removePriceLine(line));
      activePriceLinesMap.current = {};
    }

    const saved = localStorage.getItem(`greenvest_drawings_${activeSymbol}`);
    if (saved) {
      setDrawings(JSON.parse(saved));
    } else {
      setDrawings([]);
    }
  }, [activeSymbol]);

  // Salva i disegni su localStorage ogni volta che la lista React cambia
  useEffect(() => {
    localStorage.setItem(`greenvest_drawings_${activeSymbol}`, JSON.stringify(drawings));
  }, [drawings, activeSymbol]);

  useEffect(() => {
    localStorage.setItem('greenvest_watchlist', JSON.stringify(watchlist));
  }, [watchlist]);

  useEffect(() => {
    const store = usePortfolio.getState();
    watchlist.forEach((sym) => {
      const clean = sym.replace('/USD', '').trim();
      if (!store.prices[sym] && !store.prices[clean]) {
        let defaultPrice = 1.25;
        if (sym.includes('BTC')) defaultPrice = 62800;
        else if (sym.includes('ETH')) defaultPrice = 1500;
        else if (sym.includes('XAU')) defaultPrice = 2350;
        else if (sym.includes('EUR')) defaultPrice = 1.142;
        else if (sym.includes('GBP')) defaultPrice = 1.275;
        else if (sym.includes('ADA')) defaultPrice = 0.38;
        else if (sym.includes('BRL')) defaultPrice = 5.25;

        store.updatePrice(sym, defaultPrice);
        store.updatePrice(clean, defaultPrice);
      }
    });
  }, []);

  useEffect(() => {
    usePortfolio.getState().initWebSocket();
  }, []);

  const getAssetName = (sym: string) => {
    const defaults: Record<string, string> = {
      BTC: 'Bitcoin', ETH: 'Ethereum', SOL: 'Solana', ADA: 'Cardano',
      XAU: 'Oro Spot', 'XAU/USD': 'Oro Spot',
      'GBP/USD': 'Sterlina / Dollaro', 'EUR/USD': 'Euro / Dollaro', 'USDT/BRL': 'Tether / Real'
    };
    return defaults[sym] || sym;
  };

  useEffect(() => {
    const searchAssets = async () => {
      if (searchQuery.trim().length < 2) {
        setSearchResults([]);
        return;
      }
      try {
        const apiKey = import.meta.env.VITE_TWELVE_DATA_API_KEY;
        const response = await fetch(`https://api.twelvedata.com/symbol_search?symbol=${searchQuery}&apikey=${apiKey}`);
        const data = await response.json();
        if (data.data && data.data.length > 0) setSearchResults(data.data.slice(0, 8));
        else setSearchResults([]);
      } catch (error) {
        console.error(error);
      }
    };
    const delayDebounceFn = setTimeout(() => { searchAssets(); }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const handleAddAsset = (symbol: string) => {
    usePortfolio.getState().addToWatchlist(symbol);
    setActiveSymbol(symbol);
    setSearchQuery('');
    setIsDropdownOpen(false);
  };

  const handleRemoveAsset = (e: React.MouseEvent, symbol: string) => {
    e.stopPropagation();
    if (activeSymbol === symbol) {
      const nextAsset = watchlist.find((s) => s !== symbol);
      if (nextAsset) setActiveSymbol(nextAsset);
    }
    usePortfolio.getState().removeFromWatchlist(symbol);
  };

  // Funzione centralizzata per generare l'oggetto PriceLine su lightweight-charts
  const renderPriceLineOnChart = (candlestickSeries: any, item: SavedDrawing) => {
    if (!candlestickSeries) return null;
    return candlestickSeries.createPriceLine({
      price: item.price,
      color: item.type === 'pencil' ? '#a855f7' : '#10b981',
      lineWidth: 2,
      lineStyle: item.type === 'pencil' ? 2 : 0,
      axisLabelVisible: true,
      title: item.type === 'pencil' ? translations[lang].support : translations[lang].trendLine,
    });
  };

  // Funzione per eliminare una SINGOLA linea
  const deleteSingleDrawing = (id: string) => {
    if (seriesRef.current && activePriceLinesMap.current[id]) {
      seriesRef.current.removePriceLine(activePriceLinesMap.current[id]);
      delete activePriceLinesMap.current[id];
    }
    setDrawings(prev => prev.filter(d => d.id !== id));
  };

  // Funzione per cancellare TUTTI i disegni
  const clearAllDrawings = () => {
    if (seriesRef.current) {
      Object.values(activePriceLinesMap.current).forEach(line => seriesRef.current.removePriceLine(line));
      activePriceLinesMap.current = {};
    }
    setDrawings([]);
  };

  // Funzione per SPOSTARE una singola linea modificandone il valore numerico
  const moveSingleDrawing = (id: string, currentVal: number) => {
    const promptValue = prompt(translations[lang].promptMove, currentVal.toString());
    if (promptValue === null) return;
    const newPrice = parseFloat(promptValue);
    if (isNaN(newPrice) || newPrice <= 0) return;

    // Aggiorna sul grafico reale
    if (seriesRef.current && activePriceLinesMap.current[id]) {
      seriesRef.current.removePriceLine(activePriceLinesMap.current[id]);
      
      const found = drawings.find(d => d.id === id);
      if (found) {
        const updatedLine = renderPriceLineOnChart(seriesRef.current, { ...found, price: newPrice });
        activePriceLinesMap.current[id] = updatedLine;
      }
    }

    // Aggiorna lo stato React
    setDrawings(prev => prev.map(d => d.id === id ? { ...d, price: newPrice } : d));
  };

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chart = createChart(chartContainerRef.current, {
      width: chartContainerRef.current.clientWidth || 600,
      height: chartContainerRef.current.clientHeight || 450,
      layout: {
        background: { color: 'transparent' },
        textColor: isDarkMode ? '#94a3b8' : '#64748b',
        attributionLogo: false,
      },
      grid: { vertLines: { visible: false }, horzLines: { visible: false } },
      timeScale: { borderVisible: false, timeVisible: true, secondsVisible: false, barSpacing: 12 },
      rightPriceScale: { borderVisible: false }
    });
    chartRef.current = chart;

    const candlestickSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#10b981', downColor: '#ef5350', borderVisible: false, wickUpColor: '#10b981', wickDownColor: '#ef5350',
    });
    seriesRef.current = candlestickSeries;

    // Sincronizza e renderizza a schermo i disegni caricati dal localStorage all'inizializzazione del grafico
    const saved = localStorage.getItem(`greenvest_drawings_${activeSymbol}`);
    if (saved) {
      const parsed: SavedDrawing[] = JSON.parse(saved);
      parsed.forEach(item => {
        const lineInstance = renderPriceLineOnChart(candlestickSeries, item);
        if (lineInstance) activePriceLinesMap.current[item.id] = lineInstance;
      });
    }

    const containerDiv = chartContainerRef.current;
    
    const handleHtmlContainerClick = (e: MouseEvent) => {
      const tool = (window as any).currentActiveTool;
      if (!tool || (tool !== 'pencil' && tool !== 'trend') || !candlestickSeries || !chart) return;

      const rect = containerDiv?.getBoundingClientRect();
      if (!rect) return;
      const y = e.clientY - rect.top;

      const price = candlestickSeries.coordinateToPrice(y);
      if (price === null || isNaN(price)) return;

      const newId = `draw_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
      const newDrawingItem: SavedDrawing = { id: newId, type: tool as any, price };

      const chartLineInstance = renderPriceLineOnChart(candlestickSeries, newDrawingItem);
      if (chartLineInstance) {
        activePriceLinesMap.current[newId] = chartLineInstance;
      }

      setDrawings(prev => [...prev, newDrawingItem]);
      setActiveTool(null);
    };

    if (containerDiv) {
      containerDiv.addEventListener('click', handleHtmlContainerClick);
    }

    const fetchHistoricalData = async () => {
      if (!activeSymbol || !candlestickSeries) return;
      if (isFetchingHistoricalData) return;

      const cacheKey = `${activeSymbol}-${activeTimeframe}`;
      const store = usePortfolio.getState();
      const cleanSym = activeSymbol.replace('/USD', '').trim();

      const generateMockData = () => {
        const currentPrices = store.prices;
        const targetPrice = currentPrices[activeSymbol] || currentPrices[cleanSym] || 1.25;

        let runningPrice = targetPrice;
        const length = 80;
        const mockFallback = [];

        for (let index = 0; index < length; index++) {
          const timeOffset = index * 86400;
          const changePercent = (Math.random() - 0.47) * 0.008;
          const close = runningPrice;
          const open = runningPrice / (1 + changePercent);
          runningPrice = open;

          const high = Math.max(open, close) * (1 + Math.random() * 0.003);
          const low = Math.min(open, close) * (1 - Math.random() * 0.003);

          mockFallback.push({ time: (Math.floor(Date.now() / 1000) - timeOffset) as any, open, high, low, close });
        }

        const formattedMock = mockFallback.reverse();
        dataCache[cacheKey] = formattedMock;
        candlestickSeries.setData(formattedMock);
        chart.timeScale().fitContent();
      };

      if (sessionStorage.getItem('twelve_data_api_blocked') === 'true') {
        generateMockData();
        return;
      }

      if (dataCache[cacheKey]) {
        candlestickSeries.setData(dataCache[cacheKey]);
        chart.timeScale().fitContent();
        return;
      }

      try {
        isFetchingHistoricalData = true;
        const apiKey = import.meta.env.VITE_TWELVE_DATA_API_KEY;
        const intervalMap: Record<Timeframe, string> = { '1h': '1h', '4h': '4h', 'D': '1day' };
        const symbolParam = activeSymbol.includes('/') || activeSymbol === 'GOLD' ? activeSymbol : `${activeSymbol}/USD`;

        const response = await fetch(`https://api.twelvedata.com/time_series?symbol=${symbolParam}&interval=${intervalMap[activeTimeframe]}&outputsize=150&apikey=${apiKey}`);
        if (response.status === 429) {
          sessionStorage.setItem('twelve_data_api_blocked', 'true');
          throw new Error("429");
        }

        const data = await response.json();
        if (data.status === 'error') throw new Error("API Error");

        if (data.values && data.values.length > 0) {
          const formattedData = data.values.map((d: any) => {
            const dateStr = d.datetime.includes(' ') ? d.datetime.replace(' ', 'T') : d.datetime;
            const parsedDate = Date.parse(dateStr);
            return {
              time: (isNaN(parsedDate) ? Math.floor(Date.now() / 1000) : Math.floor(parsedDate / 1000)) as any,
              open: parseFloat(d.open), high: parseFloat(d.high), low: parseFloat(d.low), close: parseFloat(d.close),
            };
          }).reverse();

          dataCache[cacheKey] = formattedData;
          candlestickSeries.setData(formattedData);
          chart.timeScale().fitContent();
        }
      } catch (error: any) {
        generateMockData();
      } finally {
        isFetchingHistoricalData = false;
      }
    };
    fetchHistoricalData();

    const resizeObserver = new ResizeObserver((entries) => {
      if (!entries || entries.length === 0) return;
      const { width, height } = entries[0].contentRect;
      chart.applyOptions({ 
        width: width, 
        height: height > 50 ? height : 480 
      });
    });
    
    resizeObserver.observe(chartContainerRef.current);

    return () => {
      resizeObserver.disconnect();
      if (containerDiv) {
        containerDiv.removeEventListener('click', handleHtmlContainerClick);
      }
      chart.remove();
      seriesRef.current = null; 
      chartRef.current = null; 
      isFetchingHistoricalData = false;
    };
  }, [isDarkMode, activeSymbol, activeTimeframe, lang]);

  useEffect(() => {
    (window as any).currentActiveTool = activeTool;
  }, [activeTool]);

  // LIVE UPDATE
  useEffect(() => {
    if (!seriesRef.current || currentPrice == null) return;
    const cacheKey = `${activeSymbol}-${activeTimeframe}`;
    const historicalData = dataCache[cacheKey];
    if (!historicalData || historicalData.length === 0) return;

    try {
      const lastIndex = historicalData.length - 1;
      const lastCandle = historicalData[lastIndex];
      const lastClose = lastCandle.close || lastCandle.open || currentPrice;
      const priceDifference = Math.abs(lastClose - currentPrice) / lastClose;

      let workingData = historicalData;
      if (priceDifference > 0.02) {
        const ratio = currentPrice / lastClose;
        workingData = historicalData.map((candle) => ({
          ...candle, open: candle.open * ratio, high: candle.high * ratio, low: candle.low * ratio, close: candle.close * ratio,
        }));
        dataCache[cacheKey] = workingData;
        seriesRef.current.setData(workingData);
      }

      const now = new Date();
      if (activeTimeframe === '1h') now.setMinutes(0, 0, 0);
      else if (activeTimeframe === '4h') { const hours = now.getHours(); now.setHours(hours - (hours % 4), 0, 0, 0); }
      else now.setHours(0, 0, 0, 0);

      let currentTimestamp = Math.floor(now.getTime() / 1000);
      const latestData = dataCache[cacheKey];
      const latestCandle = latestData[latestData.length - 1];

      if (currentTimestamp < latestCandle.time) currentTimestamp = latestCandle.time;

      const updatedCandle = {
        time: currentTimestamp as any,
        open: latestCandle.time === currentTimestamp ? latestCandle.open : latestCandle.close,
        high: Math.max(latestCandle.high, currentPrice),
        low: Math.min(latestCandle.low, currentPrice),
        close: currentPrice,
      };

      seriesRef.current.update(updatedCandle);
      if (latestCandle.time === currentTimestamp) latestData[latestData.length - 1] = updatedCandle;
      else latestData.push(updatedCandle);
      dataCache[cacheKey] = latestData;
    } catch (e) { console.error(e); }
  }, [currentPrice, activeSymbol, activeTimeframe]);

  const handleExecuteTrade = () => {
    const qty = parseFloat(quantity);
    if (!qty || qty <= 0) return alert(translations[lang].alertQty);

    let res;
    if (tradeType === 'BUY') {
      res = usePortfolio.getState().buyAsset(activeSymbol, getAssetName(activeSymbol), qty, currentPrice);
    } else {
      res = usePortfolio.getState().sellAsset(activeSymbol, qty, currentPrice);
    }

    alert(res.message);

    if (res.success) {
      if (seriesRef.current) {
        const orderLine = seriesRef.current.createPriceLine({
          price: currentPrice,
          color: tradeType === 'BUY' ? '#3b82f6' : '#ef4444',
          lineWidth: 2,
          lineStyle: 1, 
          axisLabelVisible: true,
          title: `${tradeType} Executed: ${qty} ${activeSymbol}`,
        });
        priceLinesRef.current.push(orderLine);
      }
      setQuantity('');
    }
  };

  const handleEditBalance = () => {
    const promptValue = prompt(translations[lang].promptBalance, balance.toString());
    if (promptValue === null) return; 
    const newBal = parseFloat(promptValue);
    if (isNaN(newBal) || newBal < 0) return alert(translations[lang].alertBalance);
    
    if (typeof setBalance === 'function') {
      setBalance(newBal);
    } else {
      usePortfolio.setState({ balance: newBal });
    }
  };

  return (
    <main className={`flex-1 h-full flex flex-col overflow-y-auto pb-16 md:pb-0 transition-colors duration-200 ${isDarkMode ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      
      <header className="h-20 px-4 sm:px-8 flex items-center justify-between shrink-0 border-b border-slate-200 dark:border-slate-800 bg-[#fbfbfb] dark:bg-slate-900">
        <div><h1 className="text-base sm:text-lg md:text-xl font-bold text-slate-950 dark:text-white">{translations[lang].welcome}</h1></div>
        <div className="flex items-center gap-2 sm:gap-4">
          
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
            <Globe className="w-3.5 h-3.5 text-slate-400 mx-1.5 hidden sm:inline" />
            {(['IT', 'EN', 'FR'] as LangType[]).map((l) => (
              <button 
                key={l} 
                onClick={() => setLang(l)} 
                className={`px-2 py-1 text-[10px] font-black rounded-lg transition-all ${lang === l ? 'bg-white dark:bg-slate-600 text-emerald-500 dark:text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
              >
                {l === 'IT' ? 'IT 🇮🇹' : l === 'EN' ? 'EN 🇬🇧' : 'FR 🇫🇷'}
              </button>
            ))}
          </div>

          <button onClick={toggleDarkMode} className="p-2 text-slate-400 md:hidden">
            {isDarkMode ? <Sun className="w-5 h-5 text-amber-500" /> : <Moon className="w-5 h-5 text-slate-500" />}
          </button>
          <button className="p-2 text-slate-400 relative">
            <Bell className="w-5 h-5" /><span className="absolute top-1 right-1 w-2 h-2 bg-amber-500 rounded-full"></span>
          </button>
          <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-600 dark:text-slate-300">GV</div>
        </div>
      </header>

      <div className="p-4 sm:p-8 flex flex-col lg:flex-row gap-6 max-w-[1600px] w-full mx-auto flex-1">

        <div className="flex-1 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden flex flex-col relative">
          <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{getAssetName(activeSymbol)} {activeSymbol.includes('/') ? '' : '/ USD'}</span>
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-black text-slate-800 dark:text-white">
                  {currentPrice ? `$ ${currentPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}` : <span className="text-xl text-slate-400 font-normal animate-pulse">{translations[lang].loading}</span>}
                </span>
                <span className="text-sm font-bold text-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded-lg">+2.4%</span>
              </div>
            </div>

            <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
              {(['1h', '4h', 'D'] as Timeframe[]).map((tf) => (
                <button key={tf} onClick={() => setActiveTimeframe(tf)} className={`px-3 py-1.5 text-xs font-bold rounded-lg uppercase transition-all ${activeTimeframe === tf ? 'bg-white dark:bg-slate-700 text-emerald-500 dark:text-white shadow-sm' : 'text-slate-400'}`}>{tf}</button>
              ))}
            </div>
          </div>

          <div className="flex flex-1 relative flex-row min-h-[480px] h-[calc(100vh-320px)] md:h-[550px]">
            
            <div className="w-12 border-r border-slate-100 dark:border-slate-700 flex flex-col items-center py-4 gap-4 bg-slate-50 dark:bg-slate-800/50 shrink-0">
              <button 
                onClick={() => setActiveTool(activeTool === 'pencil' ? null : 'pencil')} 
                className={`p-2 rounded-lg transition-all ${activeTool === 'pencil' ? 'bg-purple-600 text-white shadow-md' : 'text-slate-400 hover:text-purple-600 hover:bg-white dark:hover:bg-slate-700'}`}
                title={translations[lang].toolPencil}
              >
                <Pencil className="w-4 h-4" />
              </button>
              
              <button 
                onClick={() => setActiveTool(activeTool === 'trend' ? null : 'trend')} 
                className={`p-2 rounded-lg transition-all ${activeTool === 'trend' ? 'bg-emerald-500 text-white shadow-md' : 'text-slate-400 hover:text-emerald-500 hover:bg-white dark:hover:bg-slate-700'}`}
                title={translations[lang].toolTrend}
              >
                <TrendingUp className="w-4 h-4" />
              </button>
              
              <button 
                onClick={() => {
                  if (chartRef.current) {
                    chartRef.current.timeScale().fitContent();
                  }
                }} 
                className="p-2 text-slate-400 hover:text-blue-500 hover:bg-white dark:hover:bg-slate-700 rounded-lg"
                title={translations[lang].toolFit}
              >
                <Maximize2 className="w-4 h-4" />
              </button>
              
              <button 
                onClick={clearAllDrawings} 
                className="p-2 text-slate-400 hover:text-red-500 hover:bg-white dark:hover:bg-slate-700 rounded-lg mt-auto" 
                title={translations[lang].toolClear}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            
            <div className="flex-1 relative w-full h-full min-w-0 overflow-hidden bg-white dark:bg-slate-800">
              <div className="absolute top-3 left-3 z-20 flex items-center bg-white dark:bg-slate-900 rounded-lg shadow-md border border-slate-200 dark:border-slate-700 p-0.5">
                <button onClick={() => { setTradeType('SELL'); setIsOrderPanelOpen(true); }} className="flex flex-col items-center px-4 py-1.5 bg-red-500 hover:bg-red-600 text-white rounded-l-md min-w-[70px]"><span className="text-[10px] font-bold">{translations[lang].sellBtn}</span><span className="text-[11px] font-bold mt-0.5 font-mono">{currentPrice ? currentPrice.toFixed(2) : '...'}</span></button>
                <div className="w-[1px] h-7 bg-slate-200 dark:bg-slate-700" />
                <button onClick={() => { setTradeType('BUY'); setIsOrderPanelOpen(true); }} className="flex flex-col items-center px-4 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-r-md min-w-[70px]"><span className="text-[10px] font-bold">{translations[lang].buyBtn}</span><span className="text-[11px] font-bold mt-0.5 font-mono">{currentPrice ? currentPrice.toFixed(2) : '...'}</span></button>
              </div>

              <div ref={chartContainerRef} className="w-full h-full" />
            </div>

          </div>

          {/* 2 & 3) LISTA DINAMICA DEI DISEGNI PER CANCELLAZIONE SINGOLA E SPOSTAMENTO PREZZO */}
          {drawings.length > 0 && (
            <div className="p-4 bg-slate-50 dark:bg-slate-900/40 border-t border-slate-100 dark:border-slate-700 flex flex-wrap gap-2 max-h-24 overflow-y-auto">
              {drawings.map((draw) => (
                <div 
                  key={draw.id} 
                  className={`flex items-center gap-2 px-3 py-1 rounded-xl text-[11px] font-bold border ${
                    draw.type === 'pencil' 
                      ? 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/30 dark:text-purple-400 dark:border-purple-900' 
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900'
                  }`}
                >
                  <span>{draw.type === 'pencil' ? translations[lang].support : translations[lang].trendLine}: ${draw.price.toFixed(2)}</span>
                  
                  {/* Tasto per Spostare (Drag alternativo via prompt numerico preciso) */}
                  <button 
                    onClick={() => moveSingleDrawing(draw.id, draw.price)} 
                    className="hover:text-blue-500 transition-colors cursor-pointer ml-1"
                  >
                    <Edit2 className="w-3 h-3" />
                  </button>
                  
                  {/* Tasto per Eliminare Singolarmente */}
                  <button 
                    onClick={() => deleteSingleDrawing(draw.id)} 
                    className="hover:text-red-500 transition-colors cursor-pointer ml-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

        </div>

        <div className="w-full lg:w-80 shrink-0">
          {isOrderPanelOpen ? (
            <div className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-lg flex flex-col overflow-hidden h-full min-h-[500px]">
              <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between bg-slate-50 dark:bg-slate-900/40">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${tradeType === 'BUY' ? 'bg-blue-500' : 'bg-red-500'}`} />
                  <h3 className="font-bold text-xs text-slate-700 dark:text-slate-300 uppercase tracking-wider">{translations[lang].orderTitle}: {activeSymbol}</h3>
                </div>
                <button onClick={() => setIsOrderPanelOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 rounded-lg"><X className="w-4 h-4" /></button>
              </div>

              <div className="p-4 flex flex-col gap-4 flex-1">
                <div className="grid grid-cols-3 bg-slate-100 dark:bg-slate-900 p-0.5 rounded-xl text-center">
                  {translations[lang].orderTypes.map((type) => (
                    <button key={type} onClick={() => setOrderType(type)} className={`py-1.5 text-[11px] font-bold rounded-lg transition-all ${orderType === type ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-white shadow-sm' : 'text-slate-400'}`}>{type}</button>
                  ))}
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{translations[lang].quantity}</label>
                    <button 
                      onClick={handleEditBalance}
                      className="text-[10px] text-slate-400 font-medium hover:text-blue-500 flex items-center gap-1 bg-slate-100 dark:bg-slate-900 px-2 py-0.5 rounded-md border border-transparent hover:border-blue-300 transition-all"
                    >
                      {translations[lang].available}: ${balance.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                      <Edit2 className="w-2.5 h-2.5 text-slate-400" />
                    </button>
                  </div>
                  <div className="relative">
                    <input type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="0.00" min="0.0001" step="any" className="w-full px-3 py-2 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 focus:outline-none focus:border-blue-500 dark:text-white font-mono" />
                    <span className="absolute right-3 top-2.5 text-[10px] font-bold text-slate-400">{activeSymbol}</span>
                  </div>
                </div>

                <div className="border-t border-b border-slate-100 dark:border-slate-700/60 py-3 flex flex-col gap-2">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-600 dark:text-slate-300"><input type="checkbox" checked={takeProfit} onChange={(e) => setTakeProfit(e.target.checked)} className="rounded border-slate-300 text-blue-500 focus:ring-blue-500" /><span>Take Profit</span></label>
                  {takeProfit && <input type="number" placeholder="Target Price ($)" className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 mb-1 font-mono" />}
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-600 dark:text-slate-300 mt-1"><input type="checkbox" checked={stopLoss} onChange={(e) => setStopLoss(e.target.checked)} className="rounded border-slate-300 text-red-500 focus:ring-red-500" /><span>Stop Loss</span></label>
                  {stopLoss && <input type="number" placeholder="Stop Price ($)" className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono" />}
                </div>

                <div className="bg-slate-50 dark:bg-slate-900/30 p-3 rounded-xl flex flex-col gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                  <div className="flex justify-between"><span>{translations[lang].orderValue}:</span><span className="font-bold text-slate-700 dark:text-slate-200 font-mono">${((parseFloat(quantity) || 0) * (currentPrice || 0)).toFixed(2)}</span></div>
                  <div className="flex justify-between"><span>{translations[lang].mode}:</span><span className="text-emerald-500 font-bold">{translations[lang].spotMode}</span></div>
                </div>

                <button onClick={handleExecuteTrade} className={`w-full py-3 mt-auto text-xs font-extrabold text-white rounded-xl shadow-lg uppercase tracking-wider transition-all active:scale-[0.98] ${tradeType === 'BUY' ? 'bg-blue-500 hover:bg-blue-600' : 'bg-red-500 hover:bg-red-600'}`}>
                  {tradeType === 'BUY' ? translations[lang].submitBuy : translations[lang].submitSell}
                </button>
              </div>
            </div>
          ) : (
            <div className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 shadow-sm flex flex-col h-full">
              <h3 className="font-bold text-sm text-slate-700 dark:text-slate-300 mb-4 tracking-wide uppercase">{translations[lang].watchlistTitle}</h3>
              <div className="relative mb-4">
                <input type="text" placeholder={translations[lang].searchPlaceholder} value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setIsDropdownOpen(e.target.value.length > 0); }} onFocus={() => searchQuery.length > 0 && setIsDropdownOpen(true)} className="w-full px-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 focus:outline-none focus:border-emerald-500" />
                {isDropdownOpen && searchResults.length > 0 && (
                  <div className="absolute z-50 w-full mt-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg max-h-60 overflow-y-auto p-1">
                    {searchResults.map((asset, index) => (
                      <div key={`${asset.symbol}-${index}`} onClick={() => handleAddAsset(asset.symbol)} className="flex items-center justify-between p-2 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-lg cursor-pointer"><div className="flex flex-col min-w-0 flex-1 pr-2"><div className="flex items-center gap-1"><span className="font-bold text-xs text-slate-800 dark:text-slate-200 truncate">{asset.symbol}</span><span className="text-[8px] px-1 bg-slate-100 dark:bg-slate-900 text-slate-400 rounded uppercase">{asset.instrument_type}</span></div><span className="text-[10px] text-slate-400 truncate">{asset.instrument_name}</span></div><span className="text-emerald-500 font-bold text-xs shrink-0">{translations[lang].add}</span></div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-3">
                {watchlist.map((sym) => (
                  <div key={sym} onClick={() => setActiveSymbol(sym)} className={`group flex items-center justify-between p-3 rounded-xl cursor-pointer border transition-all ${activeSymbol === sym ? 'bg-slate-100 dark:bg-slate-700 border-slate-200 dark:border-slate-600' : 'hover:bg-slate-50 dark:hover:bg-slate-700/50 border-transparent'}`}>
                    <div className="min-w-0 flex-1"><p className="font-bold text-sm m-0 text-slate-800 dark:text-slate-200 truncate">{sym} {sym.includes('/') ? '' : '/ USD'}</p><p className="text-xs text-slate-400 m-0 truncate">{getAssetName(sym)}</p></div>
                    <div className="flex items-center gap-2 shrink-0"><div className="text-right"><p className="font-bold text-sm m-0 text-slate-800 dark:text-slate-200 font-mono">{(() => { const currentPrices = usePortfolio.getState().prices; const price = currentPrices[sym] || currentPrices[sym.replace('/USD', '').trim()] || currentPrices[`${sym.replace('/USD', '').trim()} / USD`]; return price ? `$ ${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })}` : '---'; })()}</p></div><button onClick={(e) => handleRemoveAsset(e, sym)} className="p-1 text-[10px] bg-slate-100 dark:bg-slate-900 text-slate-400 hover:text-red-500 rounded opacity-0 group-hover:opacity-100 transition-opacity">{translations[lang].delete}</button></div>
                  </div>
                ))}
              </div> 
            </div>
          )}
        </div>

      </div>
    </main>
  );
}