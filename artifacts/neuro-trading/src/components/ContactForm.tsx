import React, { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useI18n } from '@/lib/i18n';
import { useSubmitContact } from '@workspace/api-client-react';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface CountriesMap { DE: string; AT: string; CH: string; OTHER: string }

export const ContactForm = () => {
  const { t, tObj } = useI18n();
  const submitContact = useSubmitContact();
  const [success, setSuccess] = React.useState(false);

  const countries = tObj<CountriesMap>('contact.countries');

  const formSchema = useMemo(() => z.object({
    firstName: z.string().min(2, { message: t('contact.validation.firstName') }),
    lastName: z.string().min(2, { message: t('contact.validation.lastName') }),
    email: z.string().email({ message: t('contact.validation.email') }),
    phone: z.string().optional(),
    country: z.string().min(1, { message: t('contact.validation.country') }),
    investmentAmount: z.string().optional(),
    message: z.string().optional(),
  }), [t]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: '', lastName: '', email: '', phone: '', country: '', investmentAmount: '', message: '',
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    submitContact.mutate({ data: values }, {
      onSuccess: () => setSuccess(true),
    });
  };

  return (
    <section id="contact" className="py-24 bg-background relative">
      <div className="container mx-auto px-4 md:px-6 max-w-4xl">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-display font-bold mb-4">{t('contact.title')}</h2>
        </div>

        <div className="bg-card border border-white/10 rounded-3xl p-8 md:p-12 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary/10 to-transparent pointer-events-none"></div>

          {success ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center text-center py-12"
            >
              <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mb-6">
                <CheckCircle2 className="w-10 h-10 text-green-500" />
              </div>
              <h3 className="text-2xl font-bold mb-4">{t('contact.successTitle')}</h3>
              <p className="text-muted-foreground">{t('contact.success')}</p>
              <Button
                className="mt-8"
                variant="outline"
                onClick={() => { setSuccess(false); form.reset(); }}
              >
                {t('contact.newRequest')}
              </Button>
            </motion.div>
          ) : (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField control={form.control} name="firstName" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('contact.firstName')}</FormLabel>
                      <FormControl><Input className="bg-background/50 border-white/10 focus-visible:ring-primary" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="lastName" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('contact.lastName')}</FormLabel>
                      <FormControl><Input className="bg-background/50 border-white/10 focus-visible:ring-primary" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField control={form.control} name="email" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('contact.email')}</FormLabel>
                      <FormControl><Input type="email" className="bg-background/50 border-white/10 focus-visible:ring-primary" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="phone" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('contact.phone')}</FormLabel>
                      <FormControl><Input type="tel" className="bg-background/50 border-white/10 focus-visible:ring-primary" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField control={form.control} name="country" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('contact.country')}</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-background/50 border-white/10 focus:ring-primary">
                            <SelectValue placeholder={t('contact.selectPlaceholder')} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-card border-white/10">
                          <SelectItem value="DE">{countries?.DE ?? 'Deutschland'}</SelectItem>
                          <SelectItem value="AT">{countries?.AT ?? 'Österreich'}</SelectItem>
                          <SelectItem value="CH">{countries?.CH ?? 'Schweiz'}</SelectItem>
                          <SelectItem value="OTHER">{countries?.OTHER ?? 'Andere'}</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="investmentAmount" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('contact.amount')}</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-background/50 border-white/10 focus:ring-primary">
                            <SelectValue placeholder={t('contact.selectPlaceholder')} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-card border-white/10">
                          <SelectItem value="250-1000">250 € - 1.000 €</SelectItem>
                          <SelectItem value="1000-5000">1.000 € - 5.000 €</SelectItem>
                          <SelectItem value="5000-25000">5.000 € - 25.000 €</SelectItem>
                          <SelectItem value="25000+">&gt; 25.000 €</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>

                <FormField control={form.control} name="message" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('contact.message')}</FormLabel>
                    <FormControl>
                      <Textarea className="min-h-[100px] bg-background/50 border-white/10 focus-visible:ring-primary resize-none" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <Button
                  type="submit"
                  size="lg"
                  className="w-full h-14 text-lg font-bold bg-primary text-primary-foreground hover:bg-primary/90 shadow-[0_0_20px_hsl(45_92%_55%/0.5)] transition-all"
                  disabled={submitContact.isPending}
                >
                  {submitContact.isPending && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                  {t('contact.submit')}
                </Button>
              </form>
            </Form>
          )}
        </div>
      </div>
    </section>
  );
};
