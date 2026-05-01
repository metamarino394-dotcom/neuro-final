import React, { useState, useEffect } from 'react';
import { useI18n } from '@/lib/i18n';
import { Link, useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import { BrainCircuit, Globe, ChevronDown, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useScrollToSection } from '@/lib/use-scroll-to-section';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export const Navbar = () => {
  const { t, lang, setLang } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [, navigate] = useLocation();
  const scrollTo = useScrollToSection();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    scrollTo(id);
    setMobileMenuOpen(false);
  };

  const navLinks = [
    { name: t('nav.performance'), id: 'performance' },
    { name: t('nav.monitors'), id: 'monitors' },
    { name: t('nav.signals'), id: 'signals' },
    { name: t('nav.pricing'), id: 'pricing' },
    { name: t('nav.reviews'), id: 'reviews' },
  ];

  const languages: ('DE' | 'EN' | 'IT' | 'FR' | 'SV' | 'ES' | 'UK')[] = ['DE', 'EN', 'IT', 'FR', 'SV', 'ES', 'UK'];

  return (
    <header
      className={`fixed top-9 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-black/85 backdrop-blur-xl border-b border-gold/20 shadow-2xl shadow-black/80'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="container mx-auto px-4 md:px-6 h-20 flex items-center justify-between">
        <Link href="/">
          <div className="flex items-center gap-3 cursor-pointer group">
            <div className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-gold/10 border border-gold/40 group-hover:border-gold/80 transition-colors">
              <BrainCircuit className="w-6 h-6 text-gold" />
              <div className="absolute inset-0 rounded-xl bg-gold/20 blur-md opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-display font-bold text-xl tracking-tight text-white">
                Neuro<span className="gradient-gold-text">Trading</span>
              </span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-gold/70 font-mono mt-0.5">{t('nav.frankfurt')}</span>
            </div>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-7">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => scrollToSection(link.id)}
              className="text-sm font-medium text-white/70 hover:text-gold transition-colors"
            >
              {link.name}
            </button>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-1.5 text-white/70 hover:text-gold hover:bg-gold/10">
                <Globe className="w-4 h-4" />
                <span className="font-mono text-xs">{lang}</span>
                <ChevronDown className="w-3 h-3 opacity-60" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-32 bg-black border-gold/30">
              {languages.map((l) => (
                <DropdownMenuItem
                  key={l}
                  onClick={() => setLang(l)}
                  className={`cursor-pointer font-mono text-xs ${lang === l ? 'bg-gold/20 text-gold' : 'text-white/80'}`}
                >
                  {l}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            onClick={() => navigate('/admin')}
            variant="ghost"
            size="sm"
            className="text-white/70 hover:text-gold hover:bg-gold/10 font-medium hidden lg:inline-flex"
          >
            {t('nav.login')}
          </Button>

          <Button
            onClick={() => navigate('/register')}
            className="bg-gold text-black hover:bg-gold-bright font-semibold glow-gold transition-all"
          >
            {t('nav.start')}
          </Button>
        </div>

        <div className="md:hidden flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-gold">
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden absolute top-20 left-0 right-0 bg-black/95 backdrop-blur-xl border border-gold/30 shadow-2xl p-4 flex flex-col gap-2"
          >
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => scrollToSection(link.id)}
                className="text-left px-4 py-3 text-sm font-medium text-white hover:bg-gold/10 hover:text-gold rounded-md"
              >
                {link.name}
              </button>
            ))}
            <div className="pt-4 mt-2 border-t border-gold/20 flex flex-wrap gap-2">
              {languages.map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={`px-3 py-1.5 rounded-md text-xs font-mono ${lang === l ? 'bg-gold text-black' : 'bg-white/5 text-white/70'}`}
                >
                  {l}
                </button>
              ))}
            </div>
            <Button
              onClick={() => { navigate('/register'); setMobileMenuOpen(false); }}
              className="mt-2 w-full bg-gold text-black font-semibold"
            >
              {t('nav.start')}
            </Button>
            <Button
              onClick={() => { navigate('/admin'); setMobileMenuOpen(false); }}
              variant="outline"
              className="w-full border-gold/40 text-gold hover:bg-gold/10"
            >
              {t('nav.login')}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
