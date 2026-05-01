import React from 'react';
import { Link } from 'wouter';
import { ChevronLeft } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { LiveCounterBar } from '@/components/LiveCounterBar';
import { Footer } from '@/components/Footer';
import { ContactForm } from '@/components/ContactForm';
import { useI18n } from '@/lib/i18n';

const BACK_LABEL: Record<string, string> = {
  DE: 'Zurück zur Startseite',
  EN: 'Back to home',
  IT: 'Torna alla home',
  FR: "Retour à l'accueil",
  SV: 'Tillbaka till startsidan',
  ES: 'Volver al inicio',
  UK: 'Повернутися на головну',
};

export default function Advisory() {
  const { lang } = useI18n();

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-gold/30 selection:text-gold dark">
      <LiveCounterBar />
      <Navbar />

      <main className="pt-32 md:pt-40">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-gold transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            {BACK_LABEL[lang] ?? BACK_LABEL.DE}
          </Link>
        </div>

        <ContactForm />
      </main>

      <Footer />
    </div>
  );
}
