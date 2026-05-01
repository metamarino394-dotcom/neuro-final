import React, { useEffect, useState } from 'react';
import { useI18n } from '@/lib/i18n';
import { Activity, Users, TrendingUp, UserPlus } from 'lucide-react';

export const LiveCounterBar = () => {
  const { t } = useI18n();
  const [users, setUsers] = useState(1247);
  const [volume, setVolume] = useState(2.4);
  const [registrations, setRegistrations] = useState(14);

  useEffect(() => {
    const id = setInterval(() => {
      setUsers((u) => u + (Math.random() > 0.5 ? 1 : 0) + (Math.random() > 0.85 ? 1 : 0));
      setVolume((v) => +(v + Math.random() * 0.08).toFixed(2));
      if (Math.random() > 0.92) setRegistrations((r) => r + 1);
    }, 1800);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="fixed top-0 left-0 right-0 z-[60] bg-black/90 backdrop-blur-md border-b border-gold/30">
      <div className="container mx-auto px-4 md:px-6 h-9 flex items-center justify-between text-[11px] font-mono uppercase tracking-wider gap-4 overflow-hidden">
        <div className="flex items-center gap-2 text-gold shrink-0">
          <span className="relative inline-flex w-2 h-2">
            <span className="absolute inset-0 rounded-full bg-success animate-ping" />
            <span className="relative inline-block w-2 h-2 rounded-full bg-success" />
          </span>
          <span className="text-success font-bold">LIVE</span>
        </div>

        <div className="hidden md:flex items-center gap-1 text-white/70 shrink-0">
          <Users className="w-3 h-3 text-gold" />
          <span className="tabular-nums text-white inline-block text-right" style={{ minWidth: '4ch' }}>{users.toLocaleString('de-DE')}</span>
          <span className="text-white/50">{t('counterBar.users')}</span>
        </div>

        <div className="flex items-center gap-1 text-white/70 shrink-0">
          <TrendingUp className="w-3 h-3 text-gold" />
          <span className="text-gold font-bold tabular-nums inline-block text-right" style={{ minWidth: '4ch' }}>€{volume.toFixed(2)}M</span>
          <span className="text-white/50 hidden sm:inline">{t('counterBar.traded')}</span>
        </div>

        <div className="hidden md:flex items-center gap-1 text-white/70 shrink-0">
          <UserPlus className="w-3 h-3 text-gold" />
          <span className="tabular-nums text-white inline-block text-right" style={{ minWidth: '2ch' }}>{registrations}</span>
          <span className="text-white/50">{t('counterBar.newToday')}</span>
        </div>

        <div className="hidden lg:flex items-center gap-1 text-white/50 shrink-0 ml-auto">
          <Activity className="w-3 h-3 text-gold" />
          <span>{t('counterBar.bafin')}</span>
        </div>
      </div>
    </div>
  );
};
