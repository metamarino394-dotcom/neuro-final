import React from 'react';
import { motion } from 'framer-motion';
import { useGetAIPulse } from '@workspace/api-client-react';
import { Cpu, Zap, Brain, Activity, Server, Globe2 } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

export const AIPulse = () => {
  const { t } = useI18n();
  const { data } = useGetAIPulse({ query: { refetchInterval: 1800 } as any });

  const items = [
    { icon: Activity, label: t('monitors.dataPoints'), value: data?.dataPointsPerSecond.toLocaleString('en-US') ?? '--', color: 'text-gold' },
    { icon: Zap, label: t('monitors.latency'), value: data ? `${data.latencyMs.toFixed(2)} ms` : '-- ms', color: 'text-success' },
    { icon: Brain, label: t('monitors.models'), value: data?.modelsActive ?? '--', color: 'text-gold' },
    { icon: Server, label: t('monitors.gpus'), value: data?.gpusOnline ?? '--', color: 'text-warning' },
    { icon: Globe2, label: t('monitors.markets'), value: data?.marketsScanned ?? '--', color: 'text-gold' },
    { icon: Cpu, label: t('monitors.signals'), value: data?.signalsGeneratedToday.toLocaleString('en-US') ?? '--', color: 'text-success' },
  ];

  return (
    <div className="bg-black/60 backdrop-blur-sm border border-gold/20 rounded-2xl p-6 h-full flex flex-col">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-display font-bold text-white flex items-center gap-2">
            <Brain className="w-5 h-5 text-gold" />
            {t('monitors.pulseTitle')}
          </h3>
          <p className="text-xs text-white/50 mt-1">{t('monitors.pulseSubtitle')}</p>
        </div>
        <div className="flex items-center gap-2 px-2.5 py-1 rounded-md bg-gold/10 border border-gold/30">
          <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse-gold" />
          <span className="text-[10px] font-mono text-gold">{t('monitors.live')}</span>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-2 gap-3">
        {items.map((item, idx) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="bg-white/[0.02] border border-white/5 rounded-lg p-3 hover:border-gold/30 transition-colors"
          >
            <div className="flex items-center gap-2 text-white/50 mb-1.5">
              <item.icon className="w-3.5 h-3.5" />
              <span className="text-[10px] font-mono uppercase tracking-wider">{item.label}</span>
            </div>
            <div className={`text-xl font-display font-bold tabular-nums ${item.color}`}>{item.value}</div>
          </motion.div>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-gold/10">
        <div className="flex items-center justify-between text-[11px] mb-1.5">
          <span className="text-white/50 font-mono">{t('monitors.cpu')}</span>
          <span className="text-white/80 tabular-nums">{data?.cpuUsage.toFixed(1) ?? '--'}%</span>
        </div>
        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden mb-3">
          <motion.div
            animate={{ width: `${data?.cpuUsage ?? 0}%` }}
            transition={{ duration: 1 }}
            className="h-full bg-gradient-to-r from-gold-deep via-gold to-gold-bright"
          />
        </div>
        <div className="flex items-center justify-between text-[11px] mb-1.5">
          <span className="text-white/50 font-mono">{t('monitors.memory')}</span>
          <span className="text-white/80 tabular-nums">{data?.memoryUsage.toFixed(1) ?? '--'}%</span>
        </div>
        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
          <motion.div
            animate={{ width: `${data?.memoryUsage ?? 0}%` }}
            transition={{ duration: 1 }}
            className="h-full bg-gradient-to-r from-gold-deep via-gold to-gold-bright"
          />
        </div>
      </div>
    </div>
  );
};
