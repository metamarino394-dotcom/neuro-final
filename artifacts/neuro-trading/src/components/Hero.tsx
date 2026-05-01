import React from 'react';
import { motion } from 'framer-motion';
import { useI18n } from '@/lib/i18n';
import { useLocation } from 'wouter';
import { NeuralNetworkBackground } from './NeuralNetworkBackground';
import { Button } from '@/components/ui/button';
import { ChevronRight, Activity, ShieldCheck, Zap } from 'lucide-react';
import { useGetLiveStats } from '@workspace/api-client-react';

export const Hero = () => {
  const { t } = useI18n();
  const { data: stats } = useGetLiveStats();
  const [, navigate] = useLocation();

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative min-h-[100dvh] flex items-center pt-32 overflow-hidden" id="home">
      <NeuralNetworkBackground />
      <div className="absolute inset-0 pointer-events-none gradient-radial-gold opacity-70"></div>
      <div className="absolute inset-0 grid-pattern-gold opacity-30 pointer-events-none"></div>

      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-gold/5 border border-gold/30 text-xs font-medium text-gold/90 mb-8 backdrop-blur-sm"
          >
            <ShieldCheck className="w-4 h-4 text-gold" />
            <span className="tracking-wide">{t('hero.badge')}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse-gold ml-2"></span>
            <span className="text-gold font-mono ml-1">{t('hero.live')}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-5xl md:text-7xl lg:text-8xl font-display font-bold tracking-tighter text-white mb-6 leading-[1.05] drop-shadow-2xl"
          >
            {t('hero.title').split(' ').map((word, i, arr) => {
              const isFirst = i === 0;
              const isLast = i === arr.length - 1;
              return (
                <span key={i} className={isFirst || isLast ? 'gradient-gold-text' : ''}>
                  {word}{i < arr.length - 1 ? ' ' : ''}
                </span>
              );
            })}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-lg md:text-xl text-white/70 mb-10 max-w-3xl mx-auto leading-relaxed"
          >
            {t('hero.subtitle')}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
          >
            <Button
              size="lg"
              onClick={() => navigate('/register')}
              className="w-full sm:w-auto h-14 px-8 text-base bg-gold text-black hover:bg-gold-bright font-bold glow-gold-strong transition-all group"
            >
              {t('hero.cta1')}
              <ChevronRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => scrollToSection('performance')}
              className="w-full sm:w-auto h-14 px-8 text-base border-gold/40 text-gold hover:bg-gold/10 hover:border-gold backdrop-blur-sm bg-black/40"
            >
              <Activity className="mr-2 w-5 h-5 text-gold animate-pulse" />
              {t('hero.cta2')}
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto"
          >
            {[
              { label: t('hero.stats.winRate'), value: stats ? `${stats.winRate.toFixed(1)}%` : '--%', color: 'text-gold-bright' },
              { label: t('hero.stats.profit'), value: stats ? `€${Math.round(stats.profitToday).toLocaleString('de-DE')}` : '€--', color: 'text-success' },
              { label: t('hero.stats.active'), value: stats ? stats.activeTrades.toLocaleString('de-DE') : '--', color: 'text-white', icon: <Zap className="w-5 h-5 text-gold animate-pulse" /> },
            ].map((s, i) => (
              <div key={i} className="bg-black/60 backdrop-blur-md border border-gold/20 rounded-xl p-5 flex flex-col items-center justify-center relative overflow-hidden group hover:border-gold/50 transition-colors">
                <div className="absolute inset-0 bg-gradient-to-t from-gold/8 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <span className="text-white/50 text-xs uppercase tracking-[0.18em] mb-2 font-mono">{s.label}</span>
                <span className={`text-3xl font-display font-bold ${s.color} flex items-center gap-2`}>
                  {s.icon}{s.value}
                </span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10">
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-6 h-10 border-2 border-gold/40 rounded-full flex justify-center pt-2"
        >
          <div className="w-1 h-2 bg-gold rounded-full"></div>
        </motion.div>
      </div>
    </section>
  );
};
