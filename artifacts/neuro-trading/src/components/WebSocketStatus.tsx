import React, { useEffect, useState } from 'react';
import { Wifi, Zap } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

export const WebSocketStatus = () => {
  const { t } = useI18n();
  const [rtt, setRtt] = useState(0.3);
  const [exchanges] = useState(14);

  useEffect(() => {
    const id = setInterval(() => {
      setRtt(+(0.18 + Math.random() * 0.5).toFixed(2));
    }, 1200);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="inline-flex items-center gap-3 px-3 py-1.5 rounded-full bg-black/60 border border-success/30 font-mono text-[10px] uppercase tracking-wider">
      <div className="flex items-center gap-1.5">
        <span className="relative inline-flex w-2 h-2">
          <span className="absolute inset-0 rounded-full bg-success animate-ping" />
          <span className="relative inline-block w-2 h-2 rounded-full bg-success" />
        </span>
        <span className="text-success font-bold">{t('wsStatus.connected')}</span>
      </div>
      <span className="text-white/30">·</span>
      <div className="flex items-center gap-1 text-white/60">
        <Wifi className="w-3 h-3 text-gold/60" />
        <span className="text-white">{exchanges}</span>
        <span className="text-white/40">{t('wsStatus.exchanges')}</span>
      </div>
      <span className="text-white/30">·</span>
      <div className="flex items-center gap-1 text-white/60">
        <Zap className="w-3 h-3 text-gold/60" />
        <span className="text-gold tabular-nums inline-block text-right" style={{ minWidth: '2.5ch' }}>{rtt.toFixed(2)}</span>
        <span className="text-white/40">ms RTT</span>
      </div>
      <span className="text-white/30">·</span>
      <span className="text-success">99.998%</span>
    </div>
  );
};
