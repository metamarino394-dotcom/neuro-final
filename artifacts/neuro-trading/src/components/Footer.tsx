import React from 'react';
import { Link } from 'wouter';
import { useI18n } from '@/lib/i18n';
import { BrainCircuit, ShieldCheck } from 'lucide-react';
import { useScrollToSection } from '@/lib/use-scroll-to-section';

export const Footer = () => {
  const { t } = useI18n();
  const scrollTo = useScrollToSection();
  const linkBtn = "hover:text-primary transition-colors text-left";

  return (
    <footer className="bg-card border-t border-white/10 pt-16 pb-8">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-6">
              <BrainCircuit className="w-8 h-8 text-primary" />
              <span className="font-display font-bold text-2xl tracking-tight text-white">
                Neuro<span className="text-primary">Trading</span>
              </span>
            </div>
            <p className="text-muted-foreground mb-6 max-w-sm">
              {t('footer.tagline')}
            </p>
            <div className="flex items-center gap-2 px-3 py-2 bg-background rounded-lg border border-white/5 inline-flex">
              <ShieldCheck className="w-5 h-5 text-primary" />
              <span className="text-sm font-medium">{t('footer.bafinReg')}</span>
            </div>
          </div>

          <div>
            <h4 className="font-bold mb-4 text-white">{t('footer.platform')}</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><button type="button" onClick={() => scrollTo('performance')} className={linkBtn}>{t('nav.performance')}</button></li>
              <li><button type="button" onClick={() => scrollTo('pricing')} className={linkBtn}>{t('footer.priceModels')}</button></li>
              <li><button type="button" onClick={() => scrollTo('reviews')} className={linkBtn}>{t('nav.reviews')}</button></li>
              <li><Link href="/advisory" className="hover:text-primary transition-colors">{t('contact.title')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4 text-white">{t('footer.legal')}</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link href="/advisory" className="hover:text-white transition-colors">{t('footer.imprint')}</Link></li>
              <li><Link href="/advisory" className="hover:text-white transition-colors">{t('footer.privacy')}</Link></li>
              <li><Link href="/advisory" className="hover:text-white transition-colors">{t('footer.tos')}</Link></li>
              <li><Link href="/advisory" className="hover:text-white transition-colors">{t('footer.risks')}</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-white/5">
          <p className="text-xs text-muted-foreground leading-relaxed mb-4 text-justify">
            {t('footer.risk')}
          </p>
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-muted-foreground">
              &copy; {new Date().getFullYear()} Neuro Trading AI GmbH. {t('footer.rights')}
            </p>
            <p className="text-xs text-muted-foreground/60 font-mono">{t('footer.regulated')}</p>
          </div>
        </div>
      </div>
    </footer>
  );
};
