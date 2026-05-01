import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation, Link } from 'wouter';
import { ChevronLeft, ChevronRight, ShieldCheck, BrainCircuit, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useStartRegistration } from '@workspace/api-client-react';
import { useI18n } from '@/lib/i18n';

interface FormState {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  country: string;
  password: string;
  dateOfBirth: string;
  city: string;
  address: string;
  postalCode: string;
  investmentAmount: string;
  consent: boolean;
}

const initial: FormState = {
  firstName: '', lastName: '', email: '', phone: '', country: 'Deutschland',
  password: '', dateOfBirth: '', city: '', address: '', postalCode: '',
  investmentAmount: '', consent: false,
};

const countries = ['Deutschland', 'Österreich', 'Schweiz', 'Italien', 'Frankreich', 'Spanien', 'Schweden', 'United Kingdom', 'Belgien', 'Niederlande', 'Portugal', 'Polen'];

export default function Register() {
  const { t, tArr } = useI18n();
  const [, navigate] = useLocation();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(initial);
  const [error, setError] = useState<string | null>(null);

  const startReg = useStartRegistration();

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
  };

  const validateStep = (s: number): string | null => {
    if (s === 0) {
      if (!form.firstName || form.firstName.length < 2) return t('register.formError');
      if (!form.lastName || form.lastName.length < 2) return t('register.formError');
      if (!form.email || !/^\S+@\S+\.\S+$/.test(form.email)) return t('register.formError');
      if (!form.phone || form.phone.length < 5) return t('register.formError');
      if (!form.country) return t('register.formError');
      if (!form.password || form.password.length < 8) return t('register.formError');
    }
    if (s === 1) {
      if (!form.dateOfBirth || !form.city || !form.address || !form.postalCode || !form.investmentAmount) {
        return t('register.formError');
      }
    }
    if (s === 2) {
      if (!form.consent) return t('register.consentRequired');
    }
    return null;
  };

  const next = () => {
    const e = validateStep(step);
    if (e) { setError(e); return; }
    setError(null);
    setStep((s) => Math.min(2, s + 1));
  };
  const back = () => {
    setError(null);
    if (step === 0) {
      navigate('/');
      return;
    }
    setStep((s) => Math.max(0, s - 1));
  };

  const submit = async () => {
    const e = validateStep(2);
    if (e) { setError(e); return; }
    setError(null);

    try {
      const result = await startReg.mutateAsync({
        data: {
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          phone: form.phone,
          country: form.country,
          password: form.password,
          dateOfBirth: form.dateOfBirth,
          city: form.city,
          address: form.address,
          postalCode: form.postalCode,
          investmentAmount: form.investmentAmount,
        },
      });
      navigate(`/kyc/${result.kycToken}`);
    } catch (err: any) {
      const status = err?.response?.status ?? err?.status;
      if (status === 409) {
        setError(t('register.emailExists'));
      } else {
        setError(t('register.formError'));
      }
    }
  };

  const stepLabels = [t('register.step1'), t('register.step2'), t('register.step3')];

  return (
    <div className="min-h-screen bg-background text-foreground dark relative overflow-hidden">
      <div className="absolute inset-0 grid-pattern-gold opacity-30 pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gold/10 blur-[120px] rounded-full pointer-events-none" />

      <div className="relative container mx-auto px-4 py-8 max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <Link href="/">
            <div className="inline-flex items-center gap-2 cursor-pointer group">
              <div className="w-10 h-10 rounded-xl bg-gold/10 border border-gold/40 flex items-center justify-center group-hover:bg-gold/20 transition-colors">
                <BrainCircuit className="w-5 h-5 text-gold" />
              </div>
              <span className="font-display font-bold text-xl text-white">
                Neuro<span className="gradient-gold-text">Trading</span>
              </span>
            </div>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-gold transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            {t('register.backHome')}
          </Link>
        </div>

        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-3">{t('register.title')}</h1>
          <p className="text-white/60">{t('register.subtitle')}</p>
        </div>

        {/* Progress */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-3">
            {stepLabels.map((label, i) => (
              <div key={i} className="flex flex-col items-center flex-1 relative">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm border-2 transition-all ${
                    i < step
                      ? 'bg-gold text-black border-gold'
                      : i === step
                      ? 'bg-black text-gold border-gold glow-gold'
                      : 'bg-black text-white/40 border-white/20'
                  }`}
                >
                  {i < step ? <CheckCircle2 className="w-5 h-5" /> : i + 1}
                </div>
                <span className={`text-xs mt-2 font-mono uppercase tracking-wider text-center ${i === step ? 'text-gold' : 'text-white/40'}`}>
                  {label}
                </span>
                {i < stepLabels.length - 1 && (
                  <div className={`absolute top-5 left-1/2 w-full h-0.5 ${i < step ? 'bg-gold' : 'bg-white/10'}`} />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-black/60 backdrop-blur-sm border border-gold/20 rounded-2xl p-6 md:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              {step === 0 && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <Field label={t('register.firstName')} value={form.firstName} onChange={(v) => update('firstName', v)} />
                    <Field label={t('register.lastName')} value={form.lastName} onChange={(v) => update('lastName', v)} />
                  </div>
                  <Field label={t('register.email')} type="email" value={form.email} onChange={(v) => update('email', v)} />
                  <div className="grid grid-cols-2 gap-4">
                    <Field label={t('register.phone')} value={form.phone} onChange={(v) => update('phone', v)} />
                    <SelectField label={t('register.country')} value={form.country} options={countries} onChange={(v) => update('country', v)} />
                  </div>
                  <Field
                    label={t('register.password')}
                    type="password"
                    value={form.password}
                    onChange={(v) => update('password', v)}
                    hint={t('register.passwordHint')}
                  />
                </>
              )}

              {step === 1 && (
                <>
                  <Field label={t('register.dateOfBirth')} type="date" value={form.dateOfBirth} onChange={(v) => update('dateOfBirth', v)} />
                  <Field label={t('register.address')} value={form.address} onChange={(v) => update('address', v)} />
                  <div className="grid grid-cols-2 gap-4">
                    <Field label={t('register.postalCode')} value={form.postalCode} onChange={(v) => update('postalCode', v)} />
                    <Field label={t('register.city')} value={form.city} onChange={(v) => update('city', v)} />
                  </div>
                  <SelectField
                    label={t('register.investmentAmount')}
                    value={form.investmentAmount}
                    options={['', ...tArr('register.investmentRanges')]}
                    placeholder={t('register.investmentSelect')}
                    onChange={(v) => update('investmentAmount', v)}
                  />
                </>
              )}

              {step === 2 && (
                <>
                  <div className="bg-gold/5 border border-gold/30 rounded-xl p-5 space-y-3">
                    <div className="flex items-start gap-3">
                      <ShieldCheck className="w-6 h-6 text-gold flex-shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-display font-bold text-white mb-1">{t('kyc.readyTitle')}</h3>
                        <p className="text-sm text-white/70 leading-relaxed">{t('kyc.readyDesc')}</p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm text-white/70">
                    <Summary label={t('register.firstName')} value={form.firstName} />
                    <Summary label={t('register.lastName')} value={form.lastName} />
                    <Summary label={t('register.email')} value={form.email} />
                    <Summary label={t('register.country')} value={form.country} />
                    <Summary label={t('register.investmentAmount')} value={form.investmentAmount} />
                  </div>
                  <label className="flex items-start gap-3 mt-4 cursor-pointer p-3 rounded-lg hover:bg-white/5">
                    <input
                      type="checkbox"
                      checked={form.consent}
                      onChange={(e) => update('consent', e.target.checked)}
                      className="mt-1 w-4 h-4 rounded border-gold/40 bg-black accent-gold"
                    />
                    <span className="text-xs text-white/70 leading-relaxed">{t('register.consent')}</span>
                  </label>
                </>
              )}
            </motion.div>
          </AnimatePresence>

          {error && (
            <div className="mt-4 flex items-center gap-2 text-sm text-destructive bg-destructive/10 border border-destructive/30 rounded-lg p-3">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-between mt-6 pt-4 border-t border-gold/10">
            <Button
              variant="ghost"
              onClick={back}
              className="text-white/60 hover:text-white"
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              {step === 0 ? t('register.backHome') : t('register.back')}
            </Button>
            {step < 2 ? (
              <Button onClick={next} className="bg-gold text-black hover:bg-gold-bright font-semibold glow-gold">
                {t('register.next')}
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            ) : (
              <Button
                onClick={submit}
                disabled={startReg.isPending}
                className="bg-gold text-black hover:bg-gold-bright font-semibold glow-gold-strong"
              >
                {startReg.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {t('register.submit')}
              </Button>
            )}
          </div>
        </div>

        <div className="text-center mt-6 text-xs text-white/40 font-mono">
          BaFin Reguliert · ISO 27001 · SSL 256-bit
        </div>
      </div>
    </div>
  );
}

const Field = ({ label, value, onChange, type = 'text', hint }: { label: string; value: string; onChange: (v: string) => void; type?: string; hint?: string }) => (
  <div>
    <label className="block text-xs font-mono uppercase tracking-wider text-white/60 mb-1.5">{label}</label>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full bg-white/5 border border-gold/20 focus:border-gold focus:bg-white/10 rounded-lg px-4 py-2.5 text-white outline-none transition-colors"
    />
    {hint && <p className="text-xs text-white/40 mt-1">{hint}</p>}
  </div>
);

const SelectField = ({ label, value, options, onChange, placeholder }: { label: string; value: string; options: string[]; onChange: (v: string) => void; placeholder?: string }) => (
  <div>
    <label className="block text-xs font-mono uppercase tracking-wider text-white/60 mb-1.5">{label}</label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full bg-white/5 border border-gold/20 focus:border-gold focus:bg-white/10 rounded-lg px-4 py-2.5 text-white outline-none transition-colors"
    >
      {options.map((o) => (
        <option key={o} value={o} className="bg-black">{o || placeholder || ''}</option>
      ))}
    </select>
  </div>
);

const Summary = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-center justify-between py-1.5 border-b border-white/5">
    <span className="text-xs text-white/50 font-mono uppercase tracking-wider">{label}</span>
    <span className="text-sm text-white font-medium">{value || '—'}</span>
  </div>
);
