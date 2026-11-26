import { supabase, assertSupabaseConfigured } from '@/lib/supabase';

export type PrivateBucket = 'order-files' | 'payment-proofs';

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120);
}

/**
 * Uploads a file to a PRIVATE Supabase Storage bucket under {userId}/{orderId}/{timestamp}-{filename}.
 */
export async function uploadPrivateFile(
  bucket: PrivateBucket,
  userId: string,
  orderId: string,
  file: File
): Promise<{ path: string; fileName: string; size: number; mimeType: string }> {
  assertSupabaseConfigured();
  const safeName = sanitizeFileName(file.name);
  const path = `${userId}/${orderId}/${Date.now()}-${safeName}`;

  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type || undefined,
  });

  if (error) {
    throw new Error(`Gagal mengunggah file: ${error.message}`);
  }

  return {
    path,
    fileName: file.name,
    size: file.size,
    mimeType: file.type || 'application/octet-stream',
  };
}

/**
 * Generates a short-lived Signed URL for accessing private storage objects.
 */
export async function getPrivateFileSignedUrl(
  bucket: PrivateBucket,
  path: string,
  expiresInSeconds = 300
): Promise<string> {
  assertSupabaseConfigured();
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, expiresInSeconds);

  if (error || !data?.signedUrl) {
    throw new Error(error?.message || 'Gagal membuat signed URL untuk file privat.');
  }

  return data.signedUrl;
}

/**
 * Uploads public media (e.g. service thumbnails, portfolio images) to the public-media bucket.
 */
export async function uploadPublicMedia(
  folder: string,
  file: File
): Promise<{ path: string; publicUrl: string }> {
  assertSupabaseConfigured();
  const safeName = sanitizeFileName(file.name);
  const path = `${folder}/${Date.now()}-${safeName}`;

  const { error } = await supabase.storage.from('public-media').upload(path, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type || undefined,
  });

  if (error) {
    throw new Error(`Gagal mengunggah media: ${error.message}`);
  }

  const { data } = supabase.storage.from('public-media').getPublicUrl(path);
  return { path, publicUrl: data.publicUrl };
}
