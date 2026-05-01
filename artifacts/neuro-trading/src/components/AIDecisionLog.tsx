import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, ChevronRight, Brain } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

interface LogEntry {
  id: number;
  time: string;
  type: 'ENTRY' | 'EXIT' | 'SCAN' | 'SIGNAL' | 'RISK';
  asset: string;
  side: 'LONG' | 'SHORT';
  price: number;
  confidence: number;
  reasoning: string;
}

const ASSETS = ['BTC/USDT', 'ETH/USDT', 'EUR/USD', 'GBP/JPY', 'NVDA', 'TSLA', 'AAPL', 'DAX', 'SPX', 'GOLD', 'SAP', 'BMW'];

const REASON_TEMPLATES = [
  'Detected bullish divergence on {asset} 4h. RSI={rsi}, volume spike +{vol}%.',
  'Bearish engulfing pattern on {asset} 1h. MACD crossover confirmed.',
  'Order book imbalance: {ratio}:1 buy/sell. Whale accumulation @ {price}.',
  'Sentiment score {sent}/100 — {emotion} regime detected. Probability {conf}%.',
  'AI ensemble agreement {agree}/47 models. Risk-adjusted Sharpe {sharpe}.',
  'Liquidity sweep below VWAP. Mean reversion setup, target +{target}%.',
  'Smart money flow positive. Dark pool prints {prints}M @ {price}.',
  'Volatility contraction phase ending. Breakout imminent — entry {price}.',
];

function generate(id: number): LogEntry {
  const asset = ASSETS[Math.floor(Math.random() * ASSETS.length)];
  const types: LogEntry['type'][] = ['ENTRY', 'EXIT', 'SCAN', 'SIGNAL', 'RISK'];
  const type = types[Math.floor(Math.random() * types.length)];
  const side: LogEntry['side'] = Math.random() > 0.5 ? 'LONG' : 'SHORT';
  const price = +(20 + Math.random() * 70000).toFixed(2);
  const confidence = +(85 + Math.random() * 14).toFixed(1);

  let reasoning = REASON_TEMPLATES[Math.floor(Math.random() * REASON_TEMPLATES.length)];
  reasoning = reasoning
    .replace('{asset}', asset)
    .replace('{rsi}', String(Math.floor(20 + Math.random() * 25)))
    .replace('{vol}', String(Math.floor(80 + Math.random() * 250)))
    .replace('{ratio}', String(Math.floor(2 + Math.random() * 8)))
    .replace('{price}', price.toLocaleString('de-DE'))
    .replace('{sent}', String(Math.floor(30 + Math.random() * 60)))
    .replace('{emotion}', Math.random() > 0.5 ? 'GREED' : 'FEAR')
    .replace('{conf}', confidence.toString())
    .replace('{agree}', String(Math.floor(35 + Math.random() * 12)))
    .replace('{sharpe}', (1.5 + Math.random()).toFixed(2))
    .replace('{target}', String(Math.floor(2 + Math.random() * 8)))
    .replace('{prints}', (1 + Math.random() * 12).toFixed(1));

  const now = new Date();
  const time = `${now.getHours().toString().padStart(2, '0')}:${now
    .getMinutes()
    .toString()
    .padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;

  return { id, time, type, asset, side, price, confidence, reasoning };
}

const TYPE_COLORS: Record<LogEntry['type'], string> = {
  ENTRY: 'text-success border-success/40 bg-success/10',
  EXIT: 'text-destructive border-destructive/40 bg-destructive/10',
  SCAN: 'text-gold border-gold/40 bg-gold/10',
  SIGNAL: 'text-blue-400 border-blue-400/40 bg-blue-400/10',
  RISK: 'text-orange-400 border-orange-400/40 bg-orange-400/10',
};

export const AIDecisionLog = () => {
  const { t } = useI18n();
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const idRef = useRef(0);

  useEffect(() => {
    // Seed
    setLogs(Array.from({ length: 6 }, () => generate(++idRef.current)));
    const id = setInterval(() => {
      setLogs((prev) => [generate(++idRef.current), ...prev].slice(0, 12));
    }, 2200);
    return () => clearInterval(id);
  }, []);

  return (
    <section id="signals" className="relative py-24 md:py-32 overflow-hidden bg-background">
      <div className="absolute inset-0 grid-pattern-gold opacity-10 pointer-events-none" />

      <div className="container mx-auto px-4 md:px-6 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/10 border border-gold/30 text-xs text-gold font-mono uppercase tracking-wider mb-4">
            <Terminal className="w-3.5 h-3.5" />
            <span>{t('decisionLog.badge')}</span>
            <span className="ml-2 inline-block w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
          </div>
          <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-4 tracking-tight">
            {t('decisionLog.title')}
          </h2>
          <p className="text-white/60 max-w-2xl mx-auto text-base md:text-lg">
            {t('decisionLog.subtitle')}
          </p>
        </motion.div>

        <div className="max-w-4xl mx-auto bg-black/80 backdrop-blur-md border border-gold/20 rounded-2xl overflow-hidden shadow-2xl shadow-gold/5">
          {/* Terminal header */}
          <div className="flex items-center justify-between px-5 py-3 border-b border-gold/15 bg-gradient-to-r from-gold/5 to-transparent">
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5">
                <span className="w-3 h-3 rounded-full bg-destructive/60" />
                <span className="w-3 h-3 rounded-full bg-gold/60" />
                <span className="w-3 h-3 rounded-full bg-success/60" />
              </div>
              <div className="ml-3 text-xs font-mono text-white/60">
                neuro@trading: <span className="text-gold">~/decisions.log</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider">
              <Brain className="w-3 h-3 text-gold animate-pulse" />
              <span className="text-success">STREAMING</span>
            </div>
          </div>

          {/* Log feed */}
          <div className="p-4 md:p-5 font-mono text-xs md:text-[13px] h-[520px] overflow-hidden">
            <AnimatePresence initial={false}>
              {logs.map((log) => (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="flex items-start gap-3 py-1.5 border-b border-white/5"
                >
                  <span className="text-white/40 shrink-0">{log.time}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider shrink-0 border ${TYPE_COLORS[log.type]}`}
                  >
                    {log.type}
                  </span>
                  <ChevronRight className="w-3 h-3 text-gold/60 shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <span className="text-white/90">{log.reasoning}</span>{' '}
                    <span className={log.side === 'LONG' ? 'text-success' : 'text-destructive'}>
                      [{log.side}]
                    </span>{' '}
                    <span className="text-gold tabular-nums">{log.confidence}%</span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Cursor */}
          <div className="px-5 py-2 border-t border-gold/15 font-mono text-xs text-white/60 flex items-center gap-2">
            <span className="text-gold">{'>'}</span>
            <span className="text-white/40">{t('decisionLog.awaiting')}</span>
            <span className="inline-block w-2 h-3.5 bg-gold/80 animate-pulse" />
          </div>
        </div>
      </div>
    </section>
  );
};
