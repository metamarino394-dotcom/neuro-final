import React from 'react';
import { motion } from 'framer-motion';
import { useI18n } from '@/lib/i18n';
import { useGetPerformanceData, useGetAISignals } from '@workspace/api-client-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowUpRight, ArrowDownRight, Minus, TrendingUp, Cpu } from 'lucide-react';

export const AIPerformanceChart = () => {
  const { t } = useI18n();
  const { data: performanceData, isLoading: perfLoading } = useGetPerformanceData();
  const { data: signalsData, isLoading: signalsLoading } = useGetAISignals();

  return (
    <section id="performance" className="py-24 bg-background relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 blur-[150px] rounded-full pointer-events-none"></div>
      
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="mb-16 text-center max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-display font-bold mb-4">{t('performance.title')}</h2>
          <p className="text-muted-foreground text-lg">{t('performance.subtitle')}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Chart Section */}
          <div className="lg:col-span-2 bg-card/40 backdrop-blur-md border border-white/10 rounded-2xl p-6 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-transparent"></div>
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <TrendingUp className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-xl">Neuro AI Return</h3>
                  <p className="text-sm text-muted-foreground">Past 12 Months</p>
                </div>
              </div>
              {performanceData && (
                <div className="text-right">
                  <p className="text-3xl font-display font-bold text-green-400">+{performanceData.totalReturn}%</p>
                  <p className="text-sm text-muted-foreground">Total Return</p>
                </div>
              )}
            </div>

            <div className="h-[400px] w-full">
              {perfLoading ? (
                <Skeleton className="w-full h-full rounded-xl opacity-20" />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={performanceData?.data || []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis 
                      dataKey="month" 
                      stroke="rgba(255,255,255,0.3)" 
                      tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }} 
                      axisLine={false} 
                      tickLine={false}
                    />
                    <YAxis 
                      stroke="rgba(255,255,255,0.3)" 
                      tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(value) => `${value}%`}
                    />
                    <Tooltip
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }}
                      itemStyle={{ color: 'white' }}
                      formatter={(value: number) => [`${value}%`, 'Return']}
                    />
                    <ReferenceLine y={0} stroke="rgba(255,255,255,0.1)" />
                    <Area 
                      type="monotone" 
                      dataKey="profit" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#colorProfit)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Signals Section */}
          <div className="bg-card/40 backdrop-blur-md border border-white/10 rounded-2xl p-6 flex flex-col relative overflow-hidden">
            <div className="absolute top-0 right-0 w-full h-1 bg-gradient-to-l from-gold to-transparent"></div>
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-gold/10 rounded-lg relative">
                <Cpu className="w-6 h-6 text-gold" />
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-gold animate-ping"></span>
              </div>
              <h3 className="font-bold text-xl">{t('performance.signalsTitle')}</h3>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 space-y-3">
              {signalsLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="w-full h-16 rounded-lg opacity-20" />
                ))
              ) : (
                signalsData?.signals.map((signal, index) => (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    key={signal.id} 
                    className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors"
                  >
                    <div>
                      <div className="font-bold text-white mb-1">{signal.asset}</div>
                      <div className="text-xs text-muted-foreground flex items-center gap-1">
                        {t('performance.confidence')}: <span className="text-gold">{signal.confidence}%</span>
                      </div>
                    </div>
                    <div className="text-right">
                      {signal.action === 'BUY' && (
                        <div className="flex items-center justify-end gap-1 text-green-400 font-bold text-sm">
                          <ArrowUpRight className="w-4 h-4" />
                          {t('performance.buy')}
                        </div>
                      )}
                      {signal.action === 'SELL' && (
                        <div className="flex items-center justify-end gap-1 text-destructive font-bold text-sm">
                          <ArrowDownRight className="w-4 h-4" />
                          {t('performance.sell')}
                        </div>
                      )}
                      {signal.action === 'HOLD' && (
                        <div className="flex items-center justify-end gap-1 text-yellow-400 font-bold text-sm">
                          <Minus className="w-4 h-4" />
                          {t('performance.hold')}
                        </div>
                      )}
                      <div className="text-xs text-muted-foreground mt-1">
                        Tgt: {signal.targetPrice}
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
