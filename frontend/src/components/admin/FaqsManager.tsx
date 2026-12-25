'use client';

import { useState } from 'react';
import { Eye, EyeOff, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';

export interface AdminFaq {
  id: string;
  question: string;
  answer: string;
  order: number;
  isPublished: boolean;
}

interface FaqsManagerProps {
  faqs: AdminFaq[];
  onRefresh: () => Promise<void>;
  onNotice: (notice: { type: 'ok' | 'err'; text: string } | null) => void;
}

const EMPTY_FORM = {
  question: '',
  answer: '',
  order: '0',
  isPublished: true,
};

export function FaqsManager({ faqs, onRefresh, onNotice }: FaqsManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  function startEdit(f: AdminFaq) {
    setEditingId(f.id);
    setForm({
      question: f.question,
      answer: f.answer,
      order: String(f.order ?? 0),
      isPublished: f.isPublished,
    });
    onNotice(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    onNotice(null);

    try {
      const url = editingId ? `/api/admin/faqs/${editingId}` : '/api/admin/faqs';
      const method = editingId ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: form.question.trim(),
          answer: form.answer.trim(),
          order: Number(form.order) || 0,
          isPublished: form.isPublished,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        onNotice({ type: 'err', text: data.message || 'Failed to save FAQ.' });
        return;
      }

      onNotice({
        type: 'ok',
        text: editingId ? 'FAQ updated!' : 'FAQ added!',
      });
      resetForm();
      await onRefresh();
    } catch {
      onNotice({ type: 'err', text: 'Failed to save FAQ.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleTogglePublish(f: AdminFaq) {
    const res = await fetch(`/api/admin/faqs/${f.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPublished: !f.isPublished }),
    });
    if (res.ok) await onRefresh();
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/admin/faqs/${id}`, { method: 'DELETE' });
    if (res.ok) {
      if (editingId === id) resetForm();
      onNotice({ type: 'ok', text: 'FAQ deleted.' });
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
            {editingId ? 'Edit FAQ' : 'Add New FAQ'}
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
            Question *
          </label>
          <input
            type="text"
            required
            value={form.question}
            onChange={(e) => setForm((p) => ({ ...p, question: e.target.value }))}
            placeholder="e.g. Do I need to print the whole pack?"
            className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-plum">
            Answer *
          </label>
          <textarea
            rows={4}
            required
            value={form.answer}
            onChange={(e) => setForm((p) => ({ ...p, answer: e.target.value }))}
            placeholder="Write a helpful, clear answer for parents..."
            className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-plum">
              Sort Order
            </label>
            <input
              type="number"
              value={form.order}
              onChange={(e) => setForm((p) => ({ ...p, order: e.target.value }))}
              className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
            />
          </div>
          <label className="flex items-center gap-2 pt-5 text-sm font-bold text-plum">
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
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-red px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-red-hover disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          <span>{editingId ? 'Update FAQ' : 'Add FAQ'}</span>
        </button>
      </form>

      <div className="space-y-4 rounded-3xl border border-border-soft bg-surface p-6 shadow-[var(--shadow-nav)] lg:col-span-7">
        <h2 className="font-display text-xl font-bold text-plum">
          All FAQs ({faqs.length})
        </h2>

        {faqs.length === 0 ? (
          <p className="rounded-2xl bg-surface-muted p-6 text-center text-sm font-semibold text-ink-muted">
            No custom FAQs yet (default parent FAQs are shown until you add your own).
          </p>
        ) : (
          <div className="space-y-3">
            {faqs.map((f) => {
              const isEditing = editingId === f.id;
              return (
                <div
                  key={f.id}
                  className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl px-4 py-3 transition-all ${
                    isEditing
                      ? 'border-2 border-brand-red bg-brand-red/5 ring-2 ring-brand-red/15'
                      : 'border border-border-soft bg-surface-muted'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate font-bold text-plum">{f.question}</p>
                      {isEditing && (
                        <span className="shrink-0 rounded-full bg-brand-red px-2 py-0.5 text-[10px] font-bold text-white">
                          Editing
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs font-semibold text-ink-muted">
                      Order #{f.order} • {f.answer}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleTogglePublish(f)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                        f.isPublished
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {f.isPublished ? (
                        <Eye className="h-3.5 w-3.5" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5" />
                      )}
                      <span>{f.isPublished ? 'Live' : 'Draft'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(f)}
                      aria-label={`Edit ${f.question}`}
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
                      onClick={() => handleDelete(f.id)}
                      aria-label={`Delete ${f.question}`}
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
