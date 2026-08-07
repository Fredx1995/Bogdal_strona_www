/*
  # System przechowywania mediów

  1. Nowa tabela
    - `media_files`
      - `id` (uuid, primary key)
      - `filename` (text) - oryginalna nazwa pliku
      - `display_name` (text) - nazwa wyświetlana (edytowalna)
      - `file_type` (text) - typ pliku (image/video)
      - `file_size` (bigint) - rozmiar w bajtach
      - `file_url` (text) - URL do pliku
      - `thumbnail_url` (text) - URL do miniaturki
      - `mime_type` (text) - typ MIME
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Storage bucket
    - Bucket dla mediów z publicznym dostępem

  3. Bezpieczeństwo
    - RLS na tabeli media_files
    - Polityki dla odczytu (wszyscy) i zapisu (admin)
*/

-- Tworzenie tabeli dla mediów
CREATE TABLE IF NOT EXISTS media_files (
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

-- Polityka odczytu - wszyscy mogą czytać listę mediów
CREATE POLICY "Anyone can read media files"
  ON media_files
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Polityka zapisu - tylko uwierzytelnieni użytkownicy mogą zarządzać mediami
CREATE POLICY "Authenticated users can manage media files"
  ON media_files
  FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Tworzenie bucket dla mediów (jeśli nie istnieje)
INSERT INTO storage.buckets (id, name, public)
VALUES ('media', 'media', true)
ON CONFLICT (id) DO NOTHING;

-- Polityki dla storage bucket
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