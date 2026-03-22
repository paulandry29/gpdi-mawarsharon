"use client";

import { useState, useEffect, useCallback } from "react";

export default function GallerySection() {
  const [albums, setAlbums] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState<{
    photos: any[];
    index: number;
    albumTitle: string;
  } | null>(null);

  const currentPhoto = selectedPhoto ? selectedPhoto.photos[selectedPhoto.index] : null;

  const goToPrev = useCallback(() => {
    setSelectedPhoto((prev) => {
      if (!prev || prev.index <= 0) return prev;
      return { ...prev, index: prev.index - 1 };
    });
  }, []);

  const goToNext = useCallback(() => {
    setSelectedPhoto((prev) => {
      if (!prev || prev.index >= prev.photos.length - 1) return prev;
      return { ...prev, index: prev.index + 1 };
    });
  }, []);

  useEffect(() => {
    if (!selectedPhoto) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") goToPrev();
      if (e.key === "ArrowRight") goToNext();
      if (e.key === "Escape") setSelectedPhoto(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedPhoto, goToPrev, goToNext]);
  const [selectedAlbumModal, setSelectedAlbumModal] = useState<any | null>(null);

  const handleOpenAlbum = async (album: any) => {
    setSelectedAlbumModal({ ...album, loadingPhotos: true });
    try {
      const res = await fetch(`/api/gallery/albums/${album.id}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedAlbumModal(data);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    const fetchAlbums = async () => {
      try {
        const res = await fetch("/api/gallery/albums");
        if (res.ok) {
          const data = await res.json();
          setAlbums(data);
        }
      } catch (error) {
        console.error("Gagal memuat galeri:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAlbums();
  }, []);

  const gradients = [
    "from-blue-400 to-blue-600",
    "from-primary to-primary-light",
    "from-indigo-400 to-blue-500",
    "from-sky-400 to-blue-500",
    "from-primary-dark to-primary",
    "from-blue-500 to-indigo-600",
    "from-cyan-400 to-blue-500",
    "from-primary-light to-sky-400",
  ];

  return (
    <section id="galeri" className="section-padding bg-white relative">
      <div className="max-w-6xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-12">
          <span className="inline-block px-4 py-1.5 bg-accent/10 text-accent text-sm font-semibold rounded-full mb-4">
            Galeri Foto
          </span>
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">
            Galeri Kegiatan
          </h2>
          <p className="text-muted max-w-xl mx-auto">
            Dokumentasi kegiatan dan momen berharga di gereja kami.
          </p>
        </div>

        {/* Albums */}
        {loading ? (
          <div className="text-center py-12 text-muted">Memuat galeri...</div>
        ) : albums.length === 0 ? (
          <div className="text-center py-12 text-muted">Belum ada foto galeri.</div>
        ) : (
          <div className="space-y-12">
            {albums.map((album: any) => (
              <div key={album.id}>
                {/* Album title */}
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-1 h-8 bg-accent rounded-full" />
                  <div>
                    <h3 className="font-heading font-bold text-xl text-foreground">
                      {album.title}
                    </h3>
                    {album.description && (
                      <p className="text-muted text-sm">{album.description}</p>
                    )}
                  </div>
                </div>

                {/* Photo collage grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {(album.photos || []).slice(0, 5).map((photo: any, photoIndex: number) => {
                    const isLastSlot = photoIndex === 4 || (photoIndex === album.photos.length - 1 && album.photoCount > 5);
                    const showOverlay = isLastSlot && album.photoCount > 5;
                    const remainingCount = album.photoCount - 5 > 0 ? album.photoCount - 5 : 0;

                    return (
                      <div
                        key={photo.id || photoIndex}
                        className={`group relative overflow-hidden rounded-xl cursor-pointer card-hover ${photoIndex === 0 ? "md:col-span-2 md:row-span-2" : ""
                          }`}
                        onClick={() => {
                          if (showOverlay) {
                            handleOpenAlbum(album);
                          } else {
                            setSelectedPhoto({
                              photos: album.photos || [],
                              index: photoIndex,
                              albumTitle: album.title,
                            });
                          }
                        }}
                      >
                        <div
                          className={`aspect-square relative bg-gradient-to-br ${gradients[(photoIndex + album.id.length) % gradients.length]
                            }`}
                        >
                          {photo.imageUrl ? (
                            <img
                              src={photo.imageUrl}
                              alt={photo.caption}
                              className="absolute inset-0 w-full h-full object-cover"
                            />
                          ) : (
                            /* Placeholder content */
                            <div className="absolute inset-0 flex items-center justify-center text-white/40">
                              <svg
                                className="w-10 h-10"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={1.5}
                                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                                />
                              </svg>
                            </div>
                          )}

                          {/* +X Overlay */}
                          {showOverlay && (
                            <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white backdrop-blur-[2px] transition-colors group-hover:bg-black/70 z-10">
                              <span className="text-2xl md:text-3xl font-bold">+{remainingCount}</span>
                              <span className="text-xs md:text-sm font-medium mt-1">Lihat Detail</span>
                            </div>
                          )}
                        </div>

                        {/* Hover overlay (only if no +X overlay) */}
                        {!showOverlay && (
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-300 flex items-end">
                            <div className="w-full p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                              <p className="text-white text-sm font-medium truncate">
                                {photo.caption}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-99 flex items-center justify-center p-4 modal-overlay animate-fade-in"
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-7xl max-h-9xl w-full overflow-hidden shadow-2xl animate-slide-down"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Lightbox image */}
            <div className="relative bg-black flex items-center justify-center" style={{ minHeight: '90vh', maxHeight: '90vh' }}>
              {currentPhoto?.imageUrl ? (
                <img
                  src={currentPhoto.imageUrl}
                  alt={currentPhoto.caption}
                  className="absolute inset-0 w-full h-full object-contain bg-black"
                />
              ) : (
                <div className="text-center text-white">
                  <svg
                    className="w-16 h-16 mx-auto mb-2 text-white/40"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  <p className="text-white/60 text-sm">Foto</p>
                </div>
              )}

              {/* Close button */}
              <button
                onClick={() => setSelectedPhoto(null)}
                className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/60 transition-colors z-10"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              {/* Previous button */}
              {selectedPhoto.index > 0 && (
                <button
                  onClick={(e) => { e.stopPropagation(); goToPrev(); }}
                  className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/60 transition-colors z-10"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
              )}

              {/* Next button */}
              {selectedPhoto.index < selectedPhoto.photos.length - 1 && (
                <button
                  onClick={(e) => { e.stopPropagation(); goToNext(); }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/60 transition-colors z-10"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              )}
            </div>

            {/* Caption & counter bar */}
            <div className="p-4 flex items-center justify-between">
              <div>
                <p className="font-heading font-semibold text-foreground">
                  {currentPhoto?.caption}
                </p>
                <p className="text-muted text-sm">{selectedPhoto.albumTitle}</p>
              </div>
              <span className="text-muted text-sm">
                {selectedPhoto.index + 1} / {selectedPhoto.photos.length}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Album Photos Modal */}
      {selectedAlbumModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-overlay animate-fade-in"
          onClick={() => setSelectedAlbumModal(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-5xl w-full max-h-[90vh] flex flex-col shadow-2xl animate-slide-down"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between shrink-0">
              <div>
                <h3 className="font-heading font-bold text-2xl text-foreground">
                  {selectedAlbumModal.title}
                </h3>
                <p className="text-muted text-sm mt-1">
                  {selectedAlbumModal.photoCount} Foto
                </p>
              </div>
              <button
                onClick={() => setSelectedAlbumModal(null)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                title="Tutup"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Body */}
            <div className="p-6 overflow-y-auto flex-1 bg-gray-50/50">
              {selectedAlbumModal.description && (
                <p className="text-gray-600 mb-6 max-w-3xl">{selectedAlbumModal.description}</p>
              )}

              {selectedAlbumModal.loadingPhotos ? (
                <div className="py-20 flex flex-col items-center justify-center text-gray-500">
                  <svg className="animate-spin w-8 h-8 mb-4 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Memuat semua foto...</span>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {(selectedAlbumModal.photos || []).map((photo: any, idx: number) => (
                    <div
                      key={photo.id || idx}
                      className="aspect-square relative rounded-xl overflow-hidden cursor-pointer group bg-gray-200"
                      onClick={() => {
                        setSelectedPhoto({
                          photos: selectedAlbumModal.photos || [],
                          index: idx,
                          albumTitle: selectedAlbumModal.title,
                        });
                      }}
                    >
                      {photo.imageUrl && (
                        <img
                          src={photo.imageUrl}
                          alt={photo.caption || `Foto ${idx + 1}`}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      )}
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                        <svg className="w-8 h-8 text-white scale-75 group-hover:scale-100 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                        </svg>
                      </div>
                      {photo.caption && (
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                          <p className="text-white text-xs font-medium truncate">
                            {photo.caption}
                          </p>
                        </div>
                      )}
                    </div>
                  ))}

                  {(!selectedAlbumModal.photos || selectedAlbumModal.photos.length === 0) && (
                    <div className="col-span-full py-12 text-center text-gray-500">
                      Tidak ada foto dalam album ini.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
