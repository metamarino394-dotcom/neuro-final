import React from 'react';
import { motion } from 'framer-motion';
import { Quote, BadgeCheck } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

export const FoundersLetter = () => {
  const { t } = useI18n();

  return (
    <section className="relative py-24 md:py-32 overflow-hidden bg-background">
      <div className="absolute inset-0 grid-pattern-gold opacity-10 pointer-events-none" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[800px] h-[600px] rounded-full bg-gold/[0.04] blur-[160px] pointer-events-none" />

      <div className="container mx-auto px-4 md:px-6 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/10 border border-gold/30 text-xs text-gold font-mono uppercase tracking-wider mb-4">
            <Quote className="w-3.5 h-3.5" />
            <span>{t('letter.badge')}</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-4 tracking-tight">
            {t('letter.title')}
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="max-w-3xl mx-auto bg-black/60 backdrop-blur-md border border-gold/20 rounded-2xl overflow-hidden shadow-2xl shadow-gold/5"
        >
          {/* Header with photo */}
          <div className="relative p-8 md:p-10 border-b border-gold/15 bg-gradient-to-br from-gold/10 via-transparent to-transparent">
            <div className="flex items-center gap-5">
              {/* Avatar — initials in gold circle */}
              <div className="relative">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-gold via-[#d4a832] to-[#b88828] flex items-center justify-center text-2xl font-display font-bold text-black shadow-lg shadow-gold/30">
                  MK
                </div>
                <div className="absolute -bottom-1 -right-1 bg-success text-black rounded-full p-1 border-2 border-background">
                  <BadgeCheck className="w-3 h-3" />
                </div>
              </div>
              <div>
                <div className="text-xl md:text-2xl font-display font-bold text-white">
                  Dr. Marcus Kaufmann
                </div>
                <div className="text-sm text-gold font-mono">
                  CEO &amp; Founder · Neuro Trading AI
                </div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-white/50 mt-1">
                  Former: Goldman Sachs · MIT PhD AI · DeepMind
                </div>
              </div>
            </div>
          </div>

          {/* Letter content */}
          <div className="p-8 md:p-10 space-y-4 font-serif text-white/85 text-base md:text-[17px] leading-relaxed">
            <Quote className="w-8 h-8 text-gold/30 -mt-2" />

            <p>{t('letter.p1')}</p>
            <p>{t('letter.p2')}</p>
            <p>{t('letter.p3')}</p>
            <p className="text-white font-medium">{t('letter.p4')}</p>

            {/* Signature */}
            <div className="pt-6 mt-6 border-t border-gold/15">
              <div className="flex items-end justify-between">
                <div>
                  <svg viewBox="0 0 200 60" className="w-40 h-12">
                    <motion.path
                      initial={{ pathLength: 0 }}
                      whileInView={{ pathLength: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 2, ease: 'easeInOut' }}
                      d="M 10 35 Q 25 5, 40 30 T 70 25 Q 85 45, 100 20 T 130 25 Q 145 5, 160 30 L 175 25 Q 185 35, 190 30"
                      fill="none"
                      stroke="#F4C842"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="text-xs font-mono text-white/50 mt-1">M. Kaufmann</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-white/40">
                    Frankfurt · {new Date().toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
