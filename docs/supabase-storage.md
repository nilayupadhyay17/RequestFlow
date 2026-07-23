# Supabase Storage — issue photos

Required for **live** photo upload. Demo mode uses data URLs and does not need Storage.

## 1. Create bucket

In Supabase Dashboard → **Storage** → **New bucket**:

- Name: `issue-photos`
- Public bucket: **Yes** (MVP; use signed URLs later for stricter access)

## 2. Policies (MVP)

In **Storage** → `issue-photos` → **Policies**, add policies that match your auth setup. For a portfolio MVP with public read:

- **SELECT**: allow public read on objects (if bucket is public, this may already work)
- **INSERT**: allow `authenticated` users to upload (or `anon` if your app uses anon JWT for uploads — prefer authenticated)

Example (SQL, adjust roles as needed):

```sql
-- Allow authenticated users to upload
create policy "Authenticated upload issue photos"
on storage.objects for insert
to authenticated
with check (bucket_id = 'issue-photos');

-- Allow public read (public bucket)
create policy "Public read issue photos"
on storage.objects for select
to public
using (bucket_id = 'issue-photos');
```

## 3. Verify

1. Sign in as a resident with live Supabase configured
2. New Request → attach photo → submit
3. Confirm `photo_url` on the issue row and image loads in Resident/Tech views

If upload fails with "Bucket not found", double-check the bucket name is exactly `issue-photos`.
