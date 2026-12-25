'use client';

import { useState } from 'react';
import { Eye, EyeOff, FileText, Loader2, Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { uploadAdminMedia } from '@/lib/adminUpload';
import type { AdminCollection } from './CollectionsManager';

export interface DetailImageItem {
  url: string;
  publicId?: string;
}

export interface AdminProduct {
  id: string;
  title: string;
  slug: string;
  description?: string;
  detailsHtml?: string;
  price: number;
  mrp: number;
  imageUrl: string;
  hasPdf?: boolean;
  pdfUrl?: string;
  detailImages?: DetailImageItem[];
  href: string;
  ageGroup: string;
  badge?: string;
  badgeColor?: string;
  cardTag?: string;
  formatLabel?: string;
  rating?: number;
  reviewCount?: number;
  relatedCollectionId?: string;
  saleEndsAt?: string;
  saleTotalMinutes?: number;
  collections: { id: string; name: string; slug: string }[];
  order: number;
  isPublished: boolean;
}

interface ProductsManagerProps {
  products: AdminProduct[];
  collections: AdminCollection[];
  onRefresh: () => Promise<void>;
  onNotice: (notice: { type: 'ok' | 'err'; text: string } | null) => void;
}

const EMPTY_FORM = {
  title: '',
  slug: '',
  description: '',
  detailsHtml: '',
  price: '99',
  mrp: '149',
  imageUrl: '',
  pdfUrl: '',
  link: '',
  ageGroup: '2-5',
  badge: '',
  badgeColor: '#ffffff',
  cardTag: '',
  formatLabel: 'Printable PDF',
  rating: '4.8',
  reviewCount: '126',
  relatedCollectionId: '',
  saleEndsAt: '',
  saleTotalMinutes: '180',
  order: '0',
  isPublished: true,
};

function toLocalInputDateTime(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const offsetMs = d.getTimezoneOffset() * 60_000;
  return new Date(d.getTime() - offsetMs).toISOString().slice(0, 16);
}

function toSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function ProductsManager({
  products,
  collections,
  onRefresh,
  onNotice,
}: ProductsManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [slugEditedManually, setSlugEditedManually] = useState(false);
  const [selectedCollections, setSelectedCollections] = useState<string[]>([]);
  const [cardPublicId, setCardPublicId] = useState('');
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [uploadingCard, setUploadingCard] = useState(false);
  const [existingDetails, setExistingDetails] = useState<DetailImageItem[]>([]);
  const [uploadingDetailsCount, setUploadingDetailsCount] = useState(0);
  const [saving, setSaving] = useState(false);

  const isUploadingAny = uploadingCard || uploadingDetailsCount > 0;

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setSlugEditedManually(false);
    setSelectedCollections([]);
    setCardPublicId('');
    setExistingDetails([]);
  }

  function startEdit(p: AdminProduct) {
    setEditingId(p.id);
    setSlugEditedManually(false);
    setForm({
      title: p.title,
      slug: p.slug,
      description: p.description || '',
      detailsHtml: p.detailsHtml || '',
      price: String(p.price ?? 0),
      mrp: String(p.mrp ?? 0),
      imageUrl: p.imageUrl,
      pdfUrl: p.pdfUrl || '',
      link: p.href,
      ageGroup: p.ageGroup || '2-5',
      badge: p.badge || '',
      badgeColor: p.badgeColor || '#ffffff',
      cardTag: p.cardTag || '',
      formatLabel: p.formatLabel || 'Printable PDF',
      rating: String(p.rating ?? 4.8),
      reviewCount: String(p.reviewCount ?? 0),
      relatedCollectionId: p.relatedCollectionId || '',
      saleEndsAt: toLocalInputDateTime(p.saleEndsAt),
      saleTotalMinutes: String(p.saleTotalMinutes ?? 180),
      order: String(p.order ?? 0),
      isPublished: p.isPublished,
    });
    setSelectedCollections((p.collections || []).map((c) => c.id));
    setCardPublicId('');
    setPdfFile(null);
    setExistingDetails(p.detailImages || []);
    onNotice(null);
  }

  async function handleCardFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingCard(true);
    onNotice(null);
    try {
      const uploaded = await uploadAdminMedia(file, 'image', 'kagaz-gully/products');
      setForm((p) => ({ ...p, imageUrl: uploaded.url }));
      setCardPublicId(uploaded.publicId);
    } catch (err) {
      onNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Card image upload failed.',
      });
    } finally {
      setUploadingCard(false);
    }
  }

  function toggleCollection(id: string) {
    setSelectedCollections((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleAddDetailFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = Array.from(e.target.files || []);
    e.target.value = '';
    if (picked.length === 0) return;

    const remaining = Math.max(0, 10 - existingDetails.length - uploadingDetailsCount);
    const batch = picked.slice(0, remaining);
    if (batch.length === 0) return;

    setUploadingDetailsCount((c) => c + batch.length);
    onNotice(null);

    await Promise.all(
      batch.map(async (file) => {
        try {
          const uploaded = await uploadAdminMedia(
            file,
            'image',
            'kagaz-gully/products/details'
          );
          setExistingDetails((prev) => [...prev, uploaded]);
        } catch (err) {
          onNotice({
            type: 'err',
            text: err instanceof Error ? err.message : 'Detail image upload failed.',
          });
        } finally {
          setUploadingDetailsCount((c) => Math.max(0, c - 1));
        }
      })
    );
  }

  function removeExistingDetail(index: number) {
    setExistingDetails((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    onNotice(null);

    try {
      const fd = new FormData();
      fd.append('title', form.title);
      if (form.slug.trim()) fd.append('slug', form.slug.trim());
      fd.append('description', form.description);
      fd.append('detailsHtml', form.detailsHtml);
      fd.append('price', form.price || '0');
      fd.append('mrp', form.mrp || '0');
      if (form.link.trim()) fd.append('link', form.link.trim());
      if (form.imageUrl.trim()) fd.append('imageUrl', form.imageUrl.trim());
      fd.append('ageGroup', form.ageGroup || '2-5');
      fd.append('badge', form.badge.trim());
      fd.append('badgeColor', form.badgeColor || '#ffffff');
      fd.append('cardTag', form.cardTag.trim());
      fd.append('formatLabel', form.formatLabel.trim() || 'Printable PDF');
      fd.append('rating', form.rating || '4.8');
      fd.append('reviewCount', form.reviewCount || '0');
      fd.append('relatedCollectionId', form.relatedCollectionId || '');
      fd.append(
        'saleEndsAt',
        form.saleEndsAt ? new Date(form.saleEndsAt).toISOString() : ''
      );
      fd.append('saleTotalMinutes', form.saleTotalMinutes || '180');
      fd.append('order', form.order || '0');
      fd.append('isPublished', String(form.isPublished));
      fd.append('collections', JSON.stringify(selectedCollections));
      fd.append('detailImages', JSON.stringify(existingDetails));
      if (cardPublicId) fd.append('cloudinaryPublicId', cardPublicId);
      if (pdfFile) {
        fd.append('pdf', pdfFile);
      } else {
        fd.append('pdfUrl', form.pdfUrl.trim());
      }

      const url = editingId
        ? `/api/admin/products/${editingId}`
        : '/api/admin/products';
      const method = editingId ? 'PATCH' : 'POST';

      const res = await fetch(url, { method, body: fd });
      const data = await res.json();
      if (!res.ok) {
        onNotice({ type: 'err', text: data.message || 'Failed to save product.' });
        return;
      }

      onNotice({
        type: 'ok',
        text: editingId ? 'Product updated!' : 'Product added!',
      });
      resetForm();
      await onRefresh();
    } catch {
      onNotice({ type: 'err', text: 'Failed to save product.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleTogglePublish(p: AdminProduct) {
    const res = await fetch(`/api/admin/products/${p.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPublished: !p.isPublished }),
    });
    if (res.ok) await onRefresh();
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
    if (res.ok) {
      if (editingId === id) resetForm();
      onNotice({ type: 'ok', text: 'Product deleted.' });
      await onRefresh();
    }
  }

  const totalDetailCount = existingDetails.length + uploadingDetailsCount;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-3xl border border-border-soft bg-surface p-6 shadow-[var(--shadow-nav)] lg:col-span-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-plum">
            {editingId ? 'Edit Product' : 'Add New Product'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-bold text-brand-red underline"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-plum">
            Product Title *
          </label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => {
              const title = e.target.value;
              const nextSlug = toSlug(title);
              setForm((p) => ({
                ...p,
                title,
                slug: slugEditedManually ? p.slug : nextSlug,
                link:
                  !slugEditedManually && (!p.link || p.link.startsWith('/products/'))
                    ? nextSlug
                      ? `/products/${nextSlug}`
                      : ''
                    : p.link,
              }));
            }}
            placeholder="e.g. Rang Utsav"
            className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-plum">
            Short Summary (Card &amp; Top Hero)
          </label>
          <textarea
            rows={2}
            value={form.description}
            onChange={(e) =>
              setForm((p) => ({ ...p, description: e.target.value }))
            }
            placeholder="2-line short summary shown on cards & top of product page..."
            className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
          />
        </div>

        <div>
          <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-bold text-plum">
              Full Product Description (HTML Supported)
            </label>
            <div className="flex flex-wrap items-center gap-1">
              {[
                { label: 'H2', tag: '<h2>Heading</h2>\n' },
                { label: 'P', tag: '<p>Paragraph text</p>\n' },
                { label: 'B', tag: '<strong>Bold</strong>' },
                { label: 'List', tag: '<ul>\n  <li>Point 1</li>\n  <li>Point 2</li>\n</ul>\n' },
              ].map((btn) => (
                <button
                  key={btn.label}
                  type="button"
                  onClick={() =>
                    setForm((p) => ({
                      ...p,
                      detailsHtml: `${p.detailsHtml}${p.detailsHtml && !p.detailsHtml.endsWith('\n') ? '\n' : ''}${btn.tag}`,
                    }))
                  }
                  className="rounded-md border border-border-soft bg-surface px-2 py-0.5 text-[11px] font-bold text-plum hover:border-brand-red hover:text-brand-red"
                >
                  +{btn.label}
                </button>
              ))}
            </div>
          </div>
          <textarea
            rows={5}
            value={form.detailsHtml}
            onChange={(e) =>
              setForm((p) => ({ ...p, detailsHtml: e.target.value }))
            }
            placeholder="<h2>What's inside this pack?</h2>&#10;<ul>&#10;  <li>10 printable activity sheets</li>&#10;  <li>Screen-free cut &amp; fold play</li>&#10;</ul>"
            className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 font-mono text-xs text-plum"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-plum">
              Selling Price (₹) *
            </label>
            <input
              type="number"
              min={0}
              required
              value={form.price}
              onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
              className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-plum">
              Cut MRP (₹)
            </label>
            <input
              type="number"
              min={0}
              value={form.mrp}
              onChange={(e) => setForm((p) => ({ ...p, mrp: e.target.value }))}
              className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-plum">Slug</label>
            <input
              type="text"
              value={form.slug}
              onChange={(e) => {
                setSlugEditedManually(true);
                setForm((p) => ({ ...p, slug: e.target.value }));
              }}
              placeholder="rang-utsav"
              className="w-full rounded-xl border border-border-soft bg-surface-muted px-3 py-2 text-sm font-semibold text-plum"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-plum">Age</label>
            <input
              type="text"
              value={form.ageGroup}
              onChange={(e) => setForm((p) => ({ ...p, ageGroup: e.target.value }))}
              className="w-full rounded-xl border border-border-soft bg-surface-muted px-3 py-2 text-sm font-semibold text-plum"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-plum">Order</label>
            <input
              type="number"
              value={form.order}
              onChange={(e) => setForm((p) => ({ ...p, order: e.target.value }))}
              className="w-full rounded-xl border border-border-soft bg-surface-muted px-3 py-2 text-sm font-semibold text-plum"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-plum">
              Card Tag (e.g. FESTIVALS)
            </label>
            <input
              type="text"
              maxLength={40}
              value={form.cardTag}
              onChange={(e) => setForm((p) => ({ ...p, cardTag: e.target.value }))}
              placeholder="FESTIVALS"
              className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-plum">
              Format Label
            </label>
            <input
              type="text"
              maxLength={50}
              value={form.formatLabel}
              onChange={(e) =>
                setForm((p) => ({ ...p, formatLabel: e.target.value }))
              }
              placeholder="Printable PDF"
              className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-plum">
              Rating (0–5)
            </label>
            <input
              type="number"
              step="0.1"
              min={0}
              max={5}
              value={form.rating}
              onChange={(e) => setForm((p) => ({ ...p, rating: e.target.value }))}
              className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-plum">
              Reviews Count
            </label>
            <input
              type="number"
              min={0}
              value={form.reviewCount}
              onChange={(e) =>
                setForm((p) => ({ ...p, reviewCount: e.target.value }))
              }
              className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-plum">
            Related Collection (3 random mini-cards next to Buy now)
          </label>
          <select
            value={form.relatedCollectionId}
            onChange={(e) =>
              setForm((p) => ({ ...p, relatedCollectionId: e.target.value }))
            }
            className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
          >
            <option value="">None (hide mini thumbnails)</option>
            {collections.map((col) => (
              <option key={col.id} value={col.id}>
                {col.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-plum">
            Sale Countdown Timer (Optional — shows only on this product)
          </label>
          <input
            type="datetime-local"
            value={form.saleEndsAt}
            onChange={(e) =>
              setForm((p) => ({ ...p, saleEndsAt: e.target.value }))
            }
            className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
          />
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {[
              { label: '+2 Hours', mins: 120 },
              { label: '+6 Hours', mins: 360 },
              { label: '+24 Hours', mins: 1440 },
            ].map((preset) => (
              <button
                key={preset.mins}
                type="button"
                onClick={() => {
                  const target = new Date(Date.now() + preset.mins * 60_000);
                  setForm((p) => ({
                    ...p,
                    saleEndsAt: toLocalInputDateTime(target.toISOString()),
                    saleTotalMinutes: String(preset.mins),
                  }));
                }}
                className="rounded-full bg-surface-muted px-2.5 py-0.5 text-[11px] font-bold text-plum hover:bg-page"
              >
                {preset.label}
              </button>
            ))}
            {form.saleEndsAt && (
              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({ ...p, saleEndsAt: '' }))
                }
                className="rounded-full bg-brand-red/10 px-2.5 py-0.5 text-[11px] font-bold text-brand-red"
              >
                Clear Sale
              </button>
            )}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-plum">
            Image Badge Tag &amp; Background Color (Top-left pill, optional)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              maxLength={40}
              value={form.badge}
              onChange={(e) => setForm((p) => ({ ...p, badge: e.target.value }))}
              placeholder="e.g. Bestseller, New, Trending"
              className="flex-1 rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
            />
            <label
              title="Pick badge background color"
              className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-border-soft bg-surface-muted px-2.5 py-1.5"
            >
              <input
                type="color"
                value={form.badgeColor}
                onChange={(e) =>
                  setForm((p) => ({ ...p, badgeColor: e.target.value }))
                }
                className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
              />
              <span className="text-[11px] font-bold text-plum uppercase">
                {form.badgeColor}
              </span>
            </label>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            {['Bestseller', 'New', 'Popular', 'Limited'].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setForm((p) => ({ ...p, badge: preset }))}
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition-colors ${
                  form.badge === preset
                    ? 'bg-plum text-white'
                    : 'bg-surface-muted text-plum hover:bg-page'
                }`}
              >
                {preset}
              </button>
            ))}
            <span className="mx-1 text-border-soft">|</span>
            {['#ffffff', '#e11d1d', '#520a38', '#facc15', '#10b981'].map(
              (hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, badgeColor: hex }))}
                  title={`Color ${hex}`}
                  style={{ backgroundColor: hex }}
                  className={`h-5 w-5 rounded-full border ${
                    form.badgeColor.toLowerCase() === hex
                      ? 'ring-2 ring-plum ring-offset-1'
                      : 'border-plum/20'
                  }`}
                />
              )
            )}
            {form.badge && (
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, badge: '' }))}
                className="rounded-full bg-brand-red/10 px-2.5 py-0.5 text-[11px] font-bold text-brand-red"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-plum">
            Tag Collections (Auto-shows in sections using these tags)
          </label>
          {collections.length === 0 ? (
            <p className="rounded-xl bg-surface-muted px-3 py-2 text-xs font-semibold text-ink-muted">
              Create a Collection first in the Collections tab.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {collections.map((col) => {
                const active = selectedCollections.includes(col.id);
                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => toggleCollection(col.id)}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                      active
                        ? 'bg-plum text-white'
                        : 'border border-border-soft bg-surface-muted text-plum hover:bg-page'
                    }`}
                  >
                    {col.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Printable PDF Upload (Private — delivered after payment) */}
        <div className="rounded-xl border border-border-soft bg-surface-muted/60 p-3">
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1">
            <label className="inline-flex items-center gap-1.5 text-xs font-bold text-plum">
              <FileText className="h-3.5 w-3.5 text-brand-red" />
              <span>Printable PDF File (Sent via Email after Payment)</span>
            </label>
            <span className="text-[11px] font-semibold text-ink-muted">
              Max 20 MB • Private
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-dashed border-plum/30 bg-white px-3 py-2 text-xs font-bold text-plum hover:border-brand-red hover:text-brand-red">
              <Upload className="h-3.5 w-3.5" />
              <span>
                {pdfFile
                  ? pdfFile.name
                  : form.pdfUrl
                    ? 'Replace PDF file'
                    : 'Choose PDF file'}
              </span>
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null;
                  e.target.value = '';
                  setPdfFile(file);
                }}
                className="hidden"
              />
            </label>

            {(pdfFile || form.pdfUrl) && (
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                {pdfFile ? 'Ready to upload' : 'PDF attached'}
              </span>
            )}
          </div>
        </div>

        {/* 1. Card Banner Image */}
        <div>
          <div className="mb-1 flex flex-wrap items-center justify-between gap-1">
            <label className="block text-xs font-bold text-plum">
              1. Card Banner Image (4-Card Grid) *
            </label>
            <span className="text-[11px] font-semibold text-ink-muted">
              960 × 540 px (16:9) • Max 5 MB
            </span>
          </div>
          <label className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-plum/30 bg-surface-muted px-4 py-3 text-center text-xs font-bold text-plum hover:bg-page">
            <span className="inline-flex items-center gap-2">
              {uploadingCard ? (
                <Loader2 className="h-4 w-4 animate-spin text-brand-red" />
              ) : (
                <Upload className="h-4 w-4 text-brand-red" />
              )}
              <span>
                {uploadingCard
                  ? 'Uploading to Cloudinary...'
                  : form.imageUrl
                    ? 'Image uploaded (click to replace)'
                    : 'Choose Card Image (PNG / JPG / WebP)'}
              </span>
            </span>
            <span className="text-[11px] font-medium text-ink-muted">
              Shown on Homepage &amp; Collection cards (16:9 ratio)
            </span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleCardFileChange}
              className="hidden"
            />
          </label>
          <input
            type="text"
            value={form.imageUrl}
            onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
            placeholder="Or paste Card Image URL (https://res.cloudinary.com/...)"
            className="mt-2 w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-xs font-semibold text-plum"
          />
        </div>

        {/* 2. Detail Page Multi-Image Gallery with + Button */}
        <div>
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1">
            <label className="block text-xs font-bold text-plum">
              2. Product Detail Page Gallery ({totalDetailCount}/10)
            </label>
            <span className="text-[11px] font-semibold text-ink-muted">
              800 × 1000 px (4:5) • Max 5 MB each
            </span>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {existingDetails.map((img, idx) => (
              <div
                key={`${img.url}-${idx}`}
                className="relative h-18 w-18 overflow-hidden rounded-xl border border-border-soft bg-surface-muted"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.url}
                  alt={`Detail ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => removeExistingDetail(idx)}
                  aria-label="Remove image"
                  className="absolute top-1 right-1 rounded-full bg-plum/85 p-0.5 text-white hover:bg-brand-red"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}

            {uploadingDetailsCount > 0 && (
              <div className="flex h-18 w-18 flex-col items-center justify-center gap-1 rounded-xl border border-brand-red/40 bg-brand-red/5 text-brand-red">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-[10px] font-bold">
                  {uploadingDetailsCount} left
                </span>
              </div>
            )}

            {totalDetailCount < 10 && (
              <label
                title="Click + to add detail page images"
                className="flex h-18 w-18 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-xl border-2 border-dashed border-plum/35 bg-surface-muted text-plum transition-colors hover:border-brand-red hover:bg-page hover:text-brand-red"
              >
                <Plus className="h-5 w-5 stroke-[2.5]" />
                <span className="text-[10px] font-bold">Add</span>
                <input
                  type="file"
                  multiple
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handleAddDetailFiles}
                  className="hidden"
                />
              </label>
            )}
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm font-bold text-plum">
          <input
            type="checkbox"
            checked={form.isPublished}
            onChange={(e) =>
              setForm((p) => ({ ...p, isPublished: e.target.checked }))
            }
            className="h-4 w-4 accent-brand-red"
          />
          <span>Published</span>
        </label>

        <button
          type="submit"
          disabled={saving || isUploadingAny}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-red px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-red-hover disabled:opacity-60"
        >
          {saving || isUploadingAny ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          <span>
            {isUploadingAny
              ? 'Uploading media...'
              : editingId
                ? 'Update Product'
                : 'Save Product'}
          </span>
        </button>
      </form>

      <div className="space-y-4 rounded-3xl border border-border-soft bg-surface p-6 shadow-[var(--shadow-nav)] lg:col-span-7">
        <h2 className="font-display text-xl font-bold text-plum">
          All Products ({products.length})
        </h2>

        {products.length === 0 ? (
          <p className="rounded-2xl bg-surface-muted p-6 text-center text-sm font-semibold text-ink-muted">
            No products yet. Add your first product on the left!
          </p>
        ) : (
          <div className="space-y-3">
            {products.map((p) => {
              const isEditing = editingId === p.id;
              return (
              <div
                key={p.id}
                className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl p-3 transition-all ${
                  isEditing
                    ? 'border-2 border-brand-red bg-brand-red/5 ring-2 ring-brand-red/15'
                    : 'border border-border-soft bg-surface-muted'
                }`}
              >
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.imageUrl}
                    alt={p.title}
                    className="h-14 w-20 rounded-xl border border-border-soft object-cover"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-plum">{p.title}</p>
                      {isEditing && (
                        <span className="rounded-full bg-brand-red px-2 py-0.5 text-[10px] font-bold text-white">
                          Editing
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-ink-muted">
                      ₹{p.price} {p.mrp > p.price ? `(MRP ₹${p.mrp})` : ''} •{' '}
                      {p.collections.map((c) => c.name).join(', ') || 'No collection'} •{' '}
                      {(p.detailImages?.length || 0)} gallery imgs
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(p)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                      p.isPublished
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {p.isPublished ? (
                      <Eye className="h-3.5 w-3.5" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                    <span>{p.isPublished ? 'Live' : 'Draft'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(p)}
                    aria-label={`Edit ${p.title}`}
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
                    onClick={() => handleDelete(p.id)}
                    aria-label={`Delete ${p.title}`}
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
  );
}
