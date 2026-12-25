'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Film,
  FolderKanban,
  HelpCircle,
  Layers,
  LayoutTemplate,
  Loader2,
  Lock,
  LogOut,
  Menu,
  MessageSquareQuote,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Plus,
  Receipt,
  ShoppingBag,
  Tag,
  Trash2,
  Upload,
} from 'lucide-react';
import { KagazGullyLogo } from '../KagazGullyLogo';
import { uploadAdminMedia } from '@/lib/adminUpload';
import { CollectionsManager, type AdminCollection } from './CollectionsManager';
import { CouponsManager, type AdminCoupon } from './CouponsManager';
import { FaqsManager, type AdminFaq } from './FaqsManager';
import { NavbarManager, type NavLinkItem } from './NavbarManager';
import { OrdersManager, type AdminOrder } from './OrdersManager';
import { ProductsManager, type AdminProduct } from './ProductsManager';
import { ReviewsManager, type AdminReview } from './ReviewsManager';
import { SectionsManager, type AdminSection } from './SectionsManager';
import { VideosManager, type AdminPlayVideo } from './VideosManager';

interface AdminPack {
  id: string;
  title: string;
  slug: string;
  imageUrl: string;
  href: string;
  price: number;
  ageGroup: string;
  order: number;
  isPublished: boolean;
}

interface HeroSettings {
  heroBadge: string;
  heroTitleLine1: string;
  heroTitleLine2: string;
  heroSubtitle: string;
  heroPrimaryCtaText: string;
  heroPrimaryCtaHref: string;
  heroSecondaryCtaText: string;
  heroSecondaryCtaHref: string;
  heroTrust1: string;
  heroTrust2: string;
}

const EMPTY_PACK_FORM = {
  title: '',
  slug: '',
  imageUrl: '',
  link: '',
  price: '0',
  ageGroup: '2-5',
  order: '0',
  isPublished: true,
};

const DEFAULT_HERO: HeroSettings = {
  heroBadge: 'Ages 2–5 • Screen-Free Printable Crafts',
  heroTitleLine1: 'Little hands.',
  heroTitleLine2: 'Big adventures.',
  heroSubtitle:
    '11 printable activity packs for ages 2–5 — cut, fold, and play together at home.',
  heroPrimaryCtaText: 'Explore the bundle',
  heroPrimaryCtaHref: '/bundles',
  heroSecondaryCtaText: 'Browse packs',
  heroSecondaryCtaHref: '/activity-packs',
  heroTrust1: 'Free weekly Kids News Desk',
  heroTrust2: 'Instant printable PDFs',
};

