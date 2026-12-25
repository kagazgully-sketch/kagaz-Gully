'use client';

import { useState } from 'react';
import { Eye, EyeOff, Loader2, Pencil, Plus, Tag, Trash2 } from 'lucide-react';

export interface AdminCoupon {
  id: string;
  code: string;
  title: string;
  discountType: 'percent' | 'flat';
  discountValue: number;
  minOrderAmount: number;
  maxDiscount: number;
  isActive: boolean;
  expiresAt: string;
}

interface CouponsManagerProps {
  coupons: AdminCoupon[];
  onRefresh: () => Promise<void>;
  onNotice: (notice: { type: 'ok' | 'err'; text: string } | null) => void;
}

const EMPTY_FORM = {
  code: '',
  title: '',
  discountType: 'percent' as 'percent' | 'flat',
  discountValue: '20',
  minOrderAmount: '0',
  maxDiscount: '0',
  isActive: true,
  expiresAt: '',
};

export function CouponsManager({
  coupons,
  onRefresh,
  onNotice,
}: CouponsManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  function startEdit(c: AdminCoupon) {
    setEditingId(c.id);
    setForm({
      code: c.code,
      title: c.title || '',
      discountType: c.discountType,
      discountValue: String(c.discountValue),
      minOrderAmount: String(c.minOrderAmount ?? 0),
      maxDiscount: String(c.maxDiscount ?? 0),
      isActive: c.isActive,
      expiresAt: c.expiresAt ? c.expiresAt.slice(0, 10) : '',
    });
    onNotice(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    onNotice(null);

    try {
      const url = editingId
        ? `/api/admin/coupons/${editingId}`
        : '/api/admin/coupons';
      const method = editingId ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: form.code.trim().toUpperCase(),
          title: form.title.trim(),
          discountType: form.discountType,
          discountValue: Number(form.discountValue) || 0,
          minOrderAmount: Number(form.minOrderAmount) || 0,
          maxDiscount: Number(form.maxDiscount) || 0,
          isActive: form.isActive,
          expiresAt: form.expiresAt ? new Date(form.expiresAt).toISOString() : '',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        onNotice({ type: 'err', text: data.message || 'Failed to save coupon.' });
        return;
      }

      onNotice({
        type: 'ok',
        text: editingId ? 'Coupon updated!' : 'Coupon created!',
      });
      resetForm();
      await onRefresh();
    } catch {
      onNotice({ type: 'err', text: 'Failed to save coupon.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(c: AdminCoupon) {
    const res = await fetch(`/api/admin/coupons/${c.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !c.isActive }),
    });
    if (res.ok) await onRefresh();
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/admin/coupons/${id}`, { method: 'DELETE' });
    if (res.ok) {
      if (editingId === id) resetForm();
      onNotice({ type: 'ok', text: 'Coupon deleted.' });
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
            {editingId ? 'Edit Coupon' : 'Create Coupon'}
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

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-plum">
              Coupon Code *
            </label>
            <input
              type="text"
              required
              value={form.code}
              onChange={(e) =>
                setForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))
              }
              placeholder="KIDS20"
              className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-extrabold uppercase text-plum"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-plum">
              Discount Type
            </label>
            <select
              value={form.discountType}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  discountType: e.target.value as 'percent' | 'flat',
                }))
              }
              className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
            >
              <option value="percent">Percent (%)</option>
              <option value="flat">Flat (₹)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-plum">
            Offer Title (shown in Cart Drawer)
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="Get 20% off on your order!"
            className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-plum">
              Value *
            </label>
            <input
              type="number"
              min={1}
              required
              value={form.discountValue}
              onChange={(e) =>
                setForm((p) => ({ ...p, discountValue: e.target.value }))
              }
              className="w-full rounded-xl border border-border-soft bg-surface-muted px-3 py-2 text-sm font-semibold text-plum"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-plum">
              Min Order (₹)
            </label>
            <input
              type="number"
              min={0}
              value={form.minOrderAmount}
              onChange={(e) =>
                setForm((p) => ({ ...p, minOrderAmount: e.target.value }))
              }
              className="w-full rounded-xl border border-border-soft bg-surface-muted px-3 py-2 text-sm font-semibold text-plum"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-plum">
              Max Off (₹)
            </label>
            <input
              type="number"
              min={0}
              value={form.maxDiscount}
              onChange={(e) =>
                setForm((p) => ({ ...p, maxDiscount: e.target.value }))
              }
              className="w-full rounded-xl border border-border-soft bg-surface-muted px-3 py-2 text-sm font-semibold text-plum"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-plum">
            Expiry Date (optional)
          </label>
          <input
            type="date"
            value={form.expiresAt}
            onChange={(e) =>
              setForm((p) => ({ ...p, expiresAt: e.target.value }))
            }
            className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
          />
        </div>

        <label className="flex items-center gap-2 text-sm font-bold text-plum">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) =>
              setForm((p) => ({ ...p, isActive: e.target.checked }))
            }
            className="h-4 w-4 accent-brand-red"
          />
          <span>Active (visible in Cart Drawer)</span>
        </label>

        <button
          type="submit"
          disabled={saving}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-red px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-red-hover disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          <span>{editingId ? 'Update Coupon' : 'Create Coupon'}</span>
        </button>
      </form>

      <div className="space-y-4 rounded-3xl border border-border-soft bg-surface p-6 shadow-[var(--shadow-nav)] lg:col-span-7">
        <h2 className="font-display text-xl font-bold text-plum">
          All Coupons ({coupons.length})
        </h2>

        {coupons.length === 0 ? (
          <p className="rounded-2xl bg-surface-muted p-6 text-center text-sm font-semibold text-ink-muted">
            No coupons yet. Create one on the left (e.g. KIDS20).
          </p>
        ) : (
          <div className="space-y-3">
            {coupons.map((c) => {
              const isEditing = editingId === c.id;
              return (
              <div
                key={c.id}
                className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl px-4 py-3 transition-all ${
                  isEditing
                    ? 'border-2 border-brand-red bg-brand-red/5 ring-2 ring-brand-red/15'
                    : 'border border-border-soft bg-surface-muted'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-brand-red">
                    <Tag className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-extrabold text-plum">
                        {c.code} —{' '}
                        <span className="text-brand-red">
                          {c.discountType === 'percent'
                            ? `${c.discountValue}% OFF`
                            : `₹${c.discountValue} OFF`}
                        </span>
                      </p>
                      {isEditing && (
                        <span className="rounded-full bg-brand-red px-2 py-0.5 text-[10px] font-bold text-white">
                          Editing
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-ink-muted">
                      {c.title || 'Discount offer'} • Min ₹{c.minOrderAmount}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(c)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                      c.isActive
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {c.isActive ? (
                      <Eye className="h-3.5 w-3.5" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                    <span>{c.isActive ? 'Active' : 'Paused'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(c)}
                    aria-label={`Edit ${c.code}`}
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
                    onClick={() => handleDelete(c.id)}
                    aria-label={`Delete ${c.code}`}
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
