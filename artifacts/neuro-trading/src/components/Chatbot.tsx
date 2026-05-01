import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'wouter';
import { MessageCircle, X, Send, Sparkles, BrainCircuit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/lib/i18n';

interface ChatMsg {
  role: 'user' | 'assistant';
  content: string;
}

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

export const Chatbot = () => {
  const { t, tArr } = useI18n();
  const [, navigate] = useLocation();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [showRegisterCta, setShowRegisterCta] = useState(false);
  const [hasShownPrompt, setHasShownPrompt] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{ role: 'assistant', content: t('chatbot.welcome') }]);
    }
  }, [open]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Show prompt after 8 seconds of inactivity
  useEffect(() => {
    if (hasShownPrompt) return;
    const id = window.setTimeout(() => {
      if (!open) {
        setHasShownPrompt(true);
      }
    }, 12000);
    return () => window.clearTimeout(id);
  }, [hasShownPrompt, open]);

  const send = async (text: string) => {
    if (!text.trim() || streaming) return;
    const userMsg: ChatMsg = { role: 'user', content: text.trim() };
    const newHistory = [...messages, userMsg];
    setMessages([...newHistory, { role: 'assistant', content: '' }]);
    setInput('');
    setStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch(`${BASE}/api/chatbot/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg.content,
          history: messages.filter((m) => m.content),
        }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        throw new Error('Stream failed');
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';
        for (const ev of events) {
          const lines = ev.split('\n');
          let evType = '';
          let dataStr = '';
          for (const line of lines) {
            if (line.startsWith('event: ')) evType = line.slice(7);
            else if (line.startsWith('data: ')) dataStr += line.slice(6);
          }
          if (!evType) continue;
          try {
            const data = JSON.parse(dataStr);
            if (evType === 'token' && data.text) {
              accumulated += data.text;
              setMessages((prev) => {
                const next = [...prev];
                next[next.length - 1] = { role: 'assistant', content: accumulated };
                return next;
              });
            } else if (evType === 'done') {
              if (newHistory.filter((m) => m.role === 'user').length >= 2) {
                setShowRegisterCta(true);
              }
            } else if (evType === 'error') {
              accumulated = data.message ?? 'Fehler';
              setMessages((prev) => {
                const next = [...prev];
                next[next.length - 1] = { role: 'assistant', content: accumulated };
                return next;
              });
            }
          } catch {
            // ignore parse errors
          }
        }
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setMessages((prev) => {
          const next = [...prev];
          next[next.length - 1] = { role: 'assistant', content: 'Verbindungsfehler. Bitte erneut versuchen.' };
          return next;
        });
      }
    } finally {
      setStreaming(false);
      abortRef.current = null;
    }
  };

  return (
    <>
      <AnimatePresence>
        {hasShownPrompt && !open && (
          <motion.div
            initial={{ opacity: 0, x: 20, y: 10 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="fixed bottom-24 right-6 z-40 max-w-xs"
          >
            <div className="bg-black border border-gold/40 rounded-2xl p-4 shadow-2xl glow-gold relative">
              <button
                onClick={() => setHasShownPrompt(false)}
                className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-black border border-gold/40 flex items-center justify-center text-gold hover:bg-gold hover:text-black transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-gold" />
                <span className="text-xs font-mono text-gold uppercase tracking-wider">{t('chatbot.title')}</span>
              </div>
              <p className="text-sm text-white/90">{t('chatbot.welcome')}</p>
              <button
                onClick={() => { setOpen(true); setHasShownPrompt(false); }}
                className="mt-3 text-xs text-gold hover:text-gold-bright underline"
              >
                {t('chatbot.open')} →
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', delay: 1.5 }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gold text-black shadow-2xl glow-gold-strong flex items-center justify-center hover:bg-gold-bright transition-colors"
      >
        {open ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-6 z-50 w-[calc(100vw-3rem)] sm:w-96 h-[600px] max-h-[80vh] bg-black border border-gold/30 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="bg-gradient-to-r from-gold/15 via-gold/5 to-transparent border-b border-gold/20 p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gold/15 border border-gold/40 flex items-center justify-center">
                <BrainCircuit className="w-5 h-5 text-gold" />
              </div>
              <div className="flex-1">
                <div className="font-display font-bold text-white text-sm">{t('chatbot.title')}</div>
                <div className="flex items-center gap-1.5 text-[10px] text-gold/80 font-mono">
                  <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                  {t('chatbot.subtitle')}
                </div>
              </div>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto scrollbar-gold p-4 space-y-3">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-gold text-black rounded-br-sm'
                        : 'bg-white/5 text-white border border-white/10 rounded-bl-sm'
                    }`}
                  >
                    {m.content || (streaming && i === messages.length - 1 ? (
                      <span className="inline-flex gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-gold animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-gold animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-1.5 h-1.5 rounded-full bg-gold animate-bounce" style={{ animationDelay: '300ms' }} />
                      </span>
                    ) : '')}
                  </div>
                </div>
              ))}

              {messages.length === 1 && !streaming && (
                <div className="space-y-1.5 mt-4">
                  {tArr('chatbot.suggestions').map((s, i) => (
                    <button
                      key={i}
                      onClick={() => send(s)}
                      className="block w-full text-left text-xs text-gold/90 bg-gold/5 border border-gold/20 hover:bg-gold/10 hover:border-gold/40 rounded-lg px-3 py-2 transition-colors"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}

              {showRegisterCta && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-gradient-to-br from-gold/15 to-gold/5 border border-gold/40 rounded-xl p-3 text-center"
                >
                  <p className="text-xs text-gold mb-2 font-mono uppercase tracking-wider">{t('chatbot.registerHint')}</p>
                  <Button
                    onClick={() => { navigate('/register'); setOpen(false); }}
                    size="sm"
                    className="bg-gold text-black hover:bg-gold-bright font-semibold w-full"
                  >
                    {t('chatbot.registerCta')}
                  </Button>
                </motion.div>
              )}
            </div>

            <form
              onSubmit={(e) => { e.preventDefault(); send(input); }}
              className="border-t border-gold/20 p-3 flex gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t('chatbot.placeholder')}
                disabled={streaming}
                className="flex-1 bg-white/5 border border-gold/20 focus:border-gold/60 rounded-lg px-3 py-2 text-sm text-white placeholder:text-white/40 outline-none transition-colors"
              />
              <Button
                type="submit"
                size="icon"
                disabled={streaming || !input.trim()}
                className="bg-gold text-black hover:bg-gold-bright"
              >
                <Send className="w-4 h-4" />
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
