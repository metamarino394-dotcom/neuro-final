import React from 'react';
import { motion } from 'framer-motion';
import { useI18n } from '@/lib/i18n';
import { Search, Brain, Zap, LineChart } from 'lucide-react';

export const HowItWorks = () => {
  const { t } = useI18n();

  const steps = [
    {
      icon: <Search className="w-8 h-8 text-primary" />,
      title: t('howItWorks.step1'),
      desc: t('howItWorks.step1Desc')
    },
    {
      icon: <Brain className="w-8 h-8 text-gold" />,
      title: t('howItWorks.step2'),
      desc: t('howItWorks.step2Desc')
    },
    {
      icon: <Zap className="w-8 h-8 text-yellow-400" />,
      title: t('howItWorks.step3'),
      desc: t('howItWorks.step3Desc')
    },
    {
      icon: <LineChart className="w-8 h-8 text-green-400" />,
      title: t('howItWorks.step4'),
      desc: t('howItWorks.step4Desc')
    }
  ];

  return (
    <section className="py-24 bg-background relative overflow-hidden">
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="text-center mb-20">
          <h2 className="text-3xl md:text-5xl font-display font-bold mb-4">{t('howItWorks.title')}</h2>
        </div>

        <div className="relative">
          {/* Connecting Line (Desktop) */}
          <div className="hidden md:block absolute top-12 left-0 w-full h-[2px] bg-white/10 z-0"></div>
          <div className="hidden md:block absolute top-12 left-0 w-full h-[2px] bg-primary z-0 origin-left scale-x-0 animate-[scaleX_2s_ease-in-out_infinite_alternate]"></div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative z-10">
            {steps.map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2, duration: 0.6 }}
                className="flex flex-col items-center text-center relative"
              >
                <div className="w-24 h-24 rounded-full bg-card border-2 border-white/10 flex items-center justify-center mb-6 relative group shadow-[0_0_15px_rgba(0,0,0,0.5)]">
                  <div className="absolute inset-0 rounded-full bg-primary/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  {step.icon}
                  <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-primary text-background font-bold flex items-center justify-center text-sm">
                    {i + 1}
                  </div>
                </div>
                <h3 className="text-xl font-bold mb-3">{step.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
