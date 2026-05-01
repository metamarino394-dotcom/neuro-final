import React from 'react';
import { motion } from 'framer-motion';
import { Award, Trophy, Star, Crown, Medal, Sparkles } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

const AWARDS = [
  { icon: Trophy, title: 'FinTech Award 2025', org: 'Handelsblatt' },
  { icon: Crown, title: 'Best AI Platform DACH 2024', org: 'FAZ' },
  { icon: Star, title: 'Top 10 EU FinTech', org: 'Forbes' },
  { icon: Award, title: 'Innovation Excellence', org: 'Bloomberg' },
  { icon: Medal, title: 'Trust Award 2024', org: 'Capital Magazin' },
  { icon: Sparkles, title: 'Best Trading UX', org: 'TechCrunch' },
  { icon: Trophy, title: 'BaFin Compliance Star', org: 'Börse Online' },
  { icon: Crown, title: 'Algorithm of the Year', org: 'Reuters' },
];

export const AwardCarousel = () => {
  const { t } = useI18n();
  const repeated = [...AWARDS, ...AWARDS];

  return (
    <section className="relative py-12 bg-gradient-to-b from-background via-gold/[0.02] to-background border-y border-gold/10 overflow-hidden">
      <div className="container mx-auto px-4 md:px-6 relative">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/10 border border-gold/30 text-[10px] text-gold font-mono uppercase tracking-wider mb-3">
            <Trophy className="w-3 h-3" />
            <span>{t('awards.badge')}</span>
          </div>
          <h3 className="text-2xl md:text-3xl font-display font-bold text-white">
            {t('awards.title')}
          </h3>
        </motion.div>

        <div className="relative">
          <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />
          <div className="award-track flex gap-6">
            {repeated.map((a, i) => {
              const Icon = a.icon;
              return (
                <div
                  key={`${a.title}-${i}`}
                  className="shrink-0 flex items-center gap-3 px-5 py-3 rounded-xl bg-black/40 border border-gold/15 hover:border-gold/40 transition-colors min-w-[280px]"
                >
                  <div className="p-2 rounded-lg bg-gold/10 border border-gold/30">
                    <Icon className="w-5 h-5 text-gold" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-white truncate">{a.title}</div>
                    <div className="text-[10px] font-mono uppercase tracking-wider text-white/50">
                      {a.org}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <style>{`
        .award-track {
          animation: award-scroll 45s linear infinite;
          width: max-content;
        }
        @keyframes award-scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </section>
  );
};
