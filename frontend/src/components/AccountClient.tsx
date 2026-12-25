'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  CheckCircle2,
  Download,
  Loader2,
  LogOut,
  Mail,
  Package,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';

interface AccountUser {
  id: string;
  email: string;
  name: string;
  phone: string;
}

interface AccountOrderItem {
  productId: string;
  title: string;
  slug: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  hasPdf: boolean;
}

interface AccountOrder {
  id: string;
  orderNumber: string;
  totalAmount: number;
  discountAmount: number;
  couponCode: string;
  paidAt: string;
  downloadToken: string;
  items: AccountOrderItem[];
}

export function AccountClient() {
  const [checking, setChecking] = useState(true);
  const [user, setUser] = useState<AccountUser | null>(null);
  const [orders, setOrders] = useState<AccountOrder[]>([]);

  // Login OTP flow
  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  // Profile edit
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const loadAccount = useCallback(async () => {
    setChecking(true);
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });
      if (!res.ok) {
        setUser(null);
        setOrders([]);
        return;
      }
      const data = await res.json();
      if (data?.success && data.user) {
        setUser(data.user);
        setProfileName(data.user.name || '');
        setProfilePhone(data.user.phone || '');
        setOrders(Array.isArray(data.orders) ? data.orders : []);
      }
    } catch {
      setUser(null);
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    loadAccount();
  }, [loadAccount]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function handleRequestOtp(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch('/api/auth/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: 'err', text: data.message || 'Could not send code.' });
        return;
      }
      setStep('otp');
      setCooldown(45);
      setNotice({ type: 'ok', text: data.message || 'OTP sent to your Gmail!' });
    } catch {
      setNotice({ type: 'err', text: 'Network error. Please try again.' });
    } finally {
      setBusy(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), otp: otp.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: 'err', text: data.message || 'Invalid code.' });
        return;
      }
      setOtp('');
      setNotice({ type: 'ok', text: 'Logged in! Loading your library...' });
      await loadAccount();
    } catch {
      setNotice({ type: 'err', text: 'Network error while verifying.' });
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setNotice(null);
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: profileName.trim(),
          phone: profilePhone.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: 'err', text: data.message || 'Could not update profile.' });
        return;
      }
      setUser(data.user);
      setNotice({ type: 'ok', text: 'Profile updated!' });
    } catch {
      setNotice({ type: 'err', text: 'Network error updating profile.' });
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setOrders([]);
    setStep('email');
    setNotice(null);
  }

  if (checking) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center justify-center rounded-3xl border border-border-soft bg-surface p-10 shadow-[var(--shadow-nav)]">
        <Loader2 className="h-8 w-8 animate-spin text-brand-red" />
        <p className="mt-3 text-sm font-bold text-ink-muted">Loading your account...</p>
      </div>
    );
  }

  // Logged-Out View: Clean Passwordless Gmail OTP Login
  if (!user) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-white/80 bg-gradient-to-br from-[#FFFBF8] via-[#FCF1ED] to-[#F7E3DE] p-6 shadow-[var(--shadow-nav)] sm:p-8">
        <div className="mb-5 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-red/10 text-brand-red">
            <User className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-plum sm:text-3xl">
            My Kagaz Gully
          </h1>
          <p className="mt-1 text-xs font-medium text-ink-muted sm:text-sm">
            Sign in with your Gmail to view purchased packs &amp; re-download PDFs anytime.
          </p>
        </div>

        {notice && (
          <div
            className={`mb-4 rounded-xl border px-3.5 py-2.5 text-xs font-bold ${
              notice.type === 'ok'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-red-200 bg-red-50 text-red-700'
            }`}
          >
            {notice.text}
          </div>
        )}

        {step === 'email' ? (
          <form onSubmit={handleRequestOtp} className="space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-bold text-plum">
                Gmail / Email Address
              </label>
              <div className="flex items-center gap-2 rounded-xl border border-border-soft bg-white px-3.5 py-2.5 shadow-2xs">
                <Mail className="h-4 w-4 shrink-0 text-ink-muted" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="yourname@gmail.com"
                  className="w-full bg-transparent text-sm font-semibold text-plum outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-red py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-red-hover disabled:opacity-60"
            >
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Sending code...</span>
                </>
              ) : (
                <span>Send 6-digit Login Code</span>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-3.5">
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-bold text-plum">
                  Enter 6-digit Code
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setStep('email');
                    setOtp('');
                    setNotice(null);
                  }}
                  className="text-[11px] font-bold text-brand-red hover:underline"
                >
                  Change email
                </button>
              </div>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                autoFocus
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="••••••"
                className="w-full rounded-xl border border-border-soft bg-white px-4 py-3 text-center font-mono text-xl font-extrabold tracking-[0.5em] text-plum shadow-2xs outline-none focus:border-brand-red"
              />
            </div>

            <button
              type="submit"
              disabled={busy || otp.length !== 6}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-red py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-red-hover disabled:opacity-60"
            >
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                <span>Verify &amp; Open Library</span>
              )}
            </button>

            <button
              type="button"
              disabled={cooldown > 0 || busy}
              onClick={handleRequestOtp}
              className="w-full text-center text-xs font-bold text-ink-muted hover:text-brand-red disabled:opacity-50"
            >
              {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
            </button>
          </form>
        )}

        <p className="mt-5 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-ink-muted">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
          <span>No password needed • Secure HTTP-only session</span>
        </p>
      </div>
    );
  }

  // Logged-In View: Library & Orders + Profile
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-border-soft bg-surface p-5 shadow-[var(--shadow-nav)]">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-plum sm:text-3xl">
            Hi, {user.name || 'Parent'}!
          </h1>
          <p className="text-xs font-semibold text-ink-muted sm:text-sm">
            {user.email}
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-full border border-border-soft bg-surface-muted px-4 py-2 text-xs font-bold text-plum hover:border-brand-red hover:text-brand-red"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Log out</span>
        </button>
      </div>

      {notice && (
        <div
          className={`flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-bold ${
            notice.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice.text}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* My Purchased Packs & Downloads */}
        <div className="space-y-4 lg:col-span-8">
          <div className="flex items-center gap-2">
            <Package className="h-5 w-5 text-brand-red" />
            <h2 className="font-display text-xl font-bold text-plum">
              My Library &amp; Orders ({orders.length})
            </h2>
          </div>

          {orders.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border-soft bg-surface p-8 text-center">
              <p className="font-display text-lg font-bold text-plum">
                No purchased packs yet
              </p>
              <p className="mt-1 text-sm font-medium text-ink-muted">
                Orders placed using {user.email} will automatically appear here for instant re-download.
              </p>
              <Link
                href="/bundles"
                className="mt-4 inline-flex items-center rounded-full bg-brand-red px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-red-hover"
              >
                Explore Activity Packs
              </Link>
            </div>
          ) : (
            <div className="space-y-3.5">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl border border-border-soft bg-surface p-4 shadow-2xs"
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-border-soft pb-2.5">
                    <div>
                      <span className="font-mono text-xs font-extrabold text-plum">
                        {order.orderNumber}
                      </span>
                      <span className="ml-2 text-[11px] font-medium text-ink-muted">
                        {new Date(order.paidAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800">
                      ₹{order.totalAmount} Paid
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {order.items.map((item) => (
                      <div
                        key={`${order.id}-${item.productId}`}
                        className="flex items-center justify-between gap-3 rounded-xl bg-surface-muted/60 p-2.5"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {item.imageUrl && (
                            <div className="relative h-12 w-14 shrink-0 overflow-hidden rounded-lg bg-white">
                              <Image
                                src={item.imageUrl}
                                alt={item.title}
                                fill
                                sizes="56px"
                                className="object-cover"
                              />
                            </div>
                          )}
                          <div className="min-w-0">
                            <Link
                              href={`/products/${item.slug}`}
                              className="block truncate text-sm font-bold text-plum hover:text-brand-red"
                            >
                              {item.title}
                            </Link>
                            <p className="text-[11px] font-semibold text-ink-muted">
                              Qty {item.quantity} • ₹{item.price}
                            </p>
                          </div>
                        </div>

                        {item.hasPdf ? (
                          <a
                            href={`/api/orders/download/${order.downloadToken}/${item.productId}`}
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand-red px-3.5 py-1.5 text-xs font-bold text-white shadow-2xs hover:bg-brand-red-hover"
                          >
                            <Download className="h-3.5 w-3.5" />
                            <span>Download</span>
                          </a>
                        ) : (
                          <span className="shrink-0 text-[11px] font-semibold text-ink-muted">
                            PDF pending
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Profile Settings */}
        <form
          onSubmit={handleSaveProfile}
          className="space-y-3.5 rounded-3xl border border-border-soft bg-surface p-5 shadow-2xs lg:col-span-4"
        >
          <h2 className="font-display text-lg font-bold text-plum">
            Saved Details
          </h2>
          <div>
            <label className="mb-1 block text-xs font-bold text-plum">
              Full Name
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-border-soft bg-surface-muted px-3 py-2">
              <User className="h-4 w-4 text-ink-muted" />
              <input
                type="text"
                autoComplete="name"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                placeholder="Your full name"
                className="w-full bg-transparent text-sm font-semibold text-plum outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-plum">
              Mobile Number
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-border-soft bg-surface-muted px-3 py-2">
              <Phone className="h-4 w-4 text-ink-muted" />
              <input
                type="tel"
                autoComplete="tel"
                value={profilePhone}
                onChange={(e) =>
                  setProfilePhone(e.target.value.replace(/[^0-9]/g, '').slice(0, 15))
                }
                placeholder="10-digit mobile"
                className="w-full bg-transparent text-sm font-semibold text-plum outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="w-full rounded-xl bg-plum py-2.5 text-sm font-bold text-white hover:bg-plum-dark disabled:opacity-60"
          >
            {savingProfile ? 'Saving...' : 'Save Details'}
          </button>
        </form>
      </div>
    </div>
  );
}
