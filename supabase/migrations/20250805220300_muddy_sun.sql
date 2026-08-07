/*
  # Napraw system mediów - kompletna konfiguracja

  1. Nowe tabele
    - `media_files` - metadane plików
    
  2. Storage bucket
    - Bucket 'media' z publicznym dostępem
    - Limity i dozwolone typy plików
    
  3. Bezpieczeństwo
    - RLS na tabeli media_files
    - Polityki storage dla bezpiecznego dostępu
*/

-- Usuń istniejące obiekty jeśli istnieją
DROP TABLE IF EXISTS media_files CASCADE;

-- Usuń bucket jeśli istnieje (tylko w przypadku problemów)
DELETE FROM storage.buckets WHERE id = 'media';

-- Tworzenie tabeli dla mediów
CREATE TABLE media_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  filename text NOT NULL,
  display_name text NOT NULL,
  file_type text NOT NULL CHECK (file_type IN ('image', 'video')),
  file_size bigint NOT NULL,
  file_url text NOT NULL,
  thumbnail_url text,
  mime_type text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Włączenie RLS
ALTER TABLE media_files ENABLE ROW LEVEL SECURITY;

-- Polityki dla tabeli media_files
CREATE POLICY "Anyone can read media files"
  ON media_files
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Authenticated users can manage media files"
  ON media_files
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Tworzenie bucket dla mediów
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
CREATE POLICY "Anyone can view media files" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'media');

CREATE POLICY "Authenticated users can upload media files" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'media');

CREATE POLICY "Authenticated users can update media files" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'media');

CREATE POLICY "Authenticated users can delete media files" ON storage.objects
  FOR DELETE TO authenticated
  USING (bucket_id = 'media');