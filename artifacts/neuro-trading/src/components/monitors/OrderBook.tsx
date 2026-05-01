import React, { useState } from 'react';
import { useGetOrderBook } from '@workspace/api-client-react';
import { LineChart } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

const SYMBOLS = ['BTC/USD', 'ETH/USD', 'SOL/USD', 'EUR/USD'];

export const OrderBook = () => {
  const { t } = useI18n();
  const [symbol, setSymbol] = useState('BTC/USD');
  const { data } = useGetOrderBook({ query: { refetchInterval: 1500 } as any });

  const bids = data?.bids ?? [];
  const asks = data?.asks ?? [];
  const maxCum = Math.max(
    ...bids.map((b) => b.cumulative),
    ...asks.map((a) => a.cumulative),
    1
  );

  return (
    <div className="bg-black/60 backdrop-blur-sm border border-gold/20 rounded-2xl p-6 h-full flex flex-col">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-display font-bold text-white flex items-center gap-2">
            <LineChart className="w-5 h-5 text-gold" />
            {t('monitors.orderBookTitle')}
          </h3>
          <p className="text-xs text-white/50 mt-1">{t('monitors.orderBookSubtitle')}</p>
        </div>
        <div className="flex gap-1">
          {SYMBOLS.map((s) => (
            <button
              key={s}
              onClick={() => setSymbol(s)}
              className={`text-[10px] font-mono px-2 py-1 rounded ${
                symbol === s ? 'bg-gold text-black' : 'bg-white/5 text-white/60 hover:bg-white/10'
              }`}
            >
              {s.split('/')[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="text-center mb-3 pb-3 border-b border-gold/10">
        <div className="text-2xl font-display font-bold text-gold tabular-nums">
          {data ? (data.midPrice >= 100 ? data.midPrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : data.midPrice.toFixed(4)) : '--'}
        </div>
        <div className="flex items-center justify-center gap-3 text-[11px] text-white/50 mt-1">
          <span>{t('monitors.spread')}: <span className="text-white/80 font-mono">{data?.spread.toFixed(4) ?? '--'}</span></span>
          <span>·</span>
          <span>{t('monitors.mid')}</span>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-2 gap-3 text-[11px] font-mono overflow-hidden">
        <div className="overflow-y-auto scrollbar-gold space-y-0.5">
          <div className="flex justify-between text-success/70 uppercase tracking-wider mb-1.5 sticky top-0 bg-black/80 py-1">
            <span>{t('monitors.bid')}</span><span>{t('monitors.size')}</span>
          </div>
          {bids.map((b, i) => (
            <div key={i} className="relative flex justify-between py-0.5 px-1.5 rounded">
              <div
                className="absolute inset-y-0 right-0 bg-success/15"
                style={{ width: `${(b.cumulative / maxCum) * 100}%` }}
              />
              <span className="relative text-success font-semibold tabular-nums">
                {b.price >= 100 ? b.price.toFixed(2) : b.price.toFixed(4)}
              </span>
              <span className="relative text-white/70 tabular-nums">{b.size.toFixed(3)}</span>
            </div>
          ))}
        </div>

        <div className="overflow-y-auto scrollbar-gold space-y-0.5">
          <div className="flex justify-between text-destructive/70 uppercase tracking-wider mb-1.5 sticky top-0 bg-black/80 py-1">
            <span>{t('monitors.ask')}</span><span>{t('monitors.size')}</span>
          </div>
          {asks.map((a, i) => (
            <div key={i} className="relative flex justify-between py-0.5 px-1.5 rounded">
              <div
                className="absolute inset-y-0 right-0 bg-destructive/15"
                style={{ width: `${(a.cumulative / maxCum) * 100}%` }}
              />
              <span className="relative text-destructive font-semibold tabular-nums">
                {a.price >= 100 ? a.price.toFixed(2) : a.price.toFixed(4)}
              </span>
              <span className="relative text-white/70 tabular-nums">{a.size.toFixed(3)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
