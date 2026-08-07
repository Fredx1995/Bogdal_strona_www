import { supabase } from './supabase';
import { v4 as uuidv4 } from 'uuid';

export interface MediaFile {
  id: string;
  filename: string;
  display_name: string;
  file_type: 'image' | 'video';
  file_size: number;
  file_url: string;
  thumbnail_url?: string;
  mime_type: string;
  created_at: string;
  updated_at: string;
}

export interface UploadProgress {
  progress: number;
  status: 'uploading' | 'processing' | 'complete' | 'error';
  message?: string;
}

// Dozwolone typy plików
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/mov', 'video/avi'];

export class MediaStorageService {
  // Sprawdzenie dostępności bucket
  static async checkBucketAvailability(): Promise<boolean> {
    try {
      console.log('🔍 Debug: Sprawdzanie dostępności bucket...');
      
      // Sprawdź czy bucket media istnieje poprzez próbę listowania plików
      console.log('🔍 Debug: Próba dostępu do bucketu media...');
      
      const { data: files, error } = await supabase.storage
        .from('media')
        .list('', { limit: 1 });
      
      console.log('🔍 Debug: Wynik list() na buckecie media:', { files, error });
      
      if (error) {
        console.warn('❌ Błąd dostępu do bucketu media:', error);
        console.warn('💡 Sprawdź polityki RLS dla Storage w panelu Supabase');
        const { data: buckets } = await supabase.storage.listBuckets();
        console.log('🔍 Debug: Dostępne buckety:', buckets?.map(b => b.id));
        return false;
      }

      console.log('✅ Bucket "media" jest dostępny i można do niego uzyskać dostęp');
      return true;
    } catch (error) {
      console.warn('❌ Błąd sprawdzania bucket:', error);
        return false;
    }
  }

  // Walidacja pliku
  static validateFile(file: File): { valid: boolean; error?: string } {
    console.log('🔍 Walidacja pliku:', {
      name: file.name,
      size: file.size,
      type: file.type,
      sizeInMB: (file.size / (1024 * 1024)).toFixed(2) + ' MB'
    });
    
    // Sprawdzenie rozmiaru pliku (500MB limit)
    const MAX_FILE_SIZE = 500 * 1024 * 1024; // 500MB
    if (file.size > MAX_FILE_SIZE) {
      return {
        valid: false,
        error: `Plik "${file.name}" (${(file.size / (1024 * 1024)).toFixed(2)} MB) przekracza maksymalny dozwolony rozmiar (500 MB).`
      };
    }

    const isImage = ALLOWED_IMAGE_TYPES.includes(file.type);
    const isVideo = ALLOWED_VIDEO_TYPES.includes(file.type);

    if (!isImage && !isVideo) {
      return { 
        valid: false, 
        error: `Nieobsługiwany typ pliku "${file.type}". Dozwolone: JPG, PNG, WebP, GIF, MP4, WebM, MOV, AVI` 
      };
    }

    console.log('✅ Plik przeszedł walidację:', file.name, `(${(file.size / (1024 * 1024)).toFixed(2)}MB)`);
    return { valid: true };
  }

  // Fallback thumbnail dla filmów
  private static getFallbackThumbnail(): string {
    // SVG miniaturka z ikoną filmu
    const svgThumbnail = `data:image/svg+xml;base64,${btoa(`
      <svg width="320" height="240" viewBox="0 0 320 240" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="320" height="240" fill="url(#gradient)"/>
        <defs>
          <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#1f2937;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#111827;stop-opacity:1" />
          </linearGradient>
        </defs>
        <circle cx="160" cy="120" r="30" fill="white" fill-opacity="0.9"/>
        <path d="M150 105L175 120L150 135V105Z" fill="#1f2937"/>
        <text x="160" y="170" text-anchor="middle" fill="white" font-family="Arial" font-size="14" font-weight="bold">FILM</text>
        <text x="160" y="190" text-anchor="middle" fill="white" font-family="Arial" font-size="12" opacity="0.8">Kliknij aby odtworzyć</text>
      </svg>
    `)}`;
    
    return svgThumbnail;
  }

