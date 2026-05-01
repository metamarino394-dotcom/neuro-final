import React from 'react';
import { motion } from 'framer-motion';
import { useI18n } from '@/lib/i18n';
import { useGetPortfolioGrowth } from '@workspace/api-client-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';
import { Wallet } from 'lucide-react';

export const PortfolioSimulation = () => {
  const { t } = useI18n();
  const { data: growthData, isLoading } = useGetPortfolioGrowth();

  return (
    <section className="py-24 bg-card border-y border-white/5 relative">
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-primary/5 blur-[150px] rounded-full pointer-events-none"></div>
      
      <div className="container mx-auto px-4 md:px-6 relative z-10">
        <div className="flex flex-col md:flex-row gap-12 items-center">
          <div className="w-full md:w-1/3">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 mb-6">
                <Wallet className="w-6 h-6 text-primary" />
              </div>
              <h2 className="text-3xl md:text-5xl font-display font-bold mb-4">{t('portfolio.title')}</h2>
              <p className="text-muted-foreground text-lg mb-8">{t('portfolio.subtitle')}</p>
              
              {growthData && (
                <div className="space-y-6">
                  <div className="p-5 rounded-xl bg-white/5 border border-white/10 relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="text-sm text-muted-foreground mb-1">{t('portfolio.initial')}</div>
                    <div className="text-2xl font-bold">€{growthData.initialInvestment.toLocaleString('de-DE')}</div>
                  </div>
                  <div className="p-5 rounded-xl bg-primary/10 border border-primary/20 relative overflow-hidden group">
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="text-sm text-primary mb-1">{t('portfolio.current')}</div>
                    <div className="text-4xl font-display font-bold text-white">€{growthData.currentValue.toLocaleString('de-DE')}</div>
                    <div className="mt-2 text-green-400 font-bold flex items-center gap-1">
                      +{growthData.totalReturn}% {t('portfolio.allTime')}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </div>

          <div className="w-full md:w-2/3 h-[500px]">
            {isLoading ? (
              <Skeleton className="w-full h-full rounded-2xl opacity-20" />
            ) : (
              <div className="w-full h-full bg-background/50 backdrop-blur-md border border-white/10 rounded-2xl p-6">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={growthData?.data || []} margin={{ top: 20, right: 20, left: 20, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis 
                      dataKey="day" 
                      stroke="rgba(255,255,255,0.3)" 
                      tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }} 
                      axisLine={false} 
                      tickLine={false}
                      tickFormatter={(val) => `${t('portfolio.day')} ${val}`}
                    />
                    <YAxis 
                      stroke="rgba(255,255,255,0.3)" 
                      tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(val) => `€${(val/1000).toFixed(0)}k`}
                    />
                    <Tooltip
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }}
                      itemStyle={{ color: 'white' }}
                      formatter={(value: number, name: string) => [
                        `€${value.toLocaleString('de-DE')}`, 
                        name === 'value' ? t('portfolio.neuro') : t('portfolio.benchmark')
                      ]}
                      labelFormatter={(label) => `${t('portfolio.day')} ${label}`}
                    />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} />
                    <Line 
                      type="monotone" 
                      dataKey="value" 
                      name="Neuro Trading AI"
                      stroke="hsl(var(--primary))" 
                      strokeWidth={4}
                      dot={false}
                      activeDot={{ r: 8, fill: 'hsl(var(--primary))' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="benchmark" 
                      name="DAX Benchmark"
                      stroke="rgba(255,255,255,0.2)" 
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
