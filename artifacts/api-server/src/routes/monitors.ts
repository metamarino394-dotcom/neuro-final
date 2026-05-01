import { Router, type IRouter } from "express";

const router: IRouter = Router();

// Persistent state for whale tracker so it feels organic
let whaleTradeCounter = 0;
const whaleAssets = ["BTC/USD", "ETH/USD", "SOL/USD", "EUR/USD", "GBP/USD", "GOLD", "TSLA", "NVDA", "AAPL", "MSFT", "DAX 40", "S&P 500"];
const whaleExchanges = ["Binance", "Coinbase Pro", "Kraken", "FTX EU", "Bitstamp", "Deutsche Börse", "NYSE", "NASDAQ"];

router.get("/monitors/whale-tracker", (_req, res) => {
  const trades = Array.from({ length: 12 }, () => {
    whaleTradeCounter++;
    const isBuy = Math.random() > 0.45;
    const ageSeconds = Math.floor(Math.random() * 90);
    return {
      id: `whale_${Date.now()}_${whaleTradeCounter}`,
      asset: whaleAssets[Math.floor(Math.random() * whaleAssets.length)],
      type: isBuy ? "BUY" : "SELL",
      amountUsd: Math.round((1_000_000 + Math.random() * 48_000_000) * 100) / 100,
      exchange: whaleExchanges[Math.floor(Math.random() * whaleExchanges.length)],
      timestamp: new Date(Date.now() - ageSeconds * 1000).toISOString(),
    };
  }).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const totalVolumeUsd = trades.reduce((sum, t) => sum + t.amountUsd, 0);
  res.json({ trades, totalVolumeUsd: Math.round(totalVolumeUsd * 100) / 100 });
});

router.get("/monitors/market-heatmap", (_req, res) => {
  const sectors: Record<string, string[]> = {
    Krypto: ["BTC", "ETH", "SOL", "BNB", "XRP", "ADA", "AVAX", "DOT", "MATIC", "LINK"],
    Tech: ["AAPL", "MSFT", "NVDA", "GOOGL", "META", "AMZN", "TSLA", "AMD"],
    Finanzen: ["JPM", "BAC", "GS", "MS", "DBK", "BNP", "HSBC"],
    Energie: ["XOM", "CVX", "BP", "SHEL", "TTE"],
    Forex: ["EUR/USD", "GBP/USD", "USD/JPY", "USD/CHF", "AUD/USD"],
    Rohstoffe: ["GOLD", "SILBER", "ÖL", "GAS", "KUPFER"],
  };

  const assets = Object.entries(sectors).flatMap(([sector, syms]) =>
    syms.map((symbol) => ({
      symbol,
      sector,
      changePercent: Math.round((Math.random() * 16 - 6) * 100) / 100,
      marketCap: Math.round((10 + Math.random() * 3000) * 1_000_000_000),
    }))
  );

  res.json({ assets });
});

router.get("/monitors/order-book", (req, res) => {
  const symbol = (typeof req.query.symbol === "string" ? req.query.symbol : "BTC/USD").toUpperCase();
  const midPrice = symbol.includes("BTC") ? 96_000 + Math.random() * 4000
    : symbol.includes("ETH") ? 3400 + Math.random() * 200
    : symbol.includes("SOL") ? 180 + Math.random() * 20
    : 1.08 + Math.random() * 0.02;

  const tickSize = midPrice > 1000 ? 1 : midPrice > 100 ? 0.1 : 0.0001;
  const bids: { price: number; size: number; cumulative: number }[] = [];
  const asks: { price: number; size: number; cumulative: number }[] = [];
  let cumBid = 0;
  let cumAsk = 0;

  for (let i = 0; i < 20; i++) {
    const sizeBid = Math.round((0.3 + Math.random() * 8) * 1000) / 1000;
    const sizeAsk = Math.round((0.3 + Math.random() * 8) * 1000) / 1000;
    cumBid += sizeBid;
    cumAsk += sizeAsk;
    bids.push({
      price: Math.round((midPrice - tickSize * (i + 1)) * 10000) / 10000,
      size: sizeBid,
      cumulative: Math.round(cumBid * 1000) / 1000,
    });
    asks.push({
      price: Math.round((midPrice + tickSize * (i + 1)) * 10000) / 10000,
      size: sizeAsk,
      cumulative: Math.round(cumAsk * 1000) / 1000,
    });
  }

  res.json({
    symbol,
    midPrice: Math.round(midPrice * 100) / 100,
    spread: Math.round(tickSize * 2 * 10000) / 10000,
    bids,
    asks,
  });
});

router.get("/monitors/ai-pulse", (_req, res) => {
  res.json({
    dataPointsPerSecond: Math.round(184_000 + Math.random() * 26_000),
    latencyMs: Math.round((2.1 + Math.random() * 1.8) * 100) / 100,
    modelsActive: 47,
    marketsScanned: 312,
    gpusOnline: 256,
    cpuUsage: Math.round((58 + Math.random() * 18) * 10) / 10,
    memoryUsage: Math.round((71 + Math.random() * 14) * 10) / 10,
    signalsGeneratedToday: Math.round(18_400 + Math.random() * 1200),
  });
});

router.get("/monitors/leaderboard", (_req, res) => {
  const countries = ["DE", "AT", "CH", "IT", "FR", "ES", "SE", "UK", "BE", "NL", "PL", "PT"];
  const tiers = ["DIAMOND", "PLATINUM", "GOLD", "GOLD", "GOLD", "SILVER", "SILVER"];
  const entries = Array.from({ length: 25 }, (_, i) => {
    const baseProfit = 3_200_000 / Math.pow(i + 1, 0.45);
    const profit = Math.round((baseProfit + Math.random() * baseProfit * 0.15) * 100) / 100;
    const initial = Math.round(20_000 + Math.random() * 80_000);
    return {
      rank: i + 1,
      anonymizedName: `User-${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${1000 + Math.floor(Math.random() * 8999)}`,
      country: countries[Math.floor(Math.random() * countries.length)],
      profitEur: profit,
      roiPercent: Math.round((profit / initial) * 1000) / 10,
      tier: tiers[Math.min(i, tiers.length - 1)],
    };
  });
  res.json({ entries });
});

export default router;
