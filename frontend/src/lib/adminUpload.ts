export interface UploadedMediaResult {
  url: string;
  publicId: string;
}

export async function uploadAdminMedia(
  file: File,
  type: 'image' | 'video',
  folder: string
): Promise<UploadedMediaResult> {
  const fd = new FormData();
  fd.append('type', type);
  fd.append(type, file);
  fd.append('folder', folder);

  const res = await fetch('/api/admin/upload', {
    method: 'POST',
    body: fd,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.data?.url) {
    throw new Error(data?.message || `Failed to upload ${type}`);
  }

  return {
    url: data.data.url as string,
    publicId: (data.data.publicId as string) || '',
  };
}
