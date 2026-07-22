import { supabase, isSupabaseConfigured } from './supabaseClient';

const MAX_BYTES = 5 * 1024 * 1024;
const ISSUE_PHOTOS_BUCKET = 'issue-photos';

function validateImageFile(file: File): void {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose an image file (JPEG, PNG, etc.).');
  }
  if (file.size > MAX_BYTES) {
    throw new Error('Image must be 5 MB or smaller.');
  }
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Could not read the image file.'));
    reader.readAsDataURL(file);
  });
}

export async function uploadIssuePhoto(file: File): Promise<string> {
  validateImageFile(file);

  if (!isSupabaseConfigured) {
    return readFileAsDataUrl(file);
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    throw new Error(`Authentication check failed: ${userError.message}`);
  }

  if (!user) {
    throw new Error('You must be signed in before uploading a photo.');
  }

  const safeName = file.name.replace(/[^\w.-]+/g, '_');
  const path = `${user.id}/${Date.now()}-${safeName}`;

  const { error: uploadError } = await supabase.storage
    .from('issue-photos')
    .upload(path, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) {
    console.error('Storage upload failed', uploadError);

    throw new Error(
      uploadError.message.includes('Bucket not found')
        ? 'Photo storage is not configured. Create the issue-photos bucket in Supabase.'
        : `Upload failed: ${uploadError.message}`,
    );
  }

  const { data } = supabase.storage
    .from('issue-photos')
    .getPublicUrl(path);

  return data.publicUrl;
}