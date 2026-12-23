'use client';

import { useState, useEffect } from 'react';
import { GalleryAlbum, GalleryImage } from '@/types';
import Lightbox from '@/components/Lightbox';
import { Lock, Unlock, Eye, KeyRound } from 'lucide-react';

export default function GalleryPage() {
  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [selectedAlbumId, setSelectedAlbumId] = useState<string>('all');
  const [loading, setLoading] = useState(true);

  // Lightbox state
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Private album unlock state
  const [unlockedAlbums, setUnlockedAlbums] = useState<Record<string, boolean>>({});
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [activePinAlbumId, setActivePinAlbumId] = useState<string | null>(null);

  useEffect(() => {
    async function loadGalleryData() {
      try {
        const resAlbums = await fetch('/api/gallery/albums');
        const albumsData = await resAlbums.json();
        setAlbums(albumsData);

        const resImages = await fetch('/api/gallery/images');
        const imagesData = await resImages.json();
        setImages(imagesData);
      } catch (err) {
        console.error('Failed to load gallery', err);
      } finally {
        setLoading(false);
      }
    }
    loadGalleryData();
  }, []);

  const currentAlbum = albums.find(a => a.id === selectedAlbumId);
  const isCurrentAlbumPrivate = currentAlbum?.is_private && !unlockedAlbums[currentAlbum.id];

  const filteredImages = images.filter(img => {
    if (selectedAlbumId === 'all') {
      // Pour "Tous", masquer les images des albums privés non déverrouillés
      const imgAlbum = albums.find(a => a.id === img.album_id);
      if (imgAlbum?.is_private && !unlockedAlbums[imgAlbum.id]) return false;
      return true;
    }
    return img.album_id === selectedAlbumId;
  });

  const handleOpenLightbox = (index: number) => {
    setActiveImageIndex(index);
    setLightboxOpen(true);
  };

  const handlePrevImage = () => {
    setActiveImageIndex(prev => (prev === 0 ? filteredImages.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    setActiveImageIndex(prev => (prev === filteredImages.length - 1 ? 0 : prev + 1));
  };

  const handleUnlockPrivateAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePinAlbumId) return;

    try {
      const res = await fetch('/api/gallery/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ albumId: activePinAlbumId, pin: pinInput.trim() }),
      });

      const data = await res.json();
      if (!res.ok) {
        setPinError(data.error || 'Code secret incorrect. Veuillez vérifier auprès de moi.');
        return;
      }

      if (Array.isArray(data.images)) {
        setImages(prev => {
          const existingIds = new Set(prev.map(i => i.id));
          const merged = [...prev];
          for (const img of data.images) {
            if (!existingIds.has(img.id)) merged.push(img);
          }
          return merged;
        });
      }

      setUnlockedAlbums(prev => ({ ...prev, [activePinAlbumId]: true }));
      setPinError('');
      setPinInput('');
      setActivePinAlbumId(null);
    } catch {
      setPinError('Erreur lors de la vérification du code.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 bg-white">
      
      {/* Header */}
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <p className="text-rose-600 text-xs tracking-[0.25em] uppercase font-semibold">
          Galerie Privée &amp; Publique
        </p>
        <h1 className="text-4xl sm:text-5xl font-serif text-zinc-900 font-light">
          Albums &amp; Clichés
        </h1>
        <p className="text-zinc-600 text-sm font-light leading-relaxed">
          Explorez mes différents albums photographiques. Cliquez sur une image pour l’afficher en haute définition plein écran.
        </p>
      </div>

      {/* Album Filters */}
      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 pt-4">
        <button
          onClick={() => setSelectedAlbumId('all')}
          className={`px-5 py-2 rounded-full text-xs sm:text-sm font-medium transition-all ${
            selectedAlbumId === 'all'
              ? 'bg-rose-600 text-white shadow-sm'
              : 'bg-rose-50 text-zinc-700 hover:text-rose-700 border border-rose-200'
          }`}
        >
          Toutes les photos
        </button>

        {albums.map((album) => {
          const isUnlocked = unlockedAlbums[album.id];
          const isSelected = selectedAlbumId === album.id;
          return (
            <button
              key={album.id}
              onClick={() => {
                setSelectedAlbumId(album.id);
                if (album.is_private && !isUnlocked) {
                  setActivePinAlbumId(album.id);
                }
              }}
              className={`inline-flex items-center space-x-2 px-5 py-2 rounded-full text-xs sm:text-sm font-medium transition-all ${
                isSelected
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'bg-rose-50 text-zinc-700 hover:text-rose-700 border border-rose-200'
              }`}
            >
              {album.is_private && (
                isUnlocked ? <Unlock className="w-3.5 h-3.5 text-emerald-500" /> : <Lock className="w-3.5 h-3.5 text-rose-500" />
              )}
              <span>{album.title}</span>
            </button>
          );
        })}
      </div>

      {/* If Private Album Locked */}
      {isCurrentAlbumPrivate ? (
        <div className="max-w-md mx-auto p-8 rounded-3xl bg-rose-50/60 border border-rose-200 text-center space-y-6 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-white border border-rose-200 text-rose-600 flex items-center justify-center mx-auto">
            <Lock className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-serif text-zinc-900 font-medium">
              Album Protégé : {currentAlbum?.title}
            </h2>
            <p className="text-xs text-zinc-600">
              Cet album privé nécessite un code d’accès confidentiel, communiqué sur simple demande via Zangi ou Telegram.
            </p>
          </div>

          <form onSubmit={handleUnlockPrivateAlbum} className="space-y-4">
            <div className="relative">
              <input
                type="password"
                placeholder="Entrez le code d’accès"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white border border-rose-200 text-zinc-900 text-center text-sm tracking-widest placeholder:text-zinc-400 focus:outline-none focus:border-rose-500"
              />
              <KeyRound className="w-4 h-4 text-zinc-400 absolute right-4 top-3.5 pointer-events-none" />
            </div>

            {pinError && (
              <p className="text-xs text-red-600">{pinError}</p>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs uppercase tracking-wider transition-colors shadow-sm"
            >
              Déverrouiller l’album
            </button>
          </form>
        </div>
      ) : loading ? (
        <div className="text-center py-24 text-zinc-500 text-sm">
          Chargement des photographies...
        </div>
      ) : filteredImages.length === 0 ? (
        <div className="text-center py-24 text-zinc-500 text-sm">
          Aucune photographie dans cet album pour le moment.
        </div>
      ) : (
        /* Image Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {filteredImages.map((image, index) => (
            <div
              key={image.id}
              onClick={() => handleOpenLightbox(index)}
              className="relative aspect-[3/4] rounded-2xl overflow-hidden cursor-pointer group bg-rose-50 border border-rose-100 hover:border-rose-300 transition-all duration-300 shadow-sm hover:shadow-md"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.image_url}
                alt={image.title || 'Cliché galerie'}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />

              {/* Hover overlay with title & icon */}
              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-4">
                <div className="self-end p-2 rounded-full bg-white/90 text-rose-600 shadow-sm">
                  <Eye className="w-4 h-4" />
                </div>
                <div className="p-3 rounded-xl bg-white/95 border border-rose-100">
                  <p className="text-zinc-900 font-medium text-sm">{image.title || 'Photographie'}</p>
                  <p className="text-[11px] text-rose-600 font-medium mt-0.5">Agrandir la photo</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <Lightbox
          images={filteredImages}
          currentIndex={activeImageIndex}
          onClose={() => setLightboxOpen(false)}
          onPrev={handlePrevImage}
          onNext={handleNextImage}
        />
      )}

    </div>
  );
}
