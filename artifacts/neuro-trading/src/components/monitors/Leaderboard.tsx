import React from 'react';
import { motion } from 'framer-motion';
import { useGetLeaderboard } from '@workspace/api-client-react';
import { Trophy, Medal, Award } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

const tierStyles: Record<string, { bg: string; text: string; border: string }> = {
  DIAMOND: { bg: 'bg-cyan-500/10', text: 'text-cyan-300', border: 'border-cyan-500/40' },
  PLATINUM: { bg: 'bg-white/10', text: 'text-white', border: 'border-white/40' },
  GOLD: { bg: 'bg-gold/15', text: 'text-gold', border: 'border-gold/40' },
  SILVER: { bg: 'bg-zinc-400/10', text: 'text-zinc-300', border: 'border-zinc-400/40' },
};

const Flag = ({ code }: { code: string }) => {
  const flags: Record<string, string> = {
    DE: '🇩🇪', AT: '🇦🇹', CH: '🇨🇭', IT: '🇮🇹', FR: '🇫🇷', ES: '🇪🇸', SE: '🇸🇪', UK: '🇬🇧',
    BE: '🇧🇪', NL: '🇳🇱', PL: '🇵🇱', PT: '🇵🇹',
  };
  return <span className="text-base">{flags[code] ?? '🏳️'}</span>;
};

export const Leaderboard = () => {
  const { t } = useI18n();
  const { data } = useGetLeaderboard({ query: { refetchInterval: 30_000 } as any });
  const entries = data?.entries ?? [];

  const rankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="w-4 h-4 text-gold-bright" />;
    if (rank === 2) return <Medal className="w-4 h-4 text-zinc-300" />;
    if (rank === 3) return <Award className="w-4 h-4 text-amber-700" />;
    return <span className="text-xs text-white/40 font-mono w-4 text-center">{rank}</span>;
  };

  return (
    <div className="bg-black/60 backdrop-blur-sm border border-gold/20 rounded-2xl p-6 h-full flex flex-col">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-display font-bold text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-gold" />
            {t('monitors.leaderboardTitle')}
          </h3>
          <p className="text-xs text-white/50 mt-1">{t('monitors.leaderboardSubtitle')}</p>
        </div>
        <div className="flex items-center gap-2 px-2.5 py-1 rounded-md bg-gold/10 border border-gold/30">
          <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse-gold" />
          <span className="text-[10px] font-mono text-gold">30D</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-gold pr-1 space-y-1.5 max-h-[420px]">
        {entries.map((entry, idx) => {
          const tier = tierStyles[entry.tier] ?? tierStyles.SILVER;
          return (
            <motion.div
              key={entry.rank}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.02 }}
              className="flex items-center gap-3 p-2.5 rounded-lg bg-white/[0.02] border border-white/5 hover:border-gold/30 transition-colors"
            >
              <div className="flex items-center justify-center w-8">{rankIcon(entry.rank)}</div>
              <Flag code={entry.country} />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-mono text-white/90 truncate">{entry.anonymizedName}</div>
                <div className="text-[10px] text-white/40 font-mono">ROI: {entry.roiPercent.toFixed(1)}%</div>
              </div>
              <div className="text-right">
                <div className="text-sm font-bold text-success tabular-nums">€{(entry.profitEur / 1000).toFixed(0)}k</div>
                <div className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${tier.bg} ${tier.text} ${tier.border} inline-block mt-0.5`}>
                  {entry.tier}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
