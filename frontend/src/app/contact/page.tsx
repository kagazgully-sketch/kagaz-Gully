import type { Metadata } from 'next';
import Link from 'next/link';
import { Clock, Mail, ShieldCheck } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Contact Us | Kagaz Gully',
  description: 'Get help with your Kagaz Gully printable PDF activity packs and orders.',
};

export default function ContactPage() {
  return (
    <section className="mx-auto max-w-3xl space-y-6 rounded-3xl border border-border-soft bg-surface p-6 shadow-[var(--shadow-nav)] sm:p-10">
      <div>
        <h1 className="font-display text-3xl font-extrabold text-plum sm:text-4xl">
          Contact Us
        </h1>
        <p className="mt-1.5 text-sm font-medium text-ink-muted sm:text-base">
          Need help downloading your PDF pack or have a question about our activities? We&apos;re happy to help!
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-border-soft bg-surface-muted p-4">
          <Mail className="h-5 w-5 text-brand-red" />
          <h2 className="mt-2 font-display text-base font-bold text-plum">
            Email Support
          </h2>
          <p className="mt-0.5 text-sm font-semibold text-ink-muted">
            support@kagazgully.com
          </p>
        </div>

        <div className="rounded-2xl border border-border-soft bg-surface-muted p-4">
          <Clock className="h-5 w-5 text-brand-red" />
          <h2 className="mt-2 font-display text-base font-bold text-plum">
            Response Time
          </h2>
          <p className="mt-0.5 text-sm font-semibold text-ink-muted">
            Within 24 hours (Mon–Sat)
          </p>
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm font-medium text-emerald-900">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
        <p>
          Already purchased a pack? You can instantly re-download all your PDFs anytime by logging in at{' '}
          <Link href="/account" className="font-bold underline">
            My Account
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
