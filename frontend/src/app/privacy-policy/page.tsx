import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy | Kagaz Gully',
  description: 'How Kagaz Gully protects your personal details and email information.',
};

export default function PrivacyPolicyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-5 rounded-3xl border border-border-soft bg-surface p-6 shadow-[var(--shadow-nav)] sm:p-10">
      <h1 className="font-display text-3xl font-extrabold text-plum sm:text-4xl">
        Privacy Policy
      </h1>
      <p className="text-xs font-bold text-ink-muted">Last updated: December 2026</p>

      <div className="space-y-4 text-sm leading-relaxed text-plum/85 sm:text-base">
        <p>
          At <strong>Kagaz Gully</strong>, we respect your privacy. When you purchase a printable PDF activity pack or sign in to your account, we collect only your <strong>name</strong>, <strong>mobile number</strong>, and <strong>email address</strong> strictly to process your order, deliver your PDF downloads, and provide customer support.
        </p>
        <p>
          All online payments are securely processed through <strong>Razorpay</strong>. We never store your card number, CVV, UPI PIN, or banking passwords on our servers.
        </p>
        <p>
          We do not sell, rent, or trade your personal information to third parties. If you have any privacy questions or wish to delete your account data, please reach out via our{' '}
          <Link href="/contact" className="font-bold text-brand-red underline">
            Contact Us
          </Link>{' '}
          page.
        </p>
      </div>
    </article>
  );
}
