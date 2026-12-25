import type { Metadata } from 'next';
import { AccountClient } from '@/components/AccountClient';

export const metadata: Metadata = {
  title: 'My Account & Downloads | Kagaz Gully',
  description:
    'Log in with your email to view your Kagaz Gully orders and re-download your printable PDF activity packs anytime.',
};

export default function AccountPage() {
  return (
    <section className="mx-auto max-w-5xl py-6 sm:py-10">
      <AccountClient />
    </section>
  );
}