export function AdminDashboard({ initialAuth }: { initialAuth: boolean }) {
  const [authenticated, setAuthenticated] = useState(initialAuth);
  const [adminId, setAdminId] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<
    'navbar' | 'hero' | 'packs' | 'collections' | 'products' | 'sections' | 'videos' | 'faqs' | 'reviews' | 'orders' | 'coupons'
  >('hero');
  const [sidebarHovered, setSidebarHovered] = useState(false);
  const [sidebarPinned, setSidebarPinned] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  // Navbar, Packs, Collections, Products, Sections, Coupons state
  const [navLinks, setNavLinks] = useState<NavLinkItem[]>([]);
  const [navCtaText, setNavCtaText] = useState('Explore bundle');
  const [navCtaHref, setNavCtaHref] = useState('/bundles');
  const [packs, setPacks] = useState<AdminPack[]>([]);
  const [collections, setCollections] = useState<AdminCollection[]>([]);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [sections, setSections] = useState<AdminSection[]>([]);
  const [videos, setVideos] = useState<AdminPlayVideo[]>([]);
  const [faqs, setFaqs] = useState<AdminFaq[]>([]);
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [packsLoading, setPacksLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [packForm, setPackForm] = useState(EMPTY_PACK_FORM);
  const [uploadingPackImage, setUploadingPackImage] = useState(false);
  const [savingPack, setSavingPack] = useState(false);

  // Hero settings state
  const [heroForm, setHeroForm] = useState<HeroSettings>(DEFAULT_HERO);
  const [savingHero, setSavingHero] = useState(false);

  const loadDashboardData = useCallback(async () => {
    setPacksLoading(true);
    try {
      const [packsRes, settingsRes, collectionsRes, productsRes, sectionsRes, videosRes, faqsRes, reviewsRes, ordersRes, couponsRes] =
        await Promise.all([
          fetch('/api/admin/packs', { cache: 'no-store' }),
          fetch('/api/admin/settings', { cache: 'no-store' }),
          fetch('/api/admin/collections', { cache: 'no-store' }),
          fetch('/api/admin/products', { cache: 'no-store' }),
          fetch('/api/admin/sections', { cache: 'no-store' }),
          fetch('/api/admin/videos', { cache: 'no-store' }),
          fetch('/api/admin/faqs', { cache: 'no-store' }),
          fetch('/api/admin/reviews', { cache: 'no-store' }),
          fetch('/api/admin/orders', { cache: 'no-store' }),
          fetch('/api/admin/coupons', { cache: 'no-store' }),
        ]);

      if (packsRes.status === 401 || settingsRes.status === 401) {
        setAuthenticated(false);
        return;
      }

      if (packsRes.ok) {
        const packsJson = await packsRes.json();
        setPacks(packsJson.packs || []);
      }

      if (settingsRes.ok) {
        const settingsJson = await settingsRes.json();
        if (settingsJson.settings) {
          setHeroForm({ ...DEFAULT_HERO, ...settingsJson.settings });
          if (Array.isArray(settingsJson.settings.navLinks)) {
            setNavLinks(settingsJson.settings.navLinks);
          }
          if (settingsJson.settings.navCtaText) {
            setNavCtaText(settingsJson.settings.navCtaText);
          }
          if (settingsJson.settings.navCtaHref) {
            setNavCtaHref(settingsJson.settings.navCtaHref);
          }
        }
      }

      if (collectionsRes.ok) {
        const colJson = await collectionsRes.json();
        setCollections(colJson.collections || []);
      }

      if (productsRes.ok) {
        const prodJson = await productsRes.json();
        setProducts(prodJson.products || []);
      }

      if (sectionsRes.ok) {
        const secJson = await sectionsRes.json();
        setSections(secJson.sections || []);
      }

      if (videosRes.ok) {
        const vidJson = await videosRes.json();
        setVideos(vidJson.videos || []);
      }

      if (faqsRes.ok) {
        const faqJson = await faqsRes.json();
        setFaqs(faqJson.faqs || []);
      }

      if (reviewsRes.ok) {
        const revJson = await reviewsRes.json();
        setReviews(revJson.reviews || []);
      }

      if (ordersRes.ok) {
        const ordJson = await ordersRes.json();
        setOrders(ordJson.orders || []);
      }

      if (couponsRes.ok) {
        const coupJson = await couponsRes.json();
        setCoupons(coupJson.coupons || []);
      }
    } catch {
      setNotice({ type: 'err', text: 'Could not reach backend server.' });
    } finally {
      setPacksLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authenticated) {
      loadDashboardData();
    }
  }, [authenticated, loadDashboardData]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthLoading(true);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminId, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: 'err', text: data.message || 'Invalid credentials.' });
        return;
      }
      setAdminId('');
      setPassword('');
      setAuthenticated(true);
    } catch {
      setNotice({ type: 'err', text: 'Login request failed.' });
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    setAuthenticated(false);
    setPacks([]);
    setNotice(null);
  }

  function startEdit(pack: AdminPack) {
    setEditingId(pack.id);
    setPackForm({
      title: pack.title,
      slug: pack.slug,
      imageUrl: pack.imageUrl,
      link: pack.href,
      price: String(pack.price ?? 0),
      ageGroup: pack.ageGroup || '2-5',
      order: String(pack.order ?? 0),
      isPublished: pack.isPublished,
    });
    setNotice(null);
  }

  function resetPackForm() {
    setEditingId(null);
    setPackForm(EMPTY_PACK_FORM);
  }

  async function handlePackImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingPackImage(true);
    setNotice(null);
    try {
      const uploaded = await uploadAdminMedia(file, 'image', 'kagaz-gully/packs');
      setPackForm((prev) => ({ ...prev, imageUrl: uploaded.url }));
    } catch (err) {
      setNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Pack image upload failed.',
      });
    } finally {
      setUploadingPackImage(false);
    }
  }

  async function handleSavePack(e: React.FormEvent) {
    e.preventDefault();
    setSavingPack(true);
    setNotice(null);

    try {
      const formData = new FormData();
      formData.append('title', packForm.title);
      if (packForm.slug.trim()) formData.append('slug', packForm.slug.trim());
      if (packForm.link.trim()) formData.append('link', packForm.link.trim());
      if (packForm.imageUrl.trim()) formData.append('imageUrl', packForm.imageUrl.trim());
      formData.append('price', packForm.price || '0');
      formData.append('ageGroup', packForm.ageGroup || '2-5');
      formData.append('order', packForm.order || '0');
      formData.append('isPublished', String(packForm.isPublished));

      const url = editingId ? `/api/admin/packs/${editingId}` : '/api/admin/packs';
      const method = editingId ? 'PATCH' : 'POST';

      const res = await fetch(url, { method, body: formData });
      const data = await res.json();

      if (!res.ok) {
        setNotice({ type: 'err', text: data.message || 'Failed to save pack.' });
        return;
      }

      setNotice({
        type: 'ok',
        text: editingId ? 'Pack updated successfully!' : 'Pack created successfully!',
      });
      resetPackForm();
      await loadDashboardData();
    } catch {
      setNotice({ type: 'err', text: 'Failed to save pack.' });
    } finally {
      setSavingPack(false);
    }
  }

  async function handleTogglePublish(pack: AdminPack) {
    setNotice(null);
    const res = await fetch(`/api/admin/packs/${pack.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPublished: !pack.isPublished }),
    });
    if (res.ok) {
      await loadDashboardData();
    }
  }

  async function handleDeletePack(id: string) {
    setNotice(null);
    const res = await fetch(`/api/admin/packs/${id}`, { method: 'DELETE' });
    if (res.ok) {
      if (editingId === id) resetPackForm();
      setNotice({ type: 'ok', text: 'Pack deleted.' });
      await loadDashboardData();
    } else {
      const data = await res.json().catch(() => ({}));
      setNotice({ type: 'err', text: data.message || 'Failed to delete pack.' });
    }
  }

  async function handleSaveHero(e: React.FormEvent) {
    e.preventDefault();
    setSavingHero(true);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(heroForm),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice({ type: 'err', text: data.message || 'Failed to update hero.' });
        return;
      }
      setNotice({ type: 'ok', text: 'Hero section updated live!' });
    } catch {
      setNotice({ type: 'err', text: 'Failed to update hero.' });
    } finally {
      setSavingHero(false);
    }
  }

  if (!authenticated) {
    return (
      <div className="mx-auto max-w-md py-12">
        <div className="rounded-3xl border border-border-soft bg-surface p-8 shadow-[var(--shadow-nav)]">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-surface-muted text-brand-red">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-plum">
                Admin Login
              </h1>
              <p className="text-xs font-semibold text-ink-muted">
                Kagaz Gully Control Panel
              </p>
            </div>
          </div>

          {notice && (
            <div className="mb-4 rounded-xl bg-brand-red/10 px-4 py-2.5 text-sm font-semibold text-brand-red">
              {notice.text}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-id"
                className="mb-1.5 block text-sm font-bold text-plum"
              >
                Admin ID
              </label>
              <input
                id="admin-id"
                type="text"
                required
                autoComplete="username"
                value={adminId}
                onChange={(e) => setAdminId(e.target.value)}
                placeholder="Enter admin ID"
                className="w-full rounded-xl border border-border-soft bg-surface-muted px-4 py-2.5 text-sm font-semibold text-plum focus:border-plum focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-sm font-bold text-plum"
              >
                Admin Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full rounded-xl border border-border-soft bg-surface-muted px-4 py-2.5 text-sm font-semibold text-plum focus:border-plum focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-red px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-red-hover disabled:opacity-60"
            >
              {authLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Sign In to Admin</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  const sidebarExpanded = sidebarHovered || sidebarPinned;

  const navItems: {
    id: typeof activeTab;
    label: string;
    icon: React.ReactNode;
    count?: number;
  }[] = [
    { id: 'navbar', label: 'Navbar', icon: <Menu className="h-4 w-4 shrink-0" /> },
    { id: 'hero', label: 'Hero Section', icon: <LayoutTemplate className="h-4 w-4 shrink-0" /> },
    { id: 'packs', label: 'Activity Packs', icon: <Package className="h-4 w-4 shrink-0" />, count: packs.length },
    { id: 'collections', label: 'Collections', icon: <FolderKanban className="h-4 w-4 shrink-0" />, count: collections.length },
    { id: 'products', label: 'Products', icon: <ShoppingBag className="h-4 w-4 shrink-0" />, count: products.length },
    { id: 'sections', label: 'Custom Sections', icon: <Layers className="h-4 w-4 shrink-0" />, count: sections.length },
    { id: 'videos', label: 'Pack Videos', icon: <Film className="h-4 w-4 shrink-0" />, count: videos.length },
    { id: 'faqs', label: 'FAQs', icon: <HelpCircle className="h-4 w-4 shrink-0" />, count: faqs.length },
    { id: 'reviews', label: 'Reviews', icon: <MessageSquareQuote className="h-4 w-4 shrink-0" />, count: reviews.length },
    { id: 'orders', label: 'Orders', icon: <Receipt className="h-4 w-4 shrink-0" />, count: orders.length },
    { id: 'coupons', label: 'Coupons', icon: <Tag className="h-4 w-4 shrink-0" />, count: coupons.length },
  ];

  return (
    <div className="admin-compact flex min-h-screen flex-col lg:flex-row">
      {/* Mobile Top Bar */}
      <div className="flex items-center justify-between border-b border-border-soft bg-surface px-4 py-2.5 lg:hidden">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle admin menu"
            className="rounded-lg border border-border-soft bg-surface-muted p-1.5 text-plum"
          >
            <Menu className="h-4 w-4" />
          </button>
          <span className="font-display text-sm font-semibold text-plum">
            Kagaz Gully Admin
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="rounded-lg border border-border-soft bg-surface-muted px-2.5 py-1 text-xs font-medium text-plum"
          >
            Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg bg-brand-red/10 px-2.5 py-1 text-xs font-medium text-brand-red"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Auto-Hide Left Sidebar (Desktop hover-expand / Mobile toggle) */}
      <aside
        onMouseEnter={() => setSidebarHovered(true)}
        onMouseLeave={() => setSidebarHovered(false)}
        className={`${
          mobileMenuOpen ? 'flex' : 'hidden lg:flex'
        } shrink-0 flex-col justify-between border-b border-border-soft bg-surface p-2.5 shadow-[var(--shadow-nav)] transition-all duration-200 lg:sticky lg:top-0 lg:h-screen lg:border-r lg:border-b-0 ${
          sidebarExpanded ? 'lg:w-56' : 'lg:w-14'
        }`}
      >
        <div className="space-y-3">
          <div className="hidden items-center justify-between px-1 py-1 lg:flex">
            {sidebarExpanded ? (
              <span className="truncate font-display text-sm font-semibold text-plum">
                Kagaz Gully
              </span>
            ) : (
              <span className="mx-auto font-display text-sm font-bold text-brand-red">
                KG
              </span>
            )}
            {sidebarExpanded && (
              <button
                type="button"
                onClick={() => setSidebarPinned((prev) => !prev)}
                title={sidebarPinned ? 'Auto-hide sidebar' : 'Pin sidebar open'}
                className="rounded-lg p-1 text-ink-muted hover:bg-surface-muted hover:text-plum"
              >
                {sidebarPinned ? (
                  <PanelLeftClose className="h-3.5 w-3.5" />
                ) : (
                  <PanelLeftOpen className="h-3.5 w-3.5" />
                )}
              </button>
            )}
          </div>

          <nav aria-label="Admin Navigation" className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  title={item.label}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center justify-between rounded-xl px-2.5 py-2 text-xs transition-colors ${
                    active
                      ? 'bg-plum text-white shadow-2xs'
                      : 'text-plum hover:bg-surface-muted'
                  }`}
                >
                  <span className="flex items-center gap-2.5 overflow-hidden">
                    {item.icon}
                    <span
                      className={`truncate whitespace-nowrap ${
                        sidebarExpanded ? 'block' : 'lg:hidden'
                      }`}
                    >
                      {item.label}
                    </span>
                  </span>
                  {item.count !== undefined && sidebarExpanded && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-surface-muted text-plum'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-3 flex flex-col gap-1 border-t border-border-soft pt-3">
          <Link
            href="/"
            title="View Live Site"
            className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-plum transition-colors hover:bg-surface-muted"
          >
            <ExternalLink className="h-4 w-4 shrink-0" />
            <span className={sidebarExpanded ? 'block' : 'lg:hidden'}>
              View Site
            </span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            title="Logout"
            className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-brand-red transition-colors hover:bg-brand-red/10"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span className={sidebarExpanded ? 'block' : 'lg:hidden'}>
              Logout
            </span>
          </button>
        </div>
      </aside>

      {/* Main Admin Content */}
      <div className="flex-1 space-y-4 p-3 sm:p-4 lg:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-soft pb-2.5">
          <div>
            <h1 className="font-display text-lg font-semibold text-plum">
              {activeTab === 'navbar'
                ? 'Navbar Tabs & CTA'
                : activeTab === 'hero'
                  ? 'Hero Section Settings'
                  : activeTab === 'packs'
                    ? 'Activity Packs Carousel'
                    : activeTab === 'collections'
                      ? 'Collections'
                      : activeTab === 'products'
                        ? 'Products'
                        : activeTab === 'videos'
                          ? 'See the Packs in Play (Videos)'
                          : activeTab === 'faqs'
                            ? 'Questions from Parents (FAQs)'
                            : activeTab === 'reviews'
                              ? 'Customer Reviews'
                              : activeTab === 'orders'
                                ? 'Orders & Customer Leads'
                                : activeTab === 'coupons'
                                  ? 'Discount Coupons'
                                  : 'Custom Homepage Sections'}
            </h1>
            <p className="text-xs font-semibold text-ink-muted">
              {activeTab === 'navbar'
                ? 'Add, edit, reorder navbar tabs and link them to Collections or custom URLs'
                : activeTab === 'hero'
                  ? 'Update homepage hero badge, heading, CTA buttons, and trust highlights'
                  : activeTab === 'packs'
                    ? 'Push, edit, publish/draft, and delete carousel cards (MongoDB + Cloudinary)'
                    : activeTab === 'collections'
                      ? 'Create collection tags to group products dynamically'
                      : activeTab === 'products'
                        ? 'List products with Price, MRP, Cloudinary image, and Collection tags'
                        : activeTab === 'videos'
                          ? 'Upload pack videos linked to products (also auto-plays in corner on product page)'
                          : activeTab === 'faqs'
                            ? 'Manage parent questions & answers shown in the FAQ accordion'
                            : activeTab === 'reviews'
                              ? 'View and moderate customer reviews submitted on product pages'
                              : activeTab === 'orders'
                                ? 'Track Razorpay payments, customer Name/Mobile/Gmail, and PDF email status'
                                : activeTab === 'coupons'
                                  ? 'Create active coupons that users can click to apply in the Cart Drawer'
                                  : 'Build custom homepage sections by selecting a Collection tag'}
            </p>
          </div>
        </div>

        {notice && (
          <div
            className={`flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold ${
              notice.type === 'ok'
                ? 'bg-emerald-100 text-emerald-900'
                : 'bg-brand-red/10 text-brand-red'
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{notice.text}</span>
          </div>
        )}

      {activeTab === 'navbar' ? (
        <NavbarManager
          initialLinks={navLinks}
          initialCtaText={navCtaText}
          initialCtaHref={navCtaHref}
          collections={collections}
          onNotice={setNotice}
        />
      ) : activeTab === 'collections' ? (
        <CollectionsManager
          collections={collections}
          onRefresh={loadDashboardData}
          onNotice={setNotice}
        />
      ) : activeTab === 'products' ? (
        <ProductsManager
          products={products}
          collections={collections}
          onRefresh={loadDashboardData}
          onNotice={setNotice}
        />
      ) : activeTab === 'sections' ? (
        <SectionsManager
          sections={sections}
          collections={collections}
          onRefresh={loadDashboardData}
          onNotice={setNotice}
        />
      ) : activeTab === 'videos' ? (
        <VideosManager
          videos={videos}
          products={products}
          onRefresh={loadDashboardData}
          onNotice={setNotice}
        />
      ) : activeTab === 'faqs' ? (
        <FaqsManager
          faqs={faqs}
          onRefresh={loadDashboardData}
          onNotice={setNotice}
        />
      ) : activeTab === 'reviews' ? (
        <ReviewsManager
          reviews={reviews}
          onRefresh={loadDashboardData}
          onNotice={setNotice}
        />
      ) : activeTab === 'orders' ? (
        <OrdersManager orders={orders} />
      ) : activeTab === 'coupons' ? (
        <CouponsManager
          coupons={coupons}
          onRefresh={loadDashboardData}
          onNotice={setNotice}
        />
      ) : activeTab === 'packs' ? (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Create / Edit Pack Form */}
          <form
            onSubmit={handleSavePack}
            className="space-y-4 rounded-3xl border border-border-soft bg-surface p-6 shadow-[var(--shadow-nav)] lg:col-span-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-plum">
                {editingId ? 'Edit Activity Pack' : 'Add New Activity Pack'}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={resetPackForm}
                  className="text-xs font-bold text-brand-red underline"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-plum">
                Pack Title *
              </label>
              <input
                type="text"
                required
                value={packForm.title}
                onChange={(e) =>
                  setPackForm((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="e.g. Rang Utsav"
                className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum focus:border-plum focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-plum">
                  Slug (optional)
                </label>
                <input
                  type="text"
                  value={packForm.slug}
                  onChange={(e) =>
                    setPackForm((prev) => ({ ...prev, slug: e.target.value }))
                  }
                  placeholder="rang-utsav"
                  className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum focus:border-plum focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-plum">
                  Card Link (href)
                </label>
                <input
                  type="text"
                  value={packForm.link}
                  onChange={(e) =>
                    setPackForm((prev) => ({ ...prev, link: e.target.value }))
                  }
                  placeholder="/activity-packs/rang-utsav"
                  className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum focus:border-plum focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-plum">
                  Price (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={packForm.price}
                  onChange={(e) =>
                    setPackForm((prev) => ({ ...prev, price: e.target.value }))
                  }
                  className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum focus:border-plum focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-plum">
                  Age Group
                </label>
                <input
                  type="text"
                  value={packForm.ageGroup}
                  onChange={(e) =>
                    setPackForm((prev) => ({ ...prev, ageGroup: e.target.value }))
                  }
                  className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum focus:border-plum focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-plum">
                  Sort Order
                </label>
                <input
                  type="number"
                  value={packForm.order}
                  onChange={(e) =>
                    setPackForm((prev) => ({ ...prev, order: e.target.value }))
                  }
                  className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum focus:border-plum focus:outline-none"
                />
              </div>
            </div>

            <div>
              <div className="mb-1 flex flex-wrap items-center justify-between gap-1">
                <label className="block text-xs font-bold text-plum">
                  Upload Pack Image (Cloudinary)
                </label>
                <span className="text-[11px] font-semibold text-ink-muted">
                  Recommended: 960 × 540 px (16:9) • Max 5 MB
                </span>
              </div>
              <label className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-plum/30 bg-surface-muted px-4 py-3 text-center text-xs font-bold text-plum hover:bg-page">
                <span className="inline-flex items-center gap-2">
                  {uploadingPackImage ? (
                    <Loader2 className="h-4 w-4 animate-spin text-brand-red" />
                  ) : (
                    <Upload className="h-4 w-4 text-brand-red" />
                  )}
                  <span>
                    {uploadingPackImage
                      ? 'Uploading to Cloudinary...'
                      : packForm.imageUrl
                        ? 'Image uploaded (click to replace)'
                        : 'Choose PNG / JPG / WebP image'}
                  </span>
                </span>
                <span className="text-[11px] font-medium text-ink-muted">
                  Best fit: 960×540 px or 1280×720 px (16:9 landscape)
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handlePackImageChange}
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-plum">
                Or Image URL
              </label>
              <input
                type="text"
                value={packForm.imageUrl}
                onChange={(e) =>
                  setPackForm((prev) => ({ ...prev, imageUrl: e.target.value }))
                }
                placeholder="https://res.cloudinary.com/..."
                className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum focus:border-plum focus:outline-none"
              />
            </div>

            <label className="flex items-center gap-2 text-sm font-bold text-plum">
              <input
                type="checkbox"
                checked={packForm.isPublished}
                onChange={(e) =>
                  setPackForm((prev) => ({
                    ...prev,
                    isPublished: e.target.checked,
                  }))
                }
                className="h-4 w-4 accent-brand-red"
              />
              <span>Published on website</span>
            </label>

            <button
              type="submit"
              disabled={savingPack || uploadingPackImage}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-red px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-red-hover disabled:opacity-60"
            >
              {savingPack || uploadingPackImage ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              <span>
                {uploadingPackImage
                  ? 'Uploading image...'
                  : editingId
                    ? 'Update Pack'
                    : 'Push Pack Live'}
              </span>
            </button>
          </form>

          {/* Existing Packs List */}
          <div className="space-y-4 rounded-3xl border border-border-soft bg-surface p-6 shadow-[var(--shadow-nav)] lg:col-span-7">
            <h2 className="font-display text-xl font-bold text-plum">
              All Activity Packs
            </h2>

            {packsLoading ? (
              <div className="flex items-center gap-2 py-8 text-sm font-semibold text-ink-muted">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Loading packs...</span>
              </div>
            ) : packs.length === 0 ? (
              <p className="rounded-2xl bg-surface-muted p-6 text-center text-sm font-semibold text-ink-muted">
                No packs yet. Use the form on the left to push your first pack!
              </p>
            ) : (
              <div className="space-y-3">
                {packs.map((pack) => {
                  const isEditing = editingId === pack.id;
                  return (
                  <div
                    key={pack.id}
                    className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl p-3 transition-all ${
                      isEditing
                        ? 'border-2 border-brand-red bg-brand-red/5 ring-2 ring-brand-red/15'
                        : 'border border-border-soft bg-surface-muted'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={pack.imageUrl}
                        alt={pack.title}
                        className="h-14 w-22 rounded-xl object-cover border border-border-soft"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-plum">{pack.title}</p>
                          {isEditing && (
                            <span className="rounded-full bg-brand-red px-2 py-0.5 text-[10px] font-bold text-white">
                              Editing
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-semibold text-ink-muted">
                          {pack.href} • Order #{pack.order} • ₹{pack.price}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(pack)}
                        title={pack.isPublished ? 'Unpublish' : 'Publish'}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                          pack.isPublished
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {pack.isPublished ? (
                          <Eye className="h-3.5 w-3.5" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5" />
                        )}
                        <span>{pack.isPublished ? 'Live' : 'Draft'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => startEdit(pack)}
                        aria-label={`Edit ${pack.title}`}
                        className={`rounded-lg p-2 ${
                          isEditing
                            ? 'bg-brand-red text-white'
                            : 'bg-surface text-plum hover:bg-page'
                        }`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeletePack(pack.id)}
                        aria-label={`Delete ${pack.title}`}
                        className="rounded-lg bg-brand-red/10 p-2 text-brand-red hover:bg-brand-red/20"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Hero Section Control */
        <form
          onSubmit={handleSaveHero}
          className="space-y-4 rounded-3xl border border-border-soft bg-surface p-6 shadow-[var(--shadow-nav)]"
        >
          <h2 className="font-display text-xl font-bold text-plum">
            Homepage Hero Section Settings
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-plum">
                Badge Text
              </label>
              <input
                type="text"
                value={heroForm.heroBadge}
                onChange={(e) =>
                  setHeroForm((p) => ({ ...p, heroBadge: e.target.value }))
                }
                className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-plum">
                Title Line 1
              </label>
              <input
                type="text"
                value={heroForm.heroTitleLine1}
                onChange={(e) =>
                  setHeroForm((p) => ({ ...p, heroTitleLine1: e.target.value }))
                }
                className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-plum">
                Title Line 2
              </label>
              <input
                type="text"
                value={heroForm.heroTitleLine2}
                onChange={(e) =>
                  setHeroForm((p) => ({ ...p, heroTitleLine2: e.target.value }))
                }
                className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-plum">
                Subtitle
              </label>
              <input
                type="text"
                value={heroForm.heroSubtitle}
                onChange={(e) =>
                  setHeroForm((p) => ({ ...p, heroSubtitle: e.target.value }))
                }
                className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-plum">
                Primary Button Text
              </label>
              <input
                type="text"
                value={heroForm.heroPrimaryCtaText}
                onChange={(e) =>
                  setHeroForm((p) => ({
                    ...p,
                    heroPrimaryCtaText: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-plum">
                Primary Button Link
              </label>
              <input
                type="text"
                value={heroForm.heroPrimaryCtaHref}
                onChange={(e) =>
                  setHeroForm((p) => ({
                    ...p,
                    heroPrimaryCtaHref: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-plum">
                Secondary Button Text
              </label>
              <input
                type="text"
                value={heroForm.heroSecondaryCtaText}
                onChange={(e) =>
                  setHeroForm((p) => ({
                    ...p,
                    heroSecondaryCtaText: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-plum">
                Secondary Button Link
              </label>
              <input
                type="text"
                value={heroForm.heroSecondaryCtaHref}
                onChange={(e) =>
                  setHeroForm((p) => ({
                    ...p,
                    heroSecondaryCtaHref: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-plum">
                Trust Highlight 1
              </label>
              <input
                type="text"
                value={heroForm.heroTrust1}
                onChange={(e) =>
                  setHeroForm((p) => ({ ...p, heroTrust1: e.target.value }))
                }
                className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-plum">
                Trust Highlight 2
              </label>
              <input
                type="text"
                value={heroForm.heroTrust2}
                onChange={(e) =>
                  setHeroForm((p) => ({ ...p, heroTrust2: e.target.value }))
                }
                className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingHero}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-red px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-red-hover disabled:opacity-60"
          >
            {savingHero && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>Save Hero Settings</span>
          </button>
        </form>
      )}
      </div>
    </div>
  );
}
