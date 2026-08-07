import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Play, Pause, X, ZoomIn, Download } from 'lucide-react';

interface GallerySliderProps {
  images: string[];
}

const GallerySlider: React.FC<GallerySliderProps> = ({ images }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showLightbox, setShowLightbox] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  // Auto-play functionality
  useEffect(() => {
    if (isPlaying && images.length > 1) {
      intervalRef.current = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % images.length);
      }, 4000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPlaying, images.length]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (showLightbox) {
        if (e.key === 'ArrowLeft') {
          setLightboxIndex((prev) => (prev - 1 + images.length) % images.length);
        } else if (e.key === 'ArrowRight') {
          setLightboxIndex((prev) => (prev + 1) % images.length);
        } else if (e.key === 'Escape') {
          setShowLightbox(false);
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [showLightbox, images.length]);

  // Touch handlers for mobile swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    
    const distance = touchStartX.current - touchEndX.current;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe) {
      nextSlide();
    } else if (isRightSwipe) {
      prevSlide();
    }

    touchStartX.current = null;
    touchEndX.current = null;
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
    setShowLightbox(true);
    setIsPlaying(false); // Pause slider when lightbox opens
  };

  const closeLightbox = () => {
    setShowLightbox(false);
  };

  const downloadImage = (url: string, index: number) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `galeria-${index + 1}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!images || images.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <div className="w-16 h-16 mx-auto mb-4 bg-gray-200 rounded-lg flex items-center justify-center">
          <ZoomIn className="w-8 h-8 text-gray-400" />
        </div>
        <p>Brak zdjęć w galerii</p>
      </div>
    );
  }

  return (
    <>
      {/* Main Slider */}
      <div className="relative max-w-4xl mx-auto scroll-reveal">
        {/* Main Image Container */}
        <div 
          className="relative aspect-[16/9] sm:aspect-[3/2] md:aspect-[16/10] bg-gray-100 rounded-lg md:rounded-xl overflow-hidden shadow-md md:shadow-lg"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {/* Loading Overlay */}
          {isLoading && (
            <div className="absolute inset-0 bg-gray-200 animate-pulse flex items-center justify-center">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}

          {/* Main Image */}
          <img
            src={images[currentIndex]}
            alt={`Galeria ${currentIndex + 1}`}
            className="w-full h-full object-cover cursor-zoom-in transition-opacity duration-500"
            onClick={() => openLightbox(currentIndex)}
            onLoad={() => setIsLoading(false)}
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAwIiBoZWlnaHQ9IjQ1MCIgdmlld0JveD0iMCAwIDgwMCA0NTAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSI4MDAiIGhlaWdodD0iNDUwIiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0yMDAgMTUwSDYwMFYzMDBIMjAwVjE1MFoiIHN0cm9rZT0iIzlDQTNBRiIgc3Ryb2tlLXdpZHRoPSI0IiBmaWxsPSJub25lIi8+CjxjaXJjbGUgY3g9IjMwMCIgY3k9IjIwMCIgcj0iMjAiIGZpbGw9IiM5Q0EzQUYiLz4KPHBhdGggZD0iTTIwMCAyNTBMMzAwIDIwMEw0MDAgMjUwTDYwMCAyMDBWMzAwSDIwMFYyNTBaIiBmaWxsPSIjOUNBM0FGIi8+Cjx0ZXh0IHg9IjQwMCIgeT0iMzUwIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOUNBM0FGIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMTYiPkJsxIVkIGxhZG93YW5pYSBvYnJhennEhTwvdGV4dD4KPC9zdmc+';
              setIsLoading(false);
            }}
          />

          {/* Navigation Arrows */}
          {images.length > 1 && (
            <>
              <button
                onClick={prevSlide}
                className="absolute left-1 md:left-3 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-1.5 md:p-2 rounded-full transition-all hover:scale-110 backdrop-blur-sm"
                aria-label="Poprzednie zdjęcie"
              >
                <ChevronLeft className="w-3 h-3 md:w-5 md:h-5" />
              </button>
              <button
                onClick={nextSlide}
                className="absolute right-1 md:right-3 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-1.5 md:p-2 rounded-full transition-all hover:scale-110 backdrop-blur-sm"
                aria-label="Następne zdjęcie"
              >
                <ChevronRight className="w-3 h-3 md:w-5 md:h-5" />
              </button>
            </>
          )}

          {/* Controls Overlay */}
          <div className="absolute top-1 right-1 md:top-3 md:right-3 flex space-x-1">
            {images.length > 1 && (
              <button
                onClick={togglePlayPause}
                className="bg-black/50 hover:bg-black/70 text-white p-1 md:p-1.5 rounded-full transition-all backdrop-blur-sm"
                aria-label={isPlaying ? 'Zatrzymaj pokaz' : 'Uruchom pokaz'}
              >
                {isPlaying ? <Pause className="w-3 h-3 md:w-4 md:h-4" /> : <Play className="w-3 h-3 md:w-4 md:h-4" />}
              </button>
            )}
            <button
              onClick={() => openLightbox(currentIndex)}
              className="bg-black/50 hover:bg-black/70 text-white p-1 md:p-1.5 rounded-full transition-all backdrop-blur-sm"
              aria-label="Powiększ zdjęcie"
            >
              <ZoomIn className="w-3 h-3 md:w-4 md:h-4" />
            </button>
          </div>

          {/* Image Counter */}
          <div className="absolute bottom-1 left-1 md:bottom-3 md:left-3 bg-black/50 text-white px-2 py-0.5 md:px-2.5 md:py-1 rounded-full text-xs backdrop-blur-sm">
            {currentIndex + 1} / {images.length}
          </div>
        </div>

        {/* Thumbnail Navigation */}
        {images.length > 1 && (
          <div className="mt-3 md:mt-4 flex justify-center">
            <div className="flex space-x-1 overflow-x-auto pb-2 max-w-full px-2 md:px-0">
              {images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => goToSlide(index)}
                  className={`flex-shrink-0 w-10 h-10 md:w-12 md:h-12 rounded-md overflow-hidden transition-all ${
                    index === currentIndex
                      ? 'ring-1 ring-blue-500 ring-offset-1 scale-105'
                      : 'opacity-70 hover:opacity-100 hover:scale-105'
                  }`}
                >
                  <img
                    src={image}
                    alt={`Miniatura ${index + 1}`}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjQiIGhlaWdodD0iNjQiIHZpZXdCb3g9IjAgMCA2NCA2NCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjY0IiBoZWlnaHQ9IjY0IiBmaWxsPSIjRjNGNEY2Ii8+CjxwYXRoIGQ9Ik0yMCAyMEg0NFY0NEgyMFYyMFoiIHN0cm9rZT0iIzlDQTNBRiIgc3Ryb2tlLXdpZHRoPSIyIiBmaWxsPSJub25lIi8+CjxjaXJjbGUgY3g9IjI4IiBjeT0iMjgiIHI9IjMiIGZpbGw9IiM5Q0EzQUYiLz4KPHBhdGggZD0iTTIwIDM2TDI4IDI4TDM2IDM2TDQ0IDI4VjQ0SDIwVjM2WiIgZmlsbD0iIzlDQTNBRiIvPgo8L3N2Zz4K';
                    }}
                  />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Progress Bar */}
        {images.length > 1 && isPlaying && (
          <div className="mt-2 md:mt-3 w-full bg-gray-200 rounded-full h-1">
            <div 
              className="bg-blue-600 h-1 rounded-full transition-all duration-100"
              style={{ 
                width: `${((currentIndex + 1) / images.length) * 100}%`,
                animation: 'progress 4s linear infinite'
              }}
            />
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {showLightbox && (
        <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-1 md:p-4">
          {/* Close Button */}
          <button
            onClick={closeLightbox}
            className="absolute top-2 right-2 md:top-4 md:right-4 text-white hover:text-gray-300 p-2 z-10"
            aria-label="Zamknij"
          >
            <X className="w-6 h-6 md:w-8 md:h-8" />
          </button>

          {/* Navigation Arrows */}
          {images.length > 1 && (
            <>
              <button
                onClick={() => setLightboxIndex((prev) => (prev - 1 + images.length) % images.length)}
                className="absolute left-2 md:left-4 top-1/2 transform -translate-y-1/2 text-white hover:text-gray-300 p-2 md:p-3 z-10"
                aria-label="Poprzednie zdjęcie"
              >
                <ChevronLeft className="w-6 h-6 md:w-8 md:h-8" />
              </button>
              <button
                onClick={() => setLightboxIndex((prev) => (prev + 1) % images.length)}
                className="absolute right-2 md:right-4 top-1/2 transform -translate-y-1/2 text-white hover:text-gray-300 p-2 md:p-3 z-10"
                aria-label="Następne zdjęcie"
              >
                <ChevronRight className="w-6 h-6 md:w-8 md:h-8" />
              </button>
            </>
          )}

          {/* Download Button */}
          <button
            onClick={() => downloadImage(images[lightboxIndex], lightboxIndex)}
            className="absolute top-2 left-2 md:top-4 md:left-4 text-white hover:text-gray-300 p-2 z-10"
            aria-label="Pobierz zdjęcie"
          >
            <Download className="w-5 h-5 md:w-6 md:h-6" />
          </button>

          {/* Image Counter */}
          <div className="absolute bottom-2 md:bottom-4 left-1/2 transform -translate-x-1/2 text-white text-sm md:text-lg z-10">
            {lightboxIndex + 1} / {images.length}
          </div>

          {/* Main Lightbox Image */}
          <img
            src={images[lightboxIndex]}
            alt={`Galeria ${lightboxIndex + 1}`}
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />

          {/* Click outside to close */}
          <div 
            className="absolute inset-0 -z-10"
            onClick={closeLightbox}
          />
        </div>
      )}
    </>
  );
};

export default GallerySlider;