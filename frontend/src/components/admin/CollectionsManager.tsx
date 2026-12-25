'use client';

import { useState } from 'react';
import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react';

export interface AdminCollection {
  id: string;
  name: string;
  slug: string;
  description: string;
  isActive: boolean;
}

interface CollectionsManagerProps {
  collections: AdminCollection[];
  onRefresh: () => Promise<void>;
  onNotice: (notice: { type: 'ok' | 'err'; text: string } | null) => void;
}

export function CollectionsManager({
  collections,
  onRefresh,
  onNotice,
}: CollectionsManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugEdited, setSlugEdited] = useState(false);
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);

  function toSlug(text: string) {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function resetForm() {
    setEditingId(null);
    setName('');
    setSlug('');
    setSlugEdited(false);
    setDescription('');
  }

  function startEdit(col: AdminCollection) {
    setEditingId(col.id);
    setName(col.name);
    setSlug(col.slug);
    setSlugEdited(false);
    setDescription(col.description || '');
    onNotice(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    onNotice(null);

    try {
      const url = editingId
        ? `/api/admin/collections/${editingId}`
        : '/api/admin/collections';
      const method = editingId ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, slug, description }),
      });

      const data = await res.json();
      if (!res.ok) {
        onNotice({ type: 'err', text: data.message || 'Failed to save collection.' });
        return;
      }

      onNotice({
        type: 'ok',
        text: editingId ? 'Collection updated!' : 'Collection created!',
      });
      resetForm();
      await onRefresh();
    } catch {
      onNotice({ type: 'err', text: 'Failed to save collection.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    onNotice(null);
    const res = await fetch(`/api/admin/collections/${id}`, { method: 'DELETE' });
    if (res.ok) {
      if (editingId === id) resetForm();
      onNotice({ type: 'ok', text: 'Collection deleted.' });
      await onRefresh();
    } else {
      const data = await res.json().catch(() => ({}));
      onNotice({ type: 'err', text: data.message || 'Failed to delete collection.' });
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
            {editingId ? 'Edit Collection' : 'Create Collection'}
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
            Collection Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => {
              const val = e.target.value;
              setName(val);
              if (!slugEdited) setSlug(toSlug(val));
            }}
            placeholder="e.g. Activity Packs"
            className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-plum">
            Slug (auto-filled)
          </label>
          <input
            type="text"
            value={slug}
            onChange={(e) => {
              setSlugEdited(true);
              setSlug(e.target.value);
            }}
            placeholder="activity-packs"
            className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-plum">
            Description (optional)
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description for this collection..."
            className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-red px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-red-hover disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          <span>{editingId ? 'Update Collection' : 'Create Collection'}</span>
        </button>
      </form>

      <div className="space-y-4 rounded-3xl border border-border-soft bg-surface p-6 shadow-[var(--shadow-nav)] lg:col-span-7">
        <h2 className="font-display text-xl font-bold text-plum">
          All Collections ({collections.length})
        </h2>

        {collections.length === 0 ? (
          <p className="rounded-2xl bg-surface-muted p-6 text-center text-sm font-semibold text-ink-muted">
            No collections yet. Create one on the left (e.g. &ldquo;Activity Packs&rdquo;).
          </p>
        ) : (
          <div className="space-y-3">
            {collections.map((col) => {
              const isEditing = editingId === col.id;
              return (
              <div
                key={col.id}
                className={`flex items-center justify-between gap-4 rounded-2xl px-4 py-3 transition-all ${
                  isEditing
                    ? 'border-2 border-brand-red bg-brand-red/5 ring-2 ring-brand-red/15'
                    : 'border border-border-soft bg-surface-muted'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-plum">{col.name}</p>
                    {isEditing && (
                      <span className="rounded-full bg-brand-red px-2 py-0.5 text-[10px] font-bold text-white">
                        Editing
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-semibold text-ink-muted">
                    /{col.slug}
                    {col.description ? ` • ${col.description}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(col)}
                    aria-label={`Edit ${col.name}`}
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
                    onClick={() => handleDelete(col.id)}
                    aria-label={`Delete ${col.name}`}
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
