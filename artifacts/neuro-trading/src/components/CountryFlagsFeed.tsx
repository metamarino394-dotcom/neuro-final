import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, X } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

const POOL = [
  { flag: '🇩🇪', name: 'Marcus', city: 'München', plan: 'Pro' },
  { flag: '🇦🇹', name: 'Lena', city: 'Wien', plan: 'Elite' },
  { flag: '🇨🇭', name: 'David', city: 'Zürich', plan: 'Pro' },
  { flag: '🇩🇪', name: 'Sophie', city: 'Berlin', plan: 'Starter' },
  { flag: '🇮🇹', name: 'Marco', city: 'Milano', plan: 'Pro' },
  { flag: '🇫🇷', name: 'Camille', city: 'Paris', plan: 'Elite' },
  { flag: '🇪🇸', name: 'Diego', city: 'Madrid', plan: 'Pro' },
  { flag: '🇸🇪', name: 'Erik', city: 'Stockholm', plan: 'Pro' },
  { flag: '🇩🇪', name: 'Anna', city: 'Hamburg', plan: 'Elite' },
  { flag: '🇳🇱', name: 'Lars', city: 'Amsterdam', plan: 'Pro' },
  { flag: '🇩🇪', name: 'Stefan', city: 'Frankfurt', plan: 'Elite' },
  { flag: '🇧🇪', name: 'Julien', city: 'Brüssel', plan: 'Starter' },
  { flag: '🇩🇪', name: 'Klaus', city: 'Köln', plan: 'Pro' },
  { flag: '🇦🇹', name: 'Petra', city: 'Salzburg', plan: 'Pro' },
  { flag: '🇨🇭', name: 'Markus', city: 'Genf', plan: 'Elite' },
];

export const CountryFlagsFeed = () => {
  const { t } = useI18n();
  const [current, setCurrent] = useState<typeof POOL[0] | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (dismissed) return;
    let timeoutId: ReturnType<typeof setTimeout>;

    const showOne = () => {
      setCurrent(POOL[Math.floor(Math.random() * POOL.length)]);
      timeoutId = setTimeout(() => {
        setCurrent(null);
        timeoutId = setTimeout(showOne, 5000);
      }, 6500);
    };

    timeoutId = setTimeout(showOne, 8000);
    return () => clearTimeout(timeoutId);
  }, [dismissed]);

  if (dismissed) return null;

  return (
    <div className="fixed bottom-24 left-4 z-40 max-w-[300px] pointer-events-none">
      <AnimatePresence>
        {current && (
          <motion.div
            initial={{ opacity: 0, x: -50, y: 20 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, x: -30, scale: 0.9 }}
            transition={{ duration: 0.4 }}
            className="bg-black/95 backdrop-blur-md border border-gold/30 rounded-xl shadow-2xl shadow-gold/10 p-3 pr-8 pointer-events-auto relative"
          >
            <button
              onClick={() => setDismissed(true)}
              className="absolute top-1.5 right-1.5 text-white/30 hover:text-white/70 transition-colors"
              aria-label="dismiss"
            >
              <X className="w-3 h-3" />
            </button>
            <div className="flex items-start gap-2.5">
              <div className="text-2xl leading-none mt-0.5">{current.flag}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 text-xs">
                  <CheckCircle2 className="w-3 h-3 text-success shrink-0" />
                  <span className="text-white font-bold truncate">{current.name}</span>
                  <span className="text-white/50 text-[10px] truncate">· {current.city}</span>
                </div>
                <div className="text-[11px] text-white/60 mt-0.5">
                  {t('countryFeed.opened')}{' '}
                  <span className="text-gold font-bold">{current.plan}</span>{' '}
                  {t('countryFeed.account')}
                </div>
                <div className="text-[10px] font-mono text-white/30 mt-1 uppercase tracking-wider">
                  {t('countryFeed.justNow')}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
