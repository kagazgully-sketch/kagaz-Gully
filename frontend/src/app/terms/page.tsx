import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Use | Kagaz Gully',
  description: 'Terms and conditions for using and purchasing printable packs from Kagaz Gully.',
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-5 rounded-3xl border border-border-soft bg-surface p-6 shadow-[var(--shadow-nav)] sm:p-10">
      <h1 className="font-display text-3xl font-extrabold text-plum sm:text-4xl">
        Terms of Use
      </h1>
      <p className="text-xs font-bold text-ink-muted">Last updated: December 2026</p>

      <div className="space-y-4 text-sm leading-relaxed text-plum/85 sm:text-base">
        <p>
          All printable PDF activity packs, illustrations, and stories on <strong>Kagaz Gully</strong> are provided for <strong>personal, non-commercial home or classroom use</strong> by the purchaser.
        </p>
        <p>
          You may print as many copies as you need for your own child. Reselling, redistributing, uploading, or sharing our digital PDF files publicly is strictly prohibited.
        </p>
        <p>
          Prices are displayed in Indian Rupees (INR) and may be updated from time to time. Verified orders receive instant access via email and inside the <strong>My Account</strong> library.
        </p>
      </div>
    </article>
  );
}
