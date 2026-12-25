import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Refund Policy | Kagaz Gully',
  description: 'Digital PDF refund and download assistance policy for Kagaz Gully.',
};

export default function RefundPolicyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-5 rounded-3xl border border-border-soft bg-surface p-6 shadow-[var(--shadow-nav)] sm:p-10">
      <h1 className="font-display text-3xl font-extrabold text-plum sm:text-4xl">
        Refund Policy
      </h1>
      <p className="text-xs font-bold text-ink-muted">Last updated: December 2026</p>

      <div className="space-y-4 text-sm leading-relaxed text-plum/85 sm:text-base">
        <p>
          Because our activity packs are <strong>instant digital PDF downloads</strong>, orders that have already been delivered and accessed are generally non-refundable.
        </p>
        <p>
          However, if you experienced a duplicate payment, received a corrupted file, or did not receive your PDF download link, please contact us within 7 days of purchase via our{' '}
          <Link href="/contact" className="font-bold text-brand-red underline">
            Contact Us
          </Link>{' '}
          page with your Order Number. We will promptly resend your files or issue a refund to the original payment method within 5–7 business days.
        </p>
      </div>
    </article>
  );
}
