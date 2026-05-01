import React from 'react';
import { motion } from 'framer-motion';
import { useI18n } from '@/lib/i18n';
import { useLocation } from 'wouter';
import { Check, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const Pricing = () => {
  const { t, tArr } = useI18n();
  const [, navigate] = useLocation();

  const scrollToContact = () => {
    navigate('/register');
  };

  const plans = [
    { name: t('pricing.starter'), price: '99', popular: false, features: tArr('pricing.starterFeatures') },
    { name: t('pricing.pro'), price: '299', popular: true, features: tArr('pricing.proFeatures') },
    { name: t('pricing.elite'), price: '799', popular: false, features: tArr('pricing.eliteFeatures') },
  ];

  return (
    <section id="pricing" className="py-24 bg-background relative overflow-hidden">
      <div className="absolute right-0 bottom-0 w-[500px] h-[500px] bg-primary/5 blur-[150px] rounded-full pointer-events-none"></div>

      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="text-center mb-20">
          <h2 className="text-3xl md:text-5xl font-display font-bold mb-4">{t('pricing.title')}</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {plans.map((plan, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className={`relative rounded-3xl p-8 flex flex-col ${
                plan.popular 
                  ? 'bg-card border-2 border-primary shadow-[0_0_30px_hsl(45 92% 55% / 0.25)] transform md:-translate-y-4' 
                  : 'bg-card/50 border border-white/10'
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-primary text-background text-xs font-bold uppercase tracking-widest rounded-full flex items-center gap-1 shadow-lg shadow-primary/30">
                  <Zap className="w-3 h-3 fill-current" /> {t('pricing.popular')}
                </div>
              )}

              <div className="mb-8">
                <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-display font-bold">€{plan.price}</span>
                  <span className="text-muted-foreground">{t('pricing.month')}</span>
                </div>
              </div>

              <ul className="flex-1 space-y-4 mb-8">
                {plan.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <Check className={`w-5 h-5 shrink-0 ${plan.popular ? 'text-primary' : 'text-muted-foreground'}`} />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button 
                onClick={scrollToContact}
                size="lg" 
                variant={plan.popular ? 'default' : 'outline'}
                className={`w-full font-bold h-12 ${
                  plan.popular 
                    ? 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_15px_hsl(45 92% 55% / 0.4)]' 
                    : 'border-white/20 hover:bg-white/10'
                }`}
              >
                {t('nav.start')}
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
