/*
  # Zwiększenie limitu rozmiaru plików w Storage

  1. Zmiany w Storage
    - Zwiększenie limitu z 50MB do 500MB (524288000 bajtów)
    - Aktualizacja bucket 'media'

  2. Bezpieczeństwo
    - Zachowanie istniejących polityk RLS
*/

-- Zwiększenie limitu rozmiaru plików w bucket 'media'
UPDATE storage.buckets 
SET file_size_limit = 524288000  -- 500MB w bajtach
WHERE id = 'media';