'use client';

import { useEffect } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { GalleryImage } from '@/types';

interface LightboxProps {
  images: GalleryImage[];
  currentIndex: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export default function Lightbox({
  images,
  currentIndex,
  onClose,
  onPrev,
  onNext
}: LightboxProps) {
  const currentImage = images[currentIndex];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onPrev, onNext]);

  if (!currentImage) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex items-center justify-center p-4">
      {/* Top action bar */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between text-white z-10">
        <span className="text-sm font-light text-zinc-400">
          {currentIndex + 1} / {images.length} — {currentImage.title || 'Galerie'}
        </span>
        <button
          onClick={onClose}
          className="p-2.5 rounded-full bg-zinc-900/80 hover:bg-zinc-800 text-zinc-300 hover:text-white transition-colors"
          aria-label="Fermer"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Prev button */}
      <button
        onClick={onPrev}
        className="absolute left-4 p-3 rounded-full bg-zinc-900/70 hover:bg-zinc-800 text-white transition-colors z-10"
        aria-label="Précédent"
      >
        <ChevronLeft className="w-8 h-8" />
      </button>

      {/* Main Image View */}
      <div className="max-w-5xl max-h-[85vh] flex flex-col items-center justify-center select-none">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={currentImage.image_url}
          alt={currentImage.title || 'Photo galerie'}
          className="max-h-[80vh] max-w-full object-contain rounded-xl shadow-[0_0_50px_rgba(0,0,0,0.8)] border border-zinc-800"
        />
        {currentImage.title && (
          <p className="mt-4 text-center text-sm font-light text-zinc-300">
            {currentImage.title}
          </p>
        )}
      </div>

      {/* Next button */}
      <button
        onClick={onNext}
        className="absolute right-4 p-3 rounded-full bg-zinc-900/70 hover:bg-zinc-800 text-white transition-colors z-10"
        aria-label="Suivant"
      >
        <ChevronRight className="w-8 h-8" />
      </button>
    </div>
  );
}
