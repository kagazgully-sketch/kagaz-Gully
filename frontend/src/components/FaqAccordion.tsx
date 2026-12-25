'use client';

import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export function FaqAccordion({ faqs }: { faqs: FaqItem[] }) {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  return (
    <div className="space-y-2.5">
      {faqs.map((faq) => {
        const isOpen = openId === faq.id;
        return (
          <div
            key={faq.id}
            className={`rounded-2xl border transition-all duration-200 ${
              isOpen
                ? 'border-brand-red/20 bg-white px-4 py-3.5 shadow-[0_8px_22px_rgba(82,10,56,0.06)] sm:px-5 sm:py-4'
                : 'border-border-soft bg-white/75 px-4 py-3 hover:border-plum/20 hover:bg-white sm:px-5 sm:py-3.5'
            }`}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? null : faq.id)}
              className="flex w-full items-center justify-between gap-3 text-left"
            >
              <span className="font-display text-[14.5px] font-bold leading-snug text-plum sm:text-[17px]">
                {faq.question}
              </span>
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors ${
                  isOpen
                    ? 'bg-brand-red/10 text-brand-red'
                    : 'bg-surface-muted text-plum'
                }`}
              >
                {isOpen ? (
                  <Minus className="h-3.5 w-3.5 stroke-[2.5]" />
                ) : (
                  <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                )}
              </span>
            </button>

            {isOpen && (
              <p className="mt-2 text-pretty text-[13px] font-medium leading-relaxed text-ink-muted sm:text-[15px]">
                {faq.answer}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
