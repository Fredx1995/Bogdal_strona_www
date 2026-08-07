import React, { useState, useEffect, useRef } from 'react';
import { 
  Upload, 
  Image, 
  Video, 
  Trash2, 
  Edit3, 
  Check, 
  X, 
  Copy, 
  Eye,
  Download,
  AlertCircle,
  CheckCircle,
  Loader,
  Play,
  Pause,
  Plus,
  CheckCircle as CheckCircleIcon
} from 'lucide-react';
import { MediaStorageService, MediaFile, UploadProgress } from '../lib/mediaStorage';

interface MediaManagerProps {
  onSelectMedia?: (url: string) => void;
  selectedUrl?: string;
  galleryImages?: string[];
}

const MediaManager: React.FC<MediaManagerProps> = ({ onSelectMedia, selectedUrl, galleryImages = [] }) => {
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [previewFile, setPreviewFile] = useState<MediaFile | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadQueue, setUploadQueue] = useState<File[]>([]);
  const [currentUploadIndex, setCurrentUploadIndex] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadAborted, setUploadAborted] = useState(false);

  useEffect(() => {
    loadMediaFiles();
  }, []);

  const loadMediaFiles = async () => {
    try {
      setIsLoading(true);
      
      const files = await MediaStorageService.getMediaFiles();
      console.log('📁 Załadowane pliki mediów:', files.length);
      setMediaFiles(files);
      
      if (files.length === 0) {
        // Sprawdź czy to problem z konfiguracją czy po prostu brak plików
        const bucketAvailable = await MediaStorageService.checkBucketAvailability();
        if (!bucketAvailable) {
          showMessage('error', 'System mediów nie jest skonfigurowany. Kliknij "Connect to Supabase" w prawym górnym rogu, aby skonfigurować bazę danych.');
        }
      }
    } catch (error) {
      console.warn('Błąd ładowania mediów:', error);
      setMediaFiles([]);
      showMessage('error', 'Nie można załadować systemu mediów. Sprawdź połączenie z bazą danych.');
    } finally {
      setIsLoading(false);
    }
  };

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const fileArray = Array.from(files);
    console.log(`📤 Rozpoczynanie uploadu ${fileArray.length} plików`);

    // Walidacja każdego pliku osobno przed rozpoczęciem uploadu
    const validationErrors: string[] = [];
    
    fileArray.forEach((file, index) => {
      const validation = MediaStorageService.validateFile(file);
      if (!validation.valid) {
        validationErrors.push(`Plik ${index + 1} (${file.name}): ${validation.error}`);
      }
    });

    if (validationErrors.length > 0) {
      showMessage('error', validationErrors.join('\n'));
      return;
    }

    // Rozpocznij upload wielu plików
    setUploadQueue(fileArray);
    setCurrentUploadIndex(0);
    setIsUploading(true);
    setUploadAborted(false);
    uploadMultipleFiles(fileArray);
  };

  const uploadMultipleFiles = async (files: File[]) => {
    const uploadedFiles: MediaFile[] = [];
    
    for (let i = 0; i < files.length; i++) {
      // Sprawdź czy upload został anulowany
      if (uploadAborted) {
        console.log('🛑 Upload anulowany przez użytkownika');
        break;
      }
      
      const file = files[i];
      setCurrentUploadIndex(i);
      console.log(`📤 Upload pliku ${i + 1}/${files.length}: ${file.name} (${MediaStorageService.formatFileSize(file.size)})`);
      
      try {
        setUploadProgress({ 
          progress: 0, 
          status: 'uploading', 
          message: `Przesyłanie pliku ${i + 1} z ${files.length}: ${file.name}` 
        });
        
        const uploadedFile = await MediaStorageService.uploadFile(file, (progress) => {
          // Sprawdź czy upload został anulowany podczas przesyłania
          if (uploadAborted) {
            return;
          }
          
          const overallProgress = ((i / files.length) * 100) + (progress.progress / files.length);
          setUploadProgress({
            ...progress,
            progress: Math.round(overallProgress),
            message: `Plik ${i + 1} z ${files.length}: ${progress.message || file.name}`
          });
        });

        uploadedFiles.push(uploadedFile);
        console.log(`✅ Plik ${i + 1} przesłany pomyślnie:`, uploadedFile.filename);
        
        // Automatycznie dodaj do galerii jeśli jest callback
        if (onSelectMedia && uploadedFile.file_type === 'image') {
          onSelectMedia(uploadedFile.file_url);
        }
        
      } catch (error) {
        console.error(`Błąd uploadu pliku ${file.name}:`, error);
        showMessage('error', `Błąd uploadu pliku "${file.name}": ${error instanceof Error ? error.message : 'Nieznany błąd'}`);
      }
    }

    // Dodaj wszystkie przesłane pliki do listy
    if (uploadedFiles.length > 0) {
      setMediaFiles(prev => [...uploadedFiles, ...prev]);
      
      if (uploadAborted) {
        showMessage('success', `Upload anulowany. Przesłano ${uploadedFiles.length} z ${files.length} plików.`);
      } else if (uploadedFiles.length === files.length) {
        showMessage('success', `Pomyślnie przesłano ${uploadedFiles.length} plików!`);
      } else {
        showMessage('success', `Przesłano ${uploadedFiles.length} z ${files.length} plików. Sprawdź błędy powyżej.`);
      }
    }

    // Reset stanu
    setUploadQueue([]);
    setCurrentUploadIndex(0);
    setIsUploading(false);
    setUploadProgress(null);
    setUploadAborted(false);
    
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleCancelUpload = () => {
    setUploadAborted(true);
    setUploadProgress(null);
    setIsUploading(false);
    setUploadQueue([]);
    setCurrentUploadIndex(0);
    
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    
    showMessage('success', 'Upload został anulowany');
  };
  const handleDeleteFile = async (id: string) => {
    if (!confirm('Czy na pewno chcesz usunąć ten plik? Ta operacja jest nieodwracalna.')) {
      return;
    }

    try {
      await MediaStorageService.deleteFile(id);
      setMediaFiles(prev => prev.filter(file => file.id !== id));
      showMessage('success', 'Plik został usunięty');
    } catch (error) {
      showMessage('error', `Błąd usuwania: ${error instanceof Error ? error.message : 'Nieznany błąd'}`);
    }
  };

  const handleEditName = (file: MediaFile) => {
    setEditingId(file.id);
    setEditingName(file.display_name);
  };

  const handleSaveName = async () => {
    if (!editingId || !editingName.trim()) return;

    try {
      await MediaStorageService.updateDisplayName(editingId, editingName.trim());
      setMediaFiles(prev => 
        prev.map(file => 
          file.id === editingId 
            ? { ...file, display_name: editingName.trim() }
            : file
        )
      );
      showMessage('success', 'Nazwa została zaktualizowana');
      setEditingId(null);
      setEditingName('');
    } catch (error) {
      showMessage('error', `Błąd aktualizacji: ${error instanceof Error ? error.message : 'Nieznany błąd'}`);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingName('');
  };

  const copyToClipboard = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      showMessage('success', 'Link został skopiowany do schowka');
    } catch (error) {
      showMessage('error', 'Nie udało się skopiować linku');
    }
  };

  const openPreview = (file: MediaFile) => {
    setPreviewFile(file);
  };

  const closePreview = () => {
    setPreviewFile(null);
  };

  const isImageInGallery = (url: string) => {
    const inGallery = galleryImages.includes(url);
    console.log('🔍 Sprawdzam czy zdjęcie jest w galerii:', { 
      url: url.substring(0, 50) + '...', 
      inGallery, 
      galleryCount: galleryImages.length,
      galleryUrls: galleryImages.map(img => img.substring(0, 30) + '...')
    });
    return inGallery;
  };

  const handleSelectForGallery = (file: MediaFile) => {
    if (file.file_type === 'image') {
      if (isImageInGallery(file.file_url)) {
        console.log('⚠️ Zdjęcie już jest w galerii:', file.display_name);
        showMessage('success', `Zdjęcie "${file.display_name}" jest już w galerii`);
        return;
      }
      
      console.log('🖼️ Wybrano zdjęcie do galerii:', file.file_url);
      if (onSelectMedia) {
        console.log('📤 Wywołanie onSelectMedia z URL:', file.file_url);
        onSelectMedia(file.file_url);
        showMessage('success', `Zdjęcie "${file.display_name}" zostało dodane do galerii`);
      } else {
        console.warn('⚠️ onSelectMedia nie jest dostępne');
      }
    } else {
      console.warn('⚠️ Próba dodania pliku który nie jest zdjęciem:', file.file_type);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Zarządzanie mediami</h2>
      </div>

      {/* Upload Section */}
      <div className="bg-white rounded-lg shadow-sm border-2 border-dashed border-gray-300 p-8">
        <div className="text-center">
          <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Prześlij nowy plik</h3>
          <p className="text-gray-600 mb-4">
            Obsługiwane formaty: JPG, PNG, WebP, GIF, MP4, WebM, MOV, AVI<br/>
            Maksymalny rozmiar pliku: 500 MB
          </p>
          <p className="text-blue-600 text-sm mb-4 font-medium">
            💡 Możesz wybrać wiele plików jednocześnie
          </p>
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileUpload}
            accept="image/*,video/*"
            multiple
            className="hidden"
            id="file-upload"
            disabled={isUploading}
          />
          
          <label
            htmlFor="file-upload"
            className={`px-6 py-3 rounded-lg transition-colors cursor-pointer inline-flex items-center ${
              isUploading 
                ? 'bg-gray-400 text-gray-200 cursor-not-allowed' 
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
            style={{ pointerEvents: isUploading ? 'none' : 'auto' }}
          >
            <Upload className="w-5 h-5 mr-2" />
            {isUploading ? 'Przesyłanie...' : 'Wybierz pliki'}
          </label>
        </div>

        {/* Upload Progress */}
        {uploadProgress && (
          <div className="mt-6">
            {uploadQueue.length > 1 && (
              <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-blue-900">
                    Przesyłanie wielu plików
                  </span>
                  <div className="flex items-center space-x-3">
                    <span className="text-sm text-blue-700">
                      {currentUploadIndex + 1} z {uploadQueue.length}
                    </span>
                    <button
                      onClick={handleCancelUpload}
                      className="bg-red-500 text-white px-3 py-1 rounded text-xs hover:bg-red-600 transition-colors flex items-center"
                    >
                      <X className="w-3 h-3 mr-1" />
                      Anuluj
                    </button>
                  </div>
                </div>
                <div className="space-y-1">
                  {uploadQueue.map((file, index) => (
                    <div key={index} className={`text-xs flex items-center justify-between ${
                      index === currentUploadIndex ? 'text-blue-900 font-medium' : 
                      index < currentUploadIndex ? 'text-green-600' : 'text-gray-500'
                    }`}>
                      <span className="truncate mr-2">{file.name}</span>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-gray-500">
                          {MediaStorageService.formatFileSize(file.size)}
                        </span>
                        <span>
                          {index < currentUploadIndex ? '✅' : 
                           index === currentUploadIndex ? '⏳' : '⏸️'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700 truncate mr-4">
                {uploadProgress.message}
              </span>
              <div className="flex items-center space-x-3">
                <span className="text-sm text-gray-500">
                  {uploadProgress.progress}%
                </span>
                {uploadQueue.length === 1 && (
                  <button
                    onClick={handleCancelUpload}
                    className="bg-red-500 text-white px-2 py-1 rounded text-xs hover:bg-red-600 transition-colors flex items-center"
                  >
                    <X className="w-3 h-3 mr-1" />
                    Anuluj
                  </button>
                )}
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all duration-300 ${
                  uploadProgress.status === 'error' 
                    ? 'bg-red-500' 
                    : 'bg-blue-600'
                }`}
                style={{ width: `${uploadProgress.progress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Media Files Grid */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Przesłane pliki</h3>
          <div className="text-sm text-gray-500">
            {mediaFiles.length} {mediaFiles.length === 1 ? 'plik' : 'plików'}
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-500">Ładowanie plików...</p>
          </div>
        ) : mediaFiles.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <Image className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p className="text-lg font-medium mb-2">Brak przesłanych plików</p>
            <p className="text-sm">Prześlij pierwsze pliki używając formularza powyżej</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {mediaFiles.map((file) => (
              <div key={file.id} className="bg-gray-50 rounded-lg overflow-hidden hover:shadow-md transition-shadow">
                {/* File Preview */}
                <div className="aspect-video bg-gray-200 relative">
                  {/* Type Label */}
                  <div className="absolute top-2 left-2 z-10">
                    <span className={`px-2 py-1 rounded text-xs font-bold text-white ${
                      file.file_type === 'image' ? 'bg-green-600' : 'bg-blue-600'
                    }`}>
                      {file.file_type === 'image' ? 'ZDJĘCIE' : 'FILM'}
                    </span>
                  </div>

                  {file.file_type === 'image' ? (
                    <img
                      src={file.thumbnail_url || file.file_url}
                      alt={file.display_name}
                      className="w-full h-full object-cover cursor-pointer"
                      onClick={() => openPreview(file)}
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIwIiBoZWlnaHQ9IjI0MCIgdmlld0JveD0iMCAwIDMyMCAyNDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIzMjAiIGhlaWdodD0iMjQwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik04MCA4MEgyNDBWMTYwSDgwVjgwWiIgc3Ryb2tlPSIjOUNBM0FGIiBzdHJva2Utd2lkdGg9IjQiIGZpbGw9Im5vbmUiLz4KPGNpcmNsZSBjeD0iMTIwIiBjeT0iMTIwIiByPSIxMCIgZmlsbD0iIzlDQTNBRiIvPgo8cGF0aCBkPSJNODAgMTQwTDEyMCAxMDBMMTYwIDE0MEwyNDAgMTAwVjE2MEg4MFYxNDBaIiBmaWxsPSIjOUNBM0FGIi8+Cjx0ZXh0IHg9IjE2MCIgeT0iMjAwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOUNBM0FGIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTQiPkJsxIVkIGxhZG93YW5pYSBvYnJhennEhTwvdGV4dD4KPC9zdmc+';
                      }}
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-800 relative cursor-pointer" onClick={() => openPreview(file)}>
                      {file.thumbnail_url ? (
                        <img
                          src={file.thumbnail_url}
                          alt={file.display_name}
                          className="w-full h-full object-cover cursor-pointer"
                          onClick={() => openPreview(file)}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-white">
                          <div className="text-center">
                            <Video className="w-12 h-12 mx-auto mb-2" />
                            <p className="text-sm font-medium">FILM</p>
                            <p className="text-xs opacity-80">Kliknij aby odtworzyć</p>
                          </div>
                        </div>
                      )}
                      
                      {/* Play button overlay for videos */}
                      <div className="absolute inset-0 bg-black bg-opacity-20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                        <div className="bg-white bg-opacity-20 rounded-full p-3">
                          <Play className="w-6 h-6 text-white" />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* File Info */}
                <div className="p-4">
                  {editingId === file.id ? (
                    <div className="flex items-center space-x-2">
                      <input
                        type="text"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm"
                        onKeyPress={(e) => e.key === 'Enter' && handleSaveName()}
                      />
                      <button
                        onClick={handleSaveName}
                        className="text-green-600 hover:text-green-700 p-1"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={handleCancelEdit}
                        className="text-red-600 hover:text-red-700 p-1"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-gray-900 truncate">{file.display_name}</h4>
                        <p className="text-xs text-gray-500">
                          {MediaStorageService.formatFileSize(file.file_size)} • {file.file_type}
                        </p>
                      </div>
                      <button
                        onClick={() => handleEditName(file)}
                        className="text-gray-400 hover:text-gray-600 p-1"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-200">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => copyToClipboard(file.file_url)}
                        className="text-blue-600 hover:text-blue-700 p-1"
                        title="Kopiuj link"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openPreview(file)}
                        className="text-green-600 hover:text-green-700 p-1"
                        title="Podgląd"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {file.file_type === 'image' && (
                        <button
                          onClick={() => handleSelectForGallery(file)}
                          className={`p-1 ${
                            isImageInGallery(file.file_url) 
                              ? 'text-green-600 hover:text-green-700' 
                              : 'text-purple-600 hover:text-purple-700'
                          }`}
                          title={isImageInGallery(file.file_url) ? "Zdjęcie jest w galerii (kliknij aby odświeżyć)" : "Dodaj do galerii"}
                        >
                          {isImageInGallery(file.file_url) ? (
                            <CheckCircle className="w-4 h-4" />
                          ) : (
                            <Plus className="w-4 h-4" />
                          )}
                        </button>
                      )}
                    </div>
                    <button
                      onClick={() => handleDeleteFile(file.id)}
                      className="text-red-600 hover:text-red-700 p-1"
                      title="Usuń plik"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Message */}
      {message && (
        <div className={`fixed bottom-4 right-4 p-4 rounded-lg shadow-lg z-50 ${
          message.type === 'success' 
            ? 'bg-green-50 border border-green-200 text-green-800' 
            : 'bg-red-50 border border-red-200 text-red-800'
        }`}>
          <div className="flex items-center">
            {message.type === 'success' ? (
              <CheckCircle className="w-5 h-5 mr-2" />
            ) : (
              <AlertCircle className="w-5 h-5 mr-2" />
            )}
            <span className="text-sm font-medium">{message.text}</span>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewFile && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl max-h-full overflow-auto">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-lg font-semibold text-gray-900">{previewFile.display_name}</h3>
              <button
                onClick={closePreview}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-4">
              {previewFile.file_type === 'image' ? (
                <img
                  src={previewFile.file_url}
                  alt={previewFile.display_name}
                  className="max-w-full max-h-96 object-contain mx-auto"
                />
              ) : (
                <video
                  src={previewFile.file_url}
                  controls
                  className="max-w-full max-h-96 mx-auto"
                  preload="metadata"
                >
                  Twoja przeglądarka nie obsługuje odtwarzania wideo.
                </video>
              )}
              
              <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium">Nazwa pliku:</span> {previewFile.filename}
                </div>
                <div>
                  <span className="font-medium">Rozmiar:</span> {MediaStorageService.formatFileSize(previewFile.file_size)}
                </div>
                <div>
                  <span className="font-medium">Typ:</span> {previewFile.mime_type}
                </div>
                <div>
                  <span className="font-medium">Data:</span> {new Date(previewFile.created_at).toLocaleDateString('pl-PL')}
                </div>
              </div>
              
              <div className="mt-4 flex justify-center space-x-3">
                <button
                  onClick={() => copyToClipboard(previewFile.file_url)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Kopiuj link
                </button>
                {onSelectMedia && previewFile.file_type === 'image' && (
                  <button
                    onClick={() => {
                     handleSelectForGallery(previewFile);
                      closePreview();
                    }}
                    className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Dodaj do galerii
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MediaManager;