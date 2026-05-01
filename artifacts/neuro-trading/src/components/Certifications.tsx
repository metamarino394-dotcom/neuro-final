import React from 'react';
import { motion } from 'framer-motion';
import { useI18n } from '@/lib/i18n';
import { Shield, Lock, FileCheck, CheckCircle } from 'lucide-react';

export const Certifications = () => {
  const { t } = useI18n();

  const certs = [
    {
      icon: <Shield className="w-10 h-10 text-primary" />,
      title: t('compliance.bafin'),
      desc: t('compliance.bafinDesc')
    },
    {
      icon: <FileCheck className="w-10 h-10 text-primary" />,
      title: t('compliance.mifid'),
      desc: t('compliance.mifidDesc')
    },
    {
      icon: <Lock className="w-10 h-10 text-primary" />,
      title: t('compliance.ssl'),
      desc: t('compliance.sslDesc')
    },
    {
      icon: <CheckCircle className="w-10 h-10 text-primary" />,
      title: 'ISO 27001',
      desc: t('compliance.iso')
    }
  ];

  return (
    <section className="py-24 bg-card border-y border-white/5">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-display font-bold mb-4">{t('compliance.title')}</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {certs.map((cert, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="p-6 rounded-2xl bg-background/50 border border-white/5 hover:border-primary/30 transition-colors group"
            >
              <div className="mb-6 p-4 rounded-xl bg-primary/5 inline-block group-hover:bg-primary/10 transition-colors">
                {cert.icon}
              </div>
              <h3 className="text-xl font-bold mb-3">{cert.title}</h3>
              <p className="text-muted-foreground text-sm">{cert.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
