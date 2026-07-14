export interface Transaction {
    id: string;
    date: string;
    from: string;
    type: 'Income' | 'Savings' | 'Expenses';
    amount: number; // Fondamentale per i calcoli della Fase 6!
    status: 'Pending' | 'Completed' | 'Cancelled';
  }
  
  // Modello rigoroso per l'asset nel portafoglio 
  export interface AssetPortfolio {
    id: string;
    symbol: string;
    name: string;
    allocation: number;   // Percentuale (es. 40 per il 40%)
    currentPrice: number; // Prezzo numerico
    trend: number[];      // Array di numeri per il mini-grafico
  }