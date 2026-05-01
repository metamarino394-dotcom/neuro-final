import React from 'react';
import { motion } from 'framer-motion';
import { useI18n } from '@/lib/i18n';
import { useGetReviews } from '@workspace/api-client-react';
import { Star, CheckCircle2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

export const Reviews = () => {
  const { t } = useI18n();
  const { data: reviewsData, isLoading } = useGetReviews();

  return (
    <section id="reviews" className="py-24 bg-card border-y border-white/5">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-display font-bold mb-4">{t('reviews.title')}</h2>
          {reviewsData && (
            <div className="flex items-center justify-center gap-2 mt-4">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className="w-6 h-6 text-yellow-400 fill-yellow-400" />
                ))}
              </div>
              <span className="text-2xl font-bold ml-2">{reviewsData.averageRating}</span>
              <span className="text-muted-foreground">({reviewsData.totalReviews} Reviews)</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="w-full h-64 rounded-2xl opacity-20" />
            ))
          ) : (
            reviewsData?.reviews.map((review, i) => (
              <motion.div
                key={review.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="bg-background border border-white/10 rounded-2xl p-6 flex flex-col hover:border-primary/30 transition-colors shadow-lg"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="w-12 h-12 border border-white/10">
                      <AvatarFallback className="bg-primary/10 text-primary font-bold">
                        {review.avatarInitials}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-bold text-white flex items-center gap-1">
                        {review.name}
                        {review.verified && <CheckCircle2 className="w-4 h-4 text-primary" />}
                      </div>
                      <div className="text-xs text-muted-foreground">{review.city}, {review.country}</div>
                    </div>
                  </div>
                  <div className="flex">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star 
                        key={idx} 
                        className={`w-4 h-4 ${idx < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-white/20'}`} 
                      />
                    ))}
                  </div>
                </div>

                <p className="text-muted-foreground mb-6 flex-1 italic">"{review.text}"</p>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
                  <div>
                    <div className="text-xs text-muted-foreground mb-1">{t('reviews.profit')}</div>
                    <div className="font-bold text-green-400">€{review.profitMade.toLocaleString('de-DE')}</div>
                  </div>
                  <div>
                    <div className="text-xs text-muted-foreground mb-1">{t('reviews.months')}</div>
                    <div className="font-bold text-white">{review.monthsUsing}</div>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </section>
  );
};
