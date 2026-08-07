/*
  # Tworzenie bucket dla mediów

  1. Storage bucket
    - Bucket 'media' z publicznym dostępem
    - Polityki RLS dla bezpiecznego dostępu

  2. Bezpieczeństwo
    - Publiczny odczyt dla wszystkich
    - Upload/update/delete tylko dla zalogowanych
*/

-- Tworzenie bucket dla mediów (jeśli nie istnieje)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'media', 
  'media', 
  true, 
  52428800, -- 50MB limit
  ARRAY[
    'image/jpeg',
    'image/jpg', 
    'image/png',
    'image/webp',
    'image/gif',
    'video/mp4',
    'video/webm',
    'video/mov',
    'video/avi'
  ]
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 52428800,
  allowed_mime_types = ARRAY[
    'image/jpeg',
    'image/jpg',
    'image/png', 
    'image/webp',
    'image/gif',
    'video/mp4',
    'video/webm',
    'video/mov',
    'video/avi'
  ];

-- Polityki dla storage bucket
DO $$
BEGIN
  -- Usuń istniejące polityki jeśli istnieją
  DROP POLICY IF EXISTS "Anyone can view media files" ON storage.objects;
  DROP POLICY IF EXISTS "Authenticated users can upload media files" ON storage.objects;
  DROP POLICY IF EXISTS "Authenticated users can update media files" ON storage.objects;
  DROP POLICY IF EXISTS "Authenticated users can delete media files" ON storage.objects;

  -- Utwórz nowe polityki
  CREATE POLICY "Anyone can view media files"
    ON storage.objects
    FOR SELECT
    TO anon, authenticated
    USING (bucket_id = 'media');

  CREATE POLICY "Authenticated users can upload media files"
    ON storage.objects
    FOR INSERT
    TO authenticated
    WITH CHECK (bucket_id = 'media');

  CREATE POLICY "Authenticated users can update media files"
    ON storage.objects
    FOR UPDATE
    TO authenticated
    USING (bucket_id = 'media');

  CREATE POLICY "Authenticated users can delete media files"
    ON storage.objects
    FOR DELETE
    TO authenticated
    USING (bucket_id = 'media');
END $$;