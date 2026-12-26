'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Send, X } from 'lucide-react';

interface AssistantProduct {
  id: string;
  title: string;
  slug: string;
  price: number;
  mrp?: number;
  imageUrl?: string;
  ageGroup?: string;
  href: string;
}

interface AssistantLink {
  label: string;
  href: string;
}

interface ChatMessage {
  id: number;
  role: 'user' | 'bot';
  text: string;
  products?: AssistantProduct[];
  links?: AssistantLink[];
}

const STARTER_CHIPS = [
  'Any active coupon?',
  'Packs for age 2–5',
  'How to download PDF?',
  'Build a bundle',
] as const;

const AVATAR_SRC = '/chatai/chat%20ui%20(1).png';

export function KagazAssistant() {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const isProductPage = pathname.startsWith('/products/');
  const isBundlePage = pathname.startsWith('/bundles');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: 'bot',
      text: "Hi! I'm Kagaz Helper 😊 Ask me anything about activity packs, prices, coupons, or PDF downloads!",
    },
  ]);

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  if (!mounted) return null;

  async function askQuestion(questionText: string) {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: Date.now(),
      role: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: trimmed }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: 'bot',
          text:
            data?.reply ||
            "I couldn't find an exact answer. Please reach out on our Contact Us page!",
          products: Array.isArray(data?.products) ? data.products : [],
          links: Array.isArray(data?.links) ? data.links : [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: 'bot',
          text: 'Connection issue. Please try again in a moment!',
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    askQuestion(input);
  }

  return (
    <div
      suppressHydrationWarning
      className={`fixed right-3 z-40 sm:right-5 sm:bottom-5 lg:right-6 lg:bottom-6 ${
        isProductPage || isBundlePage ? 'bottom-[9.4rem]' : 'bottom-[5.15rem]'
      }`}
    >
      {/* Compact Glassy Chat Popup */}
      {open && (
        <div
          role="dialog"
          aria-label="Kagaz Helper Assistant"
          className="animate-page-enter flex w-[calc(100vw-1.5rem)] max-w-[330px] flex-col overflow-hidden rounded-3xl border border-white/75 bg-white/95 shadow-[0_18px_44px_rgba(82,10,56,0.22)] ring-1 ring-plum/5 backdrop-blur-sm sm:w-[340px]"
        >
          {/* Header */}
          <div className="flex items-center justify-between bg-plum px-3.5 py-2.5 text-white">
            <div className="flex items-center gap-2.5">
              <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full ring-2 ring-white/40">
                <Image
                  src={AVATAR_SRC}
                  alt="Kagaz Helper"
                  fill
                  sizes="36px"
                  className="object-cover"
                />
              </div>
              <div>
                <p className="font-display text-sm font-bold leading-tight">
                  Kagaz Helper
                </p>
                <p className="text-[10.5px] font-medium text-white/80">
                  Instant answers from our store
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
              className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="max-h-72 space-y-2.5 overflow-y-auto bg-surface-muted/40 p-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] whitespace-pre-line rounded-2xl px-3 py-2 text-xs font-semibold leading-relaxed shadow-2xs ${
                    msg.role === 'user'
                      ? 'rounded-br-sm bg-brand-red text-white'
                      : 'rounded-bl-sm border border-border-soft bg-white text-plum'
                  }`}
                >
                  {msg.text}
                </div>

                {/* Clickable DB Product Suggestions */}
                {msg.products && msg.products.length > 0 && (
                  <div className="mt-1.5 w-[92%] space-y-1.5">
                    {msg.products.map((p) => (
                      <Link
                        key={p.id}
                        href={p.href}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-2 rounded-xl border border-border-soft bg-white p-1.5 shadow-2xs transition-colors hover:border-brand-red"
                      >
                        {p.imageUrl && (
                          <div className="relative h-9 w-11 shrink-0 overflow-hidden rounded-lg bg-surface-muted">
                            <Image
                              src={p.imageUrl}
                              alt={p.title}
                              fill
                              sizes="44px"
                              className="object-cover"
                            />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[11px] font-bold text-plum">
                            {p.title}
                          </p>
                          <p className="text-[10.5px] font-extrabold text-brand-red">
                            ₹{p.price}{' '}
                            <span className="font-semibold text-ink-muted">
                              • Ages {p.ageGroup || '2-5'}
                            </span>
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}

                {/* Quick Action Links */}
                {msg.links && msg.links.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {msg.links.map((lnk) => (
                      <Link
                        key={`${lnk.label}-${lnk.href}`}
                        href={lnk.href}
                        onClick={() => setOpen(false)}
                        className="rounded-full border border-plum/15 bg-white px-2.5 py-0.5 text-[10.5px] font-bold text-plum hover:border-brand-red hover:text-brand-red"
                      >
                        {lnk.label} →
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2">
                <div className="relative h-7 w-7 shrink-0 overflow-hidden rounded-full border border-white bg-plum shadow-2xs ring-2 ring-sky-400/50">
                  <Image
                    src={AVATAR_SRC}
                    alt="Kagaz Helper typing"
                    fill
                    sizes="28px"
                    className="object-cover"
                  />
                </div>
                <div className="inline-flex items-center gap-1 rounded-2xl rounded-bl-sm border border-border-soft bg-white px-3 py-2 shadow-2xs">
                  <span className="animate-ai-dot-1 h-1.5 w-1.5 rounded-full bg-[#0ea5e9]" />
                  <span className="animate-ai-dot-2 h-1.5 w-1.5 rounded-full bg-[#10b981]" />
                  <span className="animate-ai-dot-3 h-1.5 w-1.5 rounded-full bg-[#0ea5e9]" />
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Quick Starter Chips */}
          {messages.length <= 2 && (
            <div className="flex gap-1.5 overflow-x-auto border-t border-border-soft bg-white px-3 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {STARTER_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => askQuestion(chip)}
                  className="shrink-0 rounded-full border border-plum/15 bg-surface-muted px-2.5 py-1 text-[10.5px] font-bold text-plum transition-colors hover:border-brand-red hover:text-brand-red"
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-border-soft bg-white px-3 py-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={240}
              placeholder="Ask about packs, coupons, PDF..."
              className="min-w-0 flex-1 rounded-full bg-surface-muted px-3.5 py-2 text-xs font-semibold text-plum outline-none placeholder:text-ink-muted/75 focus:ring-1 focus:ring-brand-red"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send message"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-red text-white shadow-2xs transition-transform active:scale-95 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Avatar Toggle Button (hidden when open; mascot moves to top header) */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Kagaz Helper"
          className="group relative ml-auto flex h-[54px] w-[54px] items-center justify-center rounded-full p-[2px] shadow-[0_6px_18px_rgba(14,165,233,0.28),0_3px_10px_rgba(16,185,129,0.22)] transition-transform duration-200 hover:scale-105 active:scale-95 sm:h-[58px] sm:w-[58px]"
        >
          {/* Rotating Blue & Green Animated Ring */}
          <span
            aria-hidden="true"
            className="animate-ai-ring pointer-events-none absolute inset-0 rounded-full"
            style={{
              background:
                'conic-gradient(from 0deg, #0ea5e9, #10b981, #38bdf8, #22c55e, #0ea5e9)',
            }}
          />
          <span className="relative h-full w-full overflow-hidden rounded-full bg-plum">
            <Image
              src={AVATAR_SRC}
              alt="Chat with Kagaz Helper"
              fill
              sizes="56px"
              className="object-cover"
            />
          </span>
        </button>
      )}
    </div>
  );
}
