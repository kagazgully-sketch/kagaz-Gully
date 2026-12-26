'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Loader2,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import type { CartItem } from './CartProvider';
import { useCurrency } from './CurrencyProvider';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

interface VerifiedOrder {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  totalAmount: number;
  emailSent: boolean;
  downloadToken: string;
  items: {
    productId: string;
    title: string;
    slug: string;
    price: number;
    quantity: number;
    hasPdf: boolean;
  }[];
}

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const SAVED_PROFILES_KEY = 'kg_saved_checkout_profiles';

interface SavedCheckoutProfile {
  name: string;
  phone: string;
  email: string;
}

function loadSavedProfiles(): SavedCheckoutProfile[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(SAVED_PROFILES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter(
          (p) =>
            p &&
            typeof p.name === 'string' &&
            typeof p.phone === 'string' &&
            typeof p.email === 'string'
        )
      : [];
  } catch {
    return [];
  }
}

function saveCheckoutProfile(profile: SavedCheckoutProfile) {
  try {
    const existing = loadSavedProfiles().filter(
      (p) => p.email.toLowerCase() !== profile.email.toLowerCase()
    );
    const next = [profile, ...existing].slice(0, 3);
    localStorage.setItem(SAVED_PROFILES_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
}

export function CheckoutModal({
  open,
  onClose,
  items,
  totalAmount,
  couponCode,
  onSuccessClearCart,
}: {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  totalAmount: number;
  couponCode?: string;
  onSuccessClearCart: () => void;
}) {
  const { formatPrice, isIndia, markupInr } = useCurrency();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [savedProfiles, setSavedProfiles] = useState<SavedCheckoutProfile[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [checkingSession, setCheckingSession] = useState(false);
  const [expressReady, setExpressReady] = useState(false);
  const [editingDetails, setEditingDetails] = useState(false);
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState('');
  const [verifiedOrder, setVerifiedOrder] = useState<VerifiedOrder | null>(null);

  useEffect(() => {
    if (!open) return;
    setSavedProfiles(loadSavedProfiles());
    setCheckingSession(true);
    setEditingDetails(false);

    let active = true;
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        if (data?.success && data.user) {
          const u = data.user;
          if (u.name) setName(u.name);
          if (u.phone) setPhone(u.phone);
          if (u.email) setEmail(u.email);
          setExpressReady(Boolean(u.name && u.phone && u.email));
        } else {
          setExpressReady(false);
        }
      })
      .catch(() => {
        if (active) setExpressReady(false);
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });

    return () => {
      active = false;
    };
  }, [open]);

  const matchingProfiles = useMemo(() => {
    const q = name.trim().toLowerCase();
    if (!q) return savedProfiles;
    return savedProfiles.filter(
      (p) =>
        p.name.toLowerCase().includes(q) || p.email.toLowerCase().includes(q)
    );
  }, [name, savedProfiles]);

  if (!open) return null;

  async function handlePayNow(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    saveCheckoutProfile({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim().toLowerCase(),
    });

    try {
      const checkoutRes = await fetch('/api/orders/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          couponCode: couponCode || '',
          items: items.map((i) => ({
            productId: i.product.id,
            quantity: i.quantity,
          })),
        }),
      });

      const checkoutData = await checkoutRes.json();
      if (!checkoutRes.ok || !checkoutData?.order) {
        setError(checkoutData?.message || 'Could not initiate payment.');
        setLoading(false);
        return;
      }

      // Safe Dev-Only Test Bypass (automatically disabled in production!)
      if (checkoutData.testMode) {
        setVerifying(true);
        const testRes = await fetch('/api/orders/test-complete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            razorpayOrderId: checkoutData.order.razorpayOrderId,
          }),
        });
        const testData = await testRes.json();
        setVerifying(false);
        setLoading(false);
        if (!testRes.ok || !testData?.order) {
          setError(testData?.message || 'Test order completion failed.');
          return;
        }
        setVerifiedOrder(testData.order);
        onSuccessClearCart();
        return;
      }

      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded || !window.Razorpay) {
        setError('Unable to load Razorpay checkout. Please check your connection.');
        setLoading(false);
        return;
      }

      const { order } = checkoutData;
      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amountInPaise,
        currency: order.currency,
        name: 'Kagaz Gully',
        description: `Order ${order.orderNumber}`,
        order_id: order.razorpayOrderId,
        prefill: {
          name: order.customer.name,
          email: order.customer.email,
          contact: order.customer.phone,
        },
        theme: { color: '#e11d1d' },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          setVerifying(true);
          setError('');
          try {
            const verifyRes = await fetch('/api/orders/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(response),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok || !verifyData?.order) {
              setError(
                verifyData?.message ||
                  'Payment verification failed. Contact support with your payment ID.'
              );
              return;
            }
            setVerifiedOrder(verifyData.order);
            onSuccessClearCart();
          } catch {
            setError('Network error while verifying payment.');
          } finally {
            setVerifying(false);
          }
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
          },
        },
      });

      rzp.open();
      setLoading(false);
    } catch {
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  }

  return (
    <div
      data-scroll-lock="true"
      role="dialog"
      aria-modal="true"
      aria-label="Secure Checkout"
      className="fixed inset-0 z-[110] flex items-center justify-center overscroll-none bg-black/55 p-4 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-border-soft bg-surface p-5 shadow-2xl sm:p-6">
        <button
          type="button"
          onClick={() => {
            setVerifiedOrder(null);
            onClose();
          }}
          aria-label="Close checkout"
          className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-surface-muted text-plum hover:text-brand-red"
        >
          <X className="h-4 w-4" />
        </button>

        {verifying ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <Loader2 className="h-10 w-10 animate-spin text-brand-red" />
            <h3 className="mt-3 font-display text-lg font-bold text-plum">
              Verifying Payment...
            </h3>
            <p className="mt-1 text-xs font-medium text-ink-muted">
              Securing your order and preparing your printable PDFs.
            </p>
          </div>
        ) : verifiedOrder ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-display text-xl font-extrabold text-plum">
                  Payment Successful!
                </h2>
                <p className="text-xs font-bold text-ink-muted">
                  Order {verifiedOrder.orderNumber} • ₹{verifiedOrder.totalAmount}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
              {verifiedOrder.emailSent
                ? `PDF download links have been sent to ${verifiedOrder.customerEmail}`
                : `Order confirmed for ${verifiedOrder.customerEmail}. Download your packs below:`}
            </div>

            <div className="max-h-60 space-y-2 overflow-y-auto">
              {verifiedOrder.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border-soft bg-white p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-plum">
                      {item.title}
                    </p>
                    <p className="text-[11px] font-medium text-ink-muted">
                      Qty {item.quantity} • ₹{item.price}
                    </p>
                  </div>
                  {item.hasPdf ? (
                    <a
                      href={`/api/orders/download/${verifiedOrder.downloadToken}/${item.productId}`}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand-red px-3.5 py-1.5 text-xs font-bold text-white hover:bg-brand-red-hover"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>PDF</span>
                    </a>
                  ) : (
                    <span className="shrink-0 text-[11px] font-semibold text-ink-muted">
                      PDF soon
                    </span>
                  )}
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setVerifiedOrder(null);
                onClose();
              }}
              className="w-full rounded-xl bg-plum py-2.5 text-sm font-bold text-white hover:bg-plum-dark"
            >
              Done
            </button>
          </div>
        ) : checkingSession ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-brand-red" />
            <p className="mt-2.5 text-xs font-bold text-ink-muted">
              Preparing secure checkout...
            </p>
          </div>
        ) : (
          <form onSubmit={handlePayNow} className="animate-page-enter space-y-4">
            <div>
              <h2 className="font-display text-xl font-extrabold text-plum">
                {expressReady && !editingDetails
                  ? 'Express PDF Checkout'
                  : 'Instant PDF Checkout'}
              </h2>
              <p className="mt-0.5 text-xs font-medium text-ink-muted">
                {expressReady && !editingDetails
                  ? 'Your saved details are ready — pay in 1 tap.'
                  : 'Enter your details — PDFs will be delivered to your Gmail right after payment.'}
              </p>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700">
                {error}
              </div>
            )}

            {expressReady && !editingDetails ? (
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold text-plum">
                    {name}
                  </p>
                  <p className="truncate text-xs font-semibold text-ink-muted">
                    {phone} • {email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingDetails(true)}
                  className="shrink-0 rounded-full border border-plum/20 bg-white px-3 py-1 text-[11px] font-bold text-plum hover:border-brand-red hover:text-brand-red"
                >
                  Change
                </button>
              </div>
            ) : (
            <div className="space-y-3">
              <div className="relative">
                <label className="mb-1 block text-xs font-bold text-plum">
                  Full Name *
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-border-soft bg-surface-muted px-3 py-2">
                  <User className="h-4 w-4 shrink-0 text-ink-muted" />
                  <input
                    type="text"
                    required
                    autoComplete="name"
                    maxLength={80}
                    value={name}
                    onFocus={() => setShowSuggestions(true)}
                    onBlur={() => setTimeout(() => setShowSuggestions(false), 160)}
                    onChange={(e) => {
                      setName(e.target.value);
                      setShowSuggestions(true);
                    }}
                    placeholder="e.g. Priya Sharma"
                    className="w-full bg-transparent text-sm font-semibold text-plum outline-none"
                  />
                </div>

                {showSuggestions && matchingProfiles.length > 0 && (
                  <div className="absolute inset-x-0 top-full z-20 mt-1 overflow-hidden rounded-xl border border-border-soft bg-white shadow-lg">
                    <p className="border-b border-border-soft bg-surface-muted/70 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-ink-muted">
                      Saved details (tap to autofill)
                    </p>
                    {matchingProfiles.map((prof) => (
                      <button
                        key={prof.email}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setName(prof.name);
                          setPhone(prof.phone);
                          setEmail(prof.email);
                          setShowSuggestions(false);
                        }}
                        className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left transition-colors hover:bg-brand-red/5"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-plum">
                            {prof.name}
                          </p>
                          <p className="truncate text-[11px] font-medium text-ink-muted">
                            {prof.phone} • {prof.email}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-full bg-brand-red/10 px-2 py-0.5 text-[10px] font-bold text-brand-red">
                          Fill
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-plum">
                  Mobile Number *
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-border-soft bg-surface-muted px-3 py-2">
                  <Phone className="h-4 w-4 shrink-0 text-ink-muted" />
                  <input
                    type="tel"
                    required
                    autoComplete="tel"
                    pattern="[0-9]{10,15}"
                    maxLength={15}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="10-digit mobile number"
                    className="w-full bg-transparent text-sm font-semibold text-plum outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-plum">
                  Gmail / Email Address *
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-border-soft bg-surface-muted px-3 py-2">
                  <Mail className="h-4 w-4 shrink-0 text-ink-muted" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    maxLength={120}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="yourname@gmail.com"
                    className="w-full bg-transparent text-sm font-semibold text-plum outline-none"
                  />
                </div>
              </div>
            </div>
            )}

            <div className="flex items-center justify-between rounded-2xl bg-surface-muted px-3.5 py-2.5 text-sm font-bold text-plum">
              <span>
                Total Payable
                {!isIndia && (
                  <span className="ml-1.5 text-[10px] font-semibold text-ink-muted">
                    (incl. intl. +₹{markupInr})
                  </span>
                )}
              </span>
              <span className="font-display text-lg font-extrabold text-brand-red">
                {formatPrice(totalAmount)}
              </span>
            </div>

            <button
              type="submit"
              disabled={loading || items.length === 0}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-red py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-red-hover disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  <span>Pay {formatPrice(totalAmount)} Now</span>
                </>
              )}
            </button>

            <p className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-ink-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              <span>256-bit Secured by Razorpay</span>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
