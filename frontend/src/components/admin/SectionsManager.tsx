'use client';

import { useState } from 'react';
import { Eye, EyeOff, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import type { AdminCollection } from './CollectionsManager';

export interface AdminSection {
  id: string;
  title: string;
  subtitle: string;
  rightLabel: string;
  rightHref: string;
  collectionId: string;
  collectionName: string;
  limit: number;
  order: number;
  placement?: 'top' | 'bottom';
  isPublished: boolean;
}

interface SectionsManagerProps {
  sections: AdminSection[];
  collections: AdminCollection[];
  onRefresh: () => Promise<void>;
  onNotice: (notice: { type: 'ok' | 'err'; text: string } | null) => void;
}

const EMPTY_FORM = {
  title: '',
  subtitle: '',
  rightLabel: 'Sample pricing',
  rightHref: '',
  collectionId: '',
  limit: '6',
  order: '0',
  placement: 'top' as 'top' | 'bottom',
  isPublished: true,
};

export function SectionsManager({
  sections,
  collections,
  onRefresh,
  onNotice,
}: SectionsManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  function startEdit(s: AdminSection) {
    setEditingId(s.id);
    setForm({
      title: s.title,
      subtitle: s.subtitle,
      rightLabel: s.rightLabel,
      rightHref: s.rightHref,
      collectionId: s.collectionId,
      limit: String(s.limit ?? 6),
      order: String(s.order ?? 0),
      placement: s.placement === 'bottom' ? 'bottom' : 'top',
      isPublished: s.isPublished,
    });
    onNotice(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    onNotice(null);

    try {
      const url = editingId
        ? `/api/admin/sections/${editingId}`
        : '/api/admin/sections';
      const method = editingId ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          limit: Number(form.limit) || 6,
          order: Number(form.order) || 0,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        onNotice({ type: 'err', text: data.message || 'Failed to save section.' });
        return;
      }

      onNotice({
        type: 'ok',
        text: editingId ? 'Section updated!' : 'Custom section created!',
      });
      resetForm();
      await onRefresh();
    } catch {
      onNotice({ type: 'err', text: 'Failed to save section.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleTogglePublish(s: AdminSection) {
    const res = await fetch(`/api/admin/sections/${s.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPublished: !s.isPublished }),
    });
    if (res.ok) await onRefresh();
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/admin/sections/${id}`, { method: 'DELETE' });
    if (res.ok) {
      if (editingId === id) resetForm();
      onNotice({ type: 'ok', text: 'Section deleted.' });
      await onRefresh();
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-3xl border border-border-soft bg-surface p-6 shadow-[var(--shadow-nav)] lg:col-span-5"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-plum">
            {editingId ? 'Edit Custom Section' : 'Create Custom Section'}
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
            Section Title *
          </label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="e.g. Shop activity packs"
            className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-plum">
            Subtitle
          </label>
          <input
            type="text"
            value={form.subtitle}
            onChange={(e) => setForm((p) => ({ ...p, subtitle: e.target.value }))}
            placeholder="e.g. 11 printable PDFs • Ages 2–5"
            className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-plum">
            Collection Tag * (Auto-loads all products in this collection)
          </label>
          <select
            required
            value={form.collectionId}
            onChange={(e) =>
              setForm((p) => ({ ...p, collectionId: e.target.value }))
            }
            className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
          >
            <option value="">Select a collection...</option>
            {collections.map((col) => (
              <option key={col.id} value={col.id}>
                {col.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-plum">
            Homepage Placement
          </label>
          <select
            value={form.placement}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                placement: e.target.value as 'top' | 'bottom',
              }))
            }
            className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
          >
            <option value="top">Top (Above About Section)</option>
            <option value="bottom">Bottom (Below Find Activity Banner)</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-plum">
              Right Label
            </label>
            <input
              type="text"
              value={form.rightLabel}
              onChange={(e) =>
                setForm((p) => ({ ...p, rightLabel: e.target.value }))
              }
              placeholder="Sample pricing"
              className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-plum">
              Right Link (optional)
            </label>
            <input
              type="text"
              value={form.rightHref}
              onChange={(e) =>
                setForm((p) => ({ ...p, rightHref: e.target.value }))
              }
              placeholder="/activity-packs"
              className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-plum">
              Max Products
            </label>
            <input
              type="number"
              min={1}
              max={24}
              value={form.limit}
              onChange={(e) => setForm((p) => ({ ...p, limit: e.target.value }))}
              className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-plum">
              Display Order
            </label>
            <input
              type="number"
              value={form.order}
              onChange={(e) => setForm((p) => ({ ...p, order: e.target.value }))}
              className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
            />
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
          <span>Show on Homepage</span>
        </label>

        <button
          type="submit"
          disabled={saving}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-red px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-red-hover disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          <span>{editingId ? 'Update Section' : 'Add Section to Homepage'}</span>
        </button>
      </form>

      <div className="space-y-4 rounded-3xl border border-border-soft bg-surface p-6 shadow-[var(--shadow-nav)] lg:col-span-7">
        <h2 className="font-display text-xl font-bold text-plum">
          Homepage Custom Sections ({sections.length})
        </h2>

        {sections.length === 0 ? (
          <p className="rounded-2xl bg-surface-muted p-6 text-center text-sm font-semibold text-ink-muted">
            No custom sections yet. Pick a Collection tag on the left to create one!
          </p>
        ) : (
          <div className="space-y-3">
            {sections.map((s) => {
              const isEditing = editingId === s.id;
              return (
              <div
                key={s.id}
                className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl px-4 py-3 transition-all ${
                  isEditing
                    ? 'border-2 border-brand-red bg-brand-red/5 ring-2 ring-brand-red/15'
                    : 'border border-border-soft bg-surface-muted'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-plum">{s.title}</p>
                    <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-extrabold uppercase text-plum">
                      {s.placement === 'bottom' ? 'Below Banner' : 'Top'}
                    </span>
                    {isEditing && (
                      <span className="rounded-full bg-brand-red px-2 py-0.5 text-[10px] font-bold text-white">
                        Editing
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-semibold text-ink-muted">
                    Collection: <span className="text-plum">{s.collectionName}</span> •
                    Max {s.limit} • Order #{s.order}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(s)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                      s.isPublished
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {s.isPublished ? (
                      <Eye className="h-3.5 w-3.5" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                    <span>{s.isPublished ? 'Live' : 'Draft'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(s)}
                    aria-label={`Edit ${s.title}`}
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
                    onClick={() => handleDelete(s.id)}
                    aria-label={`Delete ${s.title}`}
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
