'use client';

import { useState } from 'react';
import { ArrowDown, ArrowUp, Loader2, Plus, Save, Trash2 } from 'lucide-react';
import type { AdminCollection } from './CollectionsManager';

export interface NavLinkItem {
  label: string;
  href: string;
  collectionSlug?: string;
}

interface NavbarManagerProps {
  initialLinks: NavLinkItem[];
  initialCtaText: string;
  initialCtaHref: string;
  collections: AdminCollection[];
  onNotice: (notice: { type: 'ok' | 'err'; text: string } | null) => void;
}

export function NavbarManager({
  initialLinks,
  initialCtaText,
  initialCtaHref,
  collections,
  onNotice,
}: NavbarManagerProps) {
  const [links, setLinks] = useState<NavLinkItem[]>(initialLinks);
  const [ctaText, setCtaText] = useState(initialCtaText);
  const [ctaHref, setCtaHref] = useState(initialCtaHref);
  const [saving, setSaving] = useState(false);

  // Quick add form
  const [newLabel, setNewLabel] = useState('');
  const [newCollectionSlug, setNewCollectionSlug] = useState('');
  const [newCustomHref, setNewCustomHref] = useState('');

  function handleAddTab(e: React.FormEvent) {
    e.preventDefault();
    const label = newLabel.trim();
    const href = newCollectionSlug
      ? `/collections/${newCollectionSlug}`
      : newCustomHref.trim();

    if (!label || !href) {
      onNotice({ type: 'err', text: 'Tab label and collection or link are required.' });
      return;
    }

    setLinks((prev) => [
      ...prev,
      { label, href, collectionSlug: newCollectionSlug },
    ]);
    setNewLabel('');
    setNewCollectionSlug('');
    setNewCustomHref('');
    onNotice(null);
  }

  function updateLink(index: number, patch: Partial<NavLinkItem>) {
    setLinks((prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...patch } : item))
    );
  }

  function moveLink(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= links.length) return;
    setLinks((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  function removeLink(index: number) {
    setLinks((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSaveNavbar() {
    setSaving(true);
    onNotice(null);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          navLinks: links,
          navCtaText: ctaText,
          navCtaHref: ctaHref,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotice({ type: 'err', text: data.message || 'Failed to save navbar.' });
        return;
      }
      onNotice({ type: 'ok', text: 'Navbar updated live!' });
    } catch {
      onNotice({ type: 'err', text: 'Failed to save navbar.' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Add New Navbar Tab */}
      <form
        onSubmit={handleAddTab}
        className="space-y-4 rounded-3xl border border-border-soft bg-surface p-6 shadow-[var(--shadow-nav)] lg:col-span-5"
      >
        <h2 className="font-display text-xl font-bold text-plum">
          Add Navbar Tab
        </h2>

        <div>
          <label className="mb-1 block text-xs font-bold text-plum">
            Tab Label *
          </label>
          <input
            type="text"
            required
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder="e.g. Festival Packs"
            className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-plum">
            Link to a Collection (Recommended)
          </label>
          <select
            value={newCollectionSlug}
            onChange={(e) => {
              const slug = e.target.value;
              setNewCollectionSlug(slug);
              if (slug) {
                const col = collections.find((c) => c.slug === slug);
                if (col && !newLabel.trim()) setNewLabel(col.name);
              }
            }}
            className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
          >
            <option value="">-- Or enter custom URL below --</option>
            {collections.map((col) => (
              <option key={col.id} value={col.slug}>
                {col.name} (/collections/{col.slug})
              </option>
            ))}
          </select>
        </div>

        {!newCollectionSlug && (
          <div>
            <label className="mb-1 block text-xs font-bold text-plum">
              Custom URL / Path
            </label>
            <input
              type="text"
              value={newCustomHref}
              onChange={(e) => setNewCustomHref(e.target.value)}
              placeholder="/about or /kids-news-desk"
              className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
            />
          </div>
        )}

        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-plum/25 bg-surface-muted px-4 py-2.5 text-sm font-bold text-plum transition-colors hover:bg-page"
        >
          <Plus className="h-4 w-4" />
          <span>Add Tab to List</span>
        </button>

        <div className="border-t border-border-soft pt-4 space-y-3">
          <h3 className="text-sm font-bold text-plum">Navbar Red CTA Button</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-plum">
                Button Text
              </label>
              <input
                type="text"
                value={ctaText}
                onChange={(e) => setCtaText(e.target.value)}
                className="w-full rounded-xl border border-border-soft bg-surface-muted px-3 py-2 text-sm font-semibold text-plum"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-plum">
                Button Link
              </label>
              <input
                type="text"
                value={ctaHref}
                onChange={(e) => setCtaHref(e.target.value)}
                className="w-full rounded-xl border border-border-soft bg-surface-muted px-3 py-2 text-sm font-semibold text-plum"
              />
            </div>
          </div>
        </div>
      </form>

      {/* Edit / Reorder Existing Tabs */}
      <div className="space-y-4 rounded-3xl border border-border-soft bg-surface p-6 shadow-[var(--shadow-nav)] lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-plum">
            Active Navbar Tabs ({links.length})
          </h2>
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveNavbar}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-red px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-red-hover disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>Save Navbar</span>
          </button>
        </div>

        {links.length === 0 ? (
          <p className="rounded-2xl bg-surface-muted p-6 text-center text-sm font-semibold text-ink-muted">
            No navbar tabs. Add one on the left and click Save Navbar.
          </p>
        ) : (
          <div className="space-y-3">
            {links.map((item, idx) => (
              <div
                key={`${item.label}-${idx}`}
                className="grid items-center gap-3 rounded-2xl border border-border-soft bg-surface-muted p-3 sm:grid-cols-12"
              >
                <div className="sm:col-span-4">
                  <input
                    type="text"
                    value={item.label}
                    onChange={(e) => updateLink(idx, { label: e.target.value })}
                    aria-label="Tab label"
                    className="w-full rounded-lg border border-border-soft bg-surface px-3 py-1.5 text-sm font-bold text-plum"
                  />
                </div>

                <div className="sm:col-span-5">
                  <select
                    value={item.collectionSlug || ''}
                    onChange={(e) => {
                      const slug = e.target.value;
                      updateLink(idx, {
                        collectionSlug: slug,
                        href: slug ? `/collections/${slug}` : item.href,
                      });
                    }}
                    aria-label="Collection link"
                    className="mb-1.5 w-full rounded-lg border border-border-soft bg-surface px-2.5 py-1 text-xs font-semibold text-plum"
                  >
                    <option value="">Custom URL</option>
                    {collections.map((col) => (
                      <option key={col.id} value={col.slug}>
                        Collection: {col.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={item.href}
                    onChange={(e) =>
                      updateLink(idx, {
                        href: e.target.value,
                        collectionSlug: '',
                      })
                    }
                    aria-label="Tab URL"
                    className="w-full rounded-lg border border-border-soft bg-surface px-2.5 py-1 text-xs font-semibold text-ink-muted"
                  />
                </div>

                <div className="flex items-center justify-end gap-1 sm:col-span-3">
                  <button
                    type="button"
                    onClick={() => moveLink(idx, -1)}
                    disabled={idx === 0}
                    aria-label="Move up"
                    className="rounded-lg bg-surface p-1.5 text-plum disabled:opacity-40"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveLink(idx, 1)}
                    disabled={idx === links.length - 1}
                    aria-label="Move down"
                    className="rounded-lg bg-surface p-1.5 text-plum disabled:opacity-40"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeLink(idx)}
                    aria-label="Remove tab"
                    className="rounded-lg bg-brand-red/10 p-1.5 text-brand-red hover:bg-brand-red/20"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