  // Upload pliku z progress callback
  static async uploadFile(
    file: File,
    onProgress?: (progress: UploadProgress) => void
  ): Promise<MediaFile> {
    try {
      // Sprawdź dostępność bucket
      const bucketAvailable = await this.checkBucketAvailability();
      if (!bucketAvailable) {
        throw new Error('System mediów nie jest dostępny. Sprawdź konfigurację Supabase lub użyj zewnętrznych linków URL.');
      }

      // Walidacja
      const validation = this.validateFile(file);
      if (!validation.valid) {
        throw new Error(validation.error);
      }

      onProgress?.({ progress: 0, status: 'uploading', message: 'Rozpoczynanie uploadu...' });

      // Generowanie unikalnej nazwy pliku
      const fileExtension = file.name.split('.').pop();
      const uniqueFileName = `${uuidv4()}.${fileExtension}`;
      const filePath = `${uniqueFileName}`;

      onProgress?.({ progress: 10, status: 'uploading', message: 'Przesyłanie pliku...' });

      // Upload do Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('media')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) {
        throw new Error(`Błąd uploadu: ${uploadError.message}`);
      }

      onProgress?.({ progress: 60, status: 'processing', message: 'Przetwarzanie pliku...' });

      // Pobieranie publicznego URL
      const { data: urlData } = supabase.storage
        .from('media')
        .getPublicUrl(filePath);

      if (!urlData?.publicUrl) {
        throw new Error('Nie udało się uzyskać publicznego URL');
      }

      onProgress?.({ progress: 80, status: 'processing', message: 'Tworzenie miniaturki...' });

      // Tworzenie miniaturki dla obrazów
      let thumbnailUrl: string | undefined;
      const isImage = ALLOWED_IMAGE_TYPES.includes(file.type);
      
      if (isImage) {
        thumbnailUrl = await this.createThumbnail(file, filePath, 'image');
      } else {
        // Dla filmów tworzymy miniaturkę z pierwszej klatki
        thumbnailUrl = await this.createThumbnail(file, filePath, 'video');
      }

      onProgress?.({ progress: 90, status: 'processing', message: 'Zapisywanie w bazie danych...' });

      // Zapisanie metadanych w bazie danych
      const mediaFile: Omit<MediaFile, 'id' | 'created_at' | 'updated_at'> = {
        filename: file.name,
        display_name: file.name.replace(/\.[^/.]+$/, ''), // Nazwa bez rozszerzenia
        file_type: isImage ? 'image' : 'video',
        file_size: file.size,
        file_url: urlData.publicUrl,
        thumbnail_url: thumbnailUrl,
        mime_type: file.type
      };

      const { data: dbData, error: dbError } = await supabase
        .from('media_files')
        .insert(mediaFile)
        .select()
        .single();

      if (dbError) {
        // Jeśli zapis do bazy się nie udał, usuń plik z storage
        await supabase.storage.from('media').remove([filePath]);
        throw new Error(`Błąd zapisu do bazy: ${dbError.message}`);
      }

      onProgress?.({ progress: 100, status: 'complete', message: 'Upload zakończony!' });

      return dbData;
    } catch (error) {
      onProgress?.({ 
        progress: 0, 
        status: 'error', 
        message: error instanceof Error ? error.message : 'Nieznany błąd' 
      });
      throw error;
    }
  }

  // Tworzenie miniaturki dla obrazów
  private static async createThumbnail(file: File, filePath: string, fileType: 'image' | 'video'): Promise<string> {
    if (fileType === 'video') {
      return this.createVideoThumbnail(file, filePath);
    } else {
      return this.createImageThumbnail(file, filePath);
    }
  }

  // Tworzenie miniaturki dla filmów
  private static async createVideoThumbnail(file: File, filePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      console.log('🎬 Tworzenie miniaturki dla filmu:', file.name);
      
      const video = document.createElement('video');
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      // Ustawienia video dla lepszej kompatybilności
      video.crossOrigin = 'anonymous';
      video.muted = true;
      video.playsInline = true;
      video.preload = 'metadata';
      
      video.onloadedmetadata = () => {
        console.log('📹 Video metadata załadowane:', {
          duration: video.duration,
          width: video.videoWidth,
          height: video.videoHeight
        });
        
        // Ustawienia miniaturki
        const maxWidth = 320;
        const maxHeight = 240;
        
        let { videoWidth: width, videoHeight: height } = video;
        
        if (width === 0 || height === 0) {
          console.warn('⚠️ Nieprawidłowe wymiary video, używam domyślnych');
          width = 640;
          height = 480;
        }
        
        // Obliczanie nowych wymiarów zachowując proporcje
        if (width > height) {
          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = (width * maxHeight) / height;
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        // Przejdź do 2 sekundy filmu (lub 5% długości) - lepsze klatki
        const seekTime = Math.min(2, video.duration * 0.05);
        console.log('⏰ Szukanie klatki w czasie:', seekTime);
        video.currentTime = seekTime;
      };

      video.onseeked = async () => {
        console.log('🎯 Klatka znaleziona, tworzenie miniaturki...');
        
        try {
          if (!ctx) {
            throw new Error('Nie można uzyskać kontekstu canvas');
          }
          
          // Rysowanie klatki z filmu
          ctx.fillStyle = '#000000';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

          // Konwersja do blob
          canvas.toBlob(async (blob) => {
            if (!blob) {
              console.warn('⚠️ Nie udało się utworzyć blob miniaturki');
              resolve(this.getFallbackThumbnail());
              return;
            }

            console.log('📦 Blob miniaturki utworzony, rozmiar:', blob.size);

            try {
              // Upload miniaturki
              const thumbnailPath = `thumbnails/${filePath.replace(/\.[^/.]+$/, '.jpg')}`;
              console.log('📤 Upload miniaturki do:', thumbnailPath);
              
              const { error: thumbError } = await supabase.storage
                .from('media')
                .upload(thumbnailPath, blob, {
                  cacheControl: '3600',
                  upsert: true // Pozwól na nadpisanie
                });

              if (thumbError) {
                console.warn('⚠️ Błąd uploadu miniaturki:', thumbError);
                resolve(this.getFallbackThumbnail());
                return;
              }

              console.log('✅ Miniaturka przesłana pomyślnie');
              
              // Zwracanie URL miniaturki
              const { data: thumbUrlData } = supabase.storage
                .from('media')
                .getPublicUrl(thumbnailPath);

              console.log('🔗 URL miniaturki:', thumbUrlData.publicUrl);
              resolve(thumbUrlData.publicUrl);
            } catch (error) {
              console.warn('❌ Błąd podczas uploadu miniaturki:', error);
              resolve(this.getFallbackThumbnail());
            }
          }, 'image/jpeg', 0.9); // Wyższa jakość
        } catch (error) {
          console.warn('❌ Błąd rysowania klatki:', error);
          resolve(this.getFallbackThumbnail());
        }
      };

      video.onloadstart = () => {
        console.log('📥 Rozpoczęcie ładowania video...');
      };
      
      video.oncanplay = () => {
        console.log('▶️ Video gotowe do odtworzenia');
      };
      
      video.onerror = () => {
        console.warn('❌ Błąd ładowania video dla miniaturki');
        resolve(this.getFallbackThumbnail());
      };

      // Timeout dla długo ładujących się filmów
      setTimeout(() => {
        if (video.readyState < 2) {
          console.warn('⏰ Timeout ładowania video, używam fallback');
          resolve(this.getFallbackThumbnail());
        }
      }, 10000);

      video.src = URL.createObjectURL(file);
      video.load();
    });
  }

  // Tworzenie miniaturki dla obrazów
  private static async createImageThumbnail(file: File, filePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      console.log('🖼️ Tworzenie miniaturki dla obrazu:', file.name);
      
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = async () => {
        console.log('🖼️ Obraz załadowany:', { width: img.width, height: img.height });
        
        // Ustawienia miniaturki
        const maxWidth = 300;
        const maxHeight = 200;
        
        let { width, height } = img;
        
        // Obliczanie nowych wymiarów zachowując proporcje
        if (width > height) {
          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = (width * maxHeight) / height;
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;

        if (!ctx) {
          reject(new Error('Nie można uzyskać kontekstu canvas'));
          return;
        }

        // Rysowanie miniaturki
        ctx.drawImage(img, 0, 0, width, height);

        // Konwersja do blob
        canvas.toBlob(async (blob) => {
          if (!blob) {
            reject(new Error('Nie udało się utworzyć miniaturki'));
            return;
          }

          try {
            // Upload miniaturki
            const thumbnailPath = `thumbnails/${filePath}`;
            const { error: thumbError } = await supabase.storage
              .from('media')
              .upload(thumbnailPath, blob, {
                cacheControl: '3600',
                upsert: true
              });

            if (thumbError) {
              console.warn('⚠️ Błąd uploadu miniaturki obrazu:', thumbError);
              resolve(file.file_url);
              return;
            }

            // Zwracanie URL miniaturki
            const { data: thumbUrlData } = supabase.storage
              .from('media')
              .getPublicUrl(thumbnailPath);

            resolve(thumbUrlData.publicUrl);
          } catch (error) {
            console.warn('❌ Błąd tworzenia miniaturki obrazu:', error);
            resolve(file.file_url);
          }
        }, 'image/jpeg', 0.9);
      };

      img.onerror = () => {
        console.warn('❌ Błąd ładowania obrazu dla miniaturki');
        reject(new Error('Nie udało się załadować obrazu'));
      };

      img.src = URL.createObjectURL(file);
    });
  }

  // Pobieranie listy plików
  static async getMediaFiles(): Promise<MediaFile[]> {
    try {
      // Sprawdź dostępność bucket
      const bucketAvailable = await this.checkBucketAvailability();
      if (!bucketAvailable) {
        console.warn('System mediów nie jest dostępny');
        return [];
      }

      const { data, error } = await supabase
        .from('media_files')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.warn('Błąd pobierania plików z bazy:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.warn('Błąd w getMediaFiles:', error);
      return [];
    }
  }

  // Aktualizacja nazwy pliku
  static async updateDisplayName(id: string, displayName: string): Promise<void> {
    const { error } = await supabase
      .from('media_files')
      .update({ 
        display_name: displayName,
        updated_at: new Date().toISOString()
      })
      .eq('id', id);

    if (error) {
      throw new Error(`Błąd aktualizacji nazwy: ${error.message}`);
    }
  }

  // Usuwanie pliku
  static async deleteFile(id: string): Promise<void> {
    try {
      // Pobierz informacje o pliku
      const { data: fileData, error: fetchError } = await supabase
        .from('media_files')
        .select('file_url, thumbnail_url')
        .eq('id', id)
        .single();

      if (fetchError) {
        throw new Error(`Błąd pobierania informacji o pliku: ${fetchError.message}`);
      }

      // Wyciągnij ścieżki plików z URL
      const fileUrl = fileData.file_url;
      const thumbnailUrl = fileData.thumbnail_url;
      
      const baseUrl = supabase.storage.from('media').getPublicUrl('').data.publicUrl;
      const filePath = fileUrl.replace(baseUrl, '');
      
      const filesToDelete = [filePath];
      
      if (thumbnailUrl && thumbnailUrl !== fileUrl) {
        const thumbnailPath = thumbnailUrl.replace(baseUrl, '');
        filesToDelete.push(thumbnailPath);
      }

      // Usuń pliki z storage
      const { error: storageError } = await supabase.storage
        .from('media')
        .remove(filesToDelete);

      if (storageError) {
        console.warn('Błąd usuwania z storage:', storageError);
      }

      // Usuń rekord z bazy danych
      const { error: dbError } = await supabase
        .from('media_files')
        .delete()
        .eq('id', id);

      if (dbError) {
        throw new Error(`Błąd usuwania z bazy: ${dbError.message}`);
      }
    } catch (error) {
      throw new Error(`Błąd usuwania pliku: ${error instanceof Error ? error.message : 'Nieznany błąd'}`);
    }
  }

  // Formatowanie rozmiaru pliku
  static formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 B';
    
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  // Sprawdzanie czy URL jest z naszego storage
  static isOurMediaUrl(url: string): boolean {
    try {
      const baseUrl = supabase.storage.from('media').getPublicUrl('').data.publicUrl;
      return url.startsWith(baseUrl);
    } catch {
      return false;
    }
  }
}