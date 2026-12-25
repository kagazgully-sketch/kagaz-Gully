'use client';

import { useState } from 'react';
import {
  Eye,
  EyeOff,
  Film,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { uploadAdminMedia } from '@/lib/adminUpload';
import type { AdminProduct } from './ProductsManager';

export interface AdminPlayVideo {
  id: string;
  title: string;
  videoUrl: string;
  thumbnailUrl: string;
  productId: string;
  productTitle: string;
  productHref: string;
  order: number;
  isPublished: boolean;
}

interface VideosManagerProps {
  videos: AdminPlayVideo[];
  products: AdminProduct[];
  onRefresh: () => Promise<void>;
  onNotice: (notice: { type: 'ok' | 'err'; text: string } | null) => void;
}

const EMPTY_FORM = {
  productId: '',
  videoUrl: '',
  thumbnailUrl: '',
  order: '0',
  isPublished: true,
};

export function VideosManager({
  videos,
  products,
  onRefresh,
  onNotice,
}: VideosManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [videoPublicId, setVideoPublicId] = useState('');
  const [thumbPublicId, setThumbPublicId] = useState('');
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [saving, setSaving] = useState(false);

  const isUploadingAny = uploadingVideo || uploadingThumb;

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setVideoPublicId('');
    setThumbPublicId('');
  }

  function startEdit(v: AdminPlayVideo) {
    setEditingId(v.id);
    setForm({
      productId: v.productId,
      videoUrl: v.videoUrl,
      thumbnailUrl: v.thumbnailUrl || '',
      order: String(v.order ?? 0),
      isPublished: v.isPublished,
    });
    setVideoPublicId('');
    setThumbPublicId('');
    onNotice(null);
  }

  async function handleVideoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingVideo(true);
    onNotice(null);
    try {
      const uploaded = await uploadAdminMedia(file, 'video', 'kagaz-gully/videos');
      setForm((p) => ({ ...p, videoUrl: uploaded.url }));
      setVideoPublicId(uploaded.publicId);
    } catch (err) {
      onNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Video upload failed.',
      });
    } finally {
      setUploadingVideo(false);
    }
  }

  async function handleThumbChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingThumb(true);
    onNotice(null);
    try {
      const uploaded = await uploadAdminMedia(
        file,
        'image',
        'kagaz-gully/videos/thumbs'
      );
      setForm((p) => ({ ...p, thumbnailUrl: uploaded.url }));
      setThumbPublicId(uploaded.publicId);
    } catch (err) {
      onNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Thumbnail upload failed.',
      });
    } finally {
      setUploadingThumb(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    onNotice(null);

    try {
      const fd = new FormData();
      fd.append('productId', form.productId);
      if (form.videoUrl.trim()) fd.append('videoUrl', form.videoUrl.trim());
      if (form.thumbnailUrl.trim())
        fd.append('thumbnailUrl', form.thumbnailUrl.trim());
      fd.append('order', form.order || '0');
      fd.append('isPublished', String(form.isPublished));
      if (videoPublicId) fd.append('videoPublicId', videoPublicId);
      if (thumbPublicId) fd.append('thumbnailPublicId', thumbPublicId);

      const url = editingId
        ? `/api/admin/videos/${editingId}`
        : '/api/admin/videos';
      const method = editingId ? 'PATCH' : 'POST';

      const res = await fetch(url, { method, body: fd });
      const data = await res.json();
      if (!res.ok) {
        onNotice({ type: 'err', text: data.message || 'Failed to save video.' });
        return;
      }

      onNotice({
        type: 'ok',
        text: editingId ? 'Video updated!' : 'Video added!',
      });
      resetForm();
      await onRefresh();
    } catch {
      onNotice({ type: 'err', text: 'Failed to save video.' });
    } finally {
      setSaving(false);
    }
  }

  async function handleTogglePublish(v: AdminPlayVideo) {
    const res = await fetch(`/api/admin/videos/${v.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPublished: !v.isPublished }),
    });
    if (res.ok) await onRefresh();
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/admin/videos/${id}`, { method: 'DELETE' });
    if (res.ok) {
      if (editingId === id) resetForm();
      onNotice({ type: 'ok', text: 'Video deleted.' });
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
            {editingId ? 'Edit Pack Video' : 'Add Pack Video'}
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
            Link to Product * (Shows video on product page corner too)
          </label>
          <select
            required
            value={form.productId}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, productId: e.target.value }))
            }
            className="w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-sm font-semibold text-plum"
          >
            <option value="">Select a product...</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="mb-1 flex flex-wrap items-center justify-between gap-1">
            <label className="block text-xs font-bold text-plum">
              Upload Video (Cloudinary) *
            </label>
            <span className="text-[11px] font-semibold text-ink-muted">
              9:14 portrait • MP4 / WebM • Max 30 MB
            </span>
          </div>
          <label className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-plum/30 bg-surface-muted px-4 py-3 text-center text-xs font-bold text-plum hover:bg-page">
            <span className="inline-flex items-center gap-2">
              {uploadingVideo ? (
                <Loader2 className="h-4 w-4 animate-spin text-brand-red" />
              ) : (
                <Film className="h-4 w-4 text-brand-red" />
              )}
              <span>
                {uploadingVideo
                  ? 'Uploading video to Cloudinary...'
                  : form.videoUrl
                    ? 'Video uploaded (click to replace)'
                    : 'Choose MP4 / WebM video'}
              </span>
            </span>
            <input
              type="file"
              accept="video/mp4,video/webm,video/quicktime"
              onChange={handleVideoChange}
              className="hidden"
            />
          </label>
          <input
            type="text"
            value={form.videoUrl}
            onChange={(e) => setForm((p) => ({ ...p, videoUrl: e.target.value }))}
            placeholder="Or paste Video URL (https://res.cloudinary.com/...)"
            className="mt-2 w-full rounded-xl border border-border-soft bg-surface-muted px-3.5 py-2 text-xs font-semibold text-plum"
          />
        </div>

        <div>
          <div className="mb-1 flex flex-wrap items-center justify-between gap-1">
            <label className="block text-xs font-bold text-plum">
              Poster Thumbnail (optional)
            </label>
            <span className="text-[11px] font-semibold text-ink-muted">
              540 × 840 px (9:14) • Max 5 MB
            </span>
          </div>
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-plum/30 bg-surface-muted px-4 py-2.5 text-xs font-bold text-plum hover:bg-page">
            {uploadingThumb ? (
              <Loader2 className="h-4 w-4 animate-spin text-brand-red" />
            ) : (
              <Upload className="h-4 w-4 text-brand-red" />
            )}
            <span>
              {uploadingThumb
                ? 'Uploading thumbnail...'
                : form.thumbnailUrl
                  ? 'Thumbnail uploaded (click to replace)'
                  : 'Choose Thumbnail (optional)'}
            </span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleThumbChange}
              className="hidden"
            />
          </label>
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
                ? 'Update Video'
                : 'Add Video'}
          </span>
        </button>
      </form>

      <div className="space-y-4 rounded-3xl border border-border-soft bg-surface p-6 shadow-[var(--shadow-nav)] lg:col-span-7">
        <h2 className="font-display text-xl font-bold text-plum">
          See the packs in play Videos ({videos.length})
        </h2>

        {videos.length === 0 ? (
          <p className="rounded-2xl bg-surface-muted p-6 text-center text-sm font-semibold text-ink-muted">
            No videos yet. Upload your first pack video on the left!
          </p>
        ) : (
          <div className="space-y-3">
            {videos.map((v) => {
              const isEditing = editingId === v.id;
              return (
              <div
                key={v.id}
                className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl p-3 transition-all ${
                  isEditing
                    ? 'border-2 border-brand-red bg-brand-red/5 ring-2 ring-brand-red/15'
                    : 'border border-border-soft bg-surface-muted'
                }`}
              >
                <div className="flex items-center gap-3">
                  <video
                    src={v.videoUrl}
                    poster={v.thumbnailUrl || undefined}
                    muted
                    playsInline
                    className="h-16 w-12 rounded-xl border border-border-soft bg-black object-cover"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-plum">{v.productTitle || v.title}</p>
                      {isEditing && (
                        <span className="rounded-full bg-brand-red px-2 py-0.5 text-[10px] font-bold text-white">
                          Editing
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-ink-muted">
                      Order #{v.order}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(v)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold ${
                      v.isPublished
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {v.isPublished ? (
                      <Eye className="h-3.5 w-3.5" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                    <span>{v.isPublished ? 'Live' : 'Draft'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(v)}
                    aria-label={`Edit ${v.title}`}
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
                    onClick={() => handleDelete(v.id)}
                    aria-label={`Delete ${v.title}`}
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
