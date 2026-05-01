import React, { useEffect, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { useI18n } from '@/lib/i18n';
import { useGetPlatformStats } from '@workspace/api-client-react';
import { Users, Euro, Activity, Globe2 } from 'lucide-react';

const CountUp = ({ end, suffix = '', prefix = '', duration = 2 }: { end: number, suffix?: string, prefix?: string, duration?: number }) => {
  const [count, setCount] = useState(0);
  const ref = React.useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  useEffect(() => {
    if (isInView) {
      let start = 0;
      const increment = end / (duration * 60); // 60fps
      const timer = setInterval(() => {
        start += increment;
        if (start >= end) {
          setCount(end);
          clearInterval(timer);
        } else {
          setCount(Math.floor(start));
        }
      }, 1000 / 60);
      return () => clearInterval(timer);
    }
    return undefined;
  }, [isInView, end, duration]);

  return (
    <span ref={ref} className="text-4xl md:text-5xl font-display font-bold text-white">
      {prefix}{count.toLocaleString('de-DE')}{suffix}
    </span>
  );
};

export const LiveStatsBar = () => {
  const { t } = useI18n();
  const { data: stats } = useGetPlatformStats();

  if (!stats) return null;

  const statItems = [
    {
      icon: <Users className="w-8 h-8 text-primary" />,
      value: stats.totalUsers,
      label: t('stats.users'),
      suffix: '+'
    },
    {
      icon: <Euro className="w-8 h-8 text-green-400" />,
      value: Math.floor(stats.totalProfitGenerated / 1000000), // in millions
      label: t('stats.profit'),
      prefix: '€',
      suffix: 'M+'
    },
    {
      icon: <Activity className="w-8 h-8 text-primary" />,
      value: stats.averageWinRate,
      label: t('stats.winrate'),
      suffix: '%'
    },
    {
      icon: <Globe2 className="w-8 h-8 text-primary" />,
      value: stats.countriesServed,
      label: t('stats.countries'),
    }
  ];

  return (
    <section className="py-20 bg-card border-y border-white/5 relative overflow-hidden">
      {/* Decorative gradient */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[300px] bg-primary/5 blur-[120px] rounded-full pointer-events-none"></div>
      
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
          {statItems.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.6 }}
              className="flex flex-col items-center text-center space-y-4"
            >
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 mb-2">
                {item.icon}
              </div>
              <CountUp end={item.value} prefix={item.prefix} suffix={item.suffix} />
              <p className="text-sm md:text-base text-muted-foreground uppercase tracking-widest font-medium">
                {item.label}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
