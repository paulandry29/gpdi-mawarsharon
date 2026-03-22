"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { FileUploaderRegular } from "@uploadcare/react-uploader";
import "@uploadcare/react-uploader/core.css";

interface Photo {
  id: string;
  imageUrl: string;
  caption?: string;
}

interface Album {
  id: string;
  title: string;
  description?: string;
  photos: Photo[];
}

export default function AlbumPhotosPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: albumId } = use(params);
  const [album, setAlbum] = useState<Album | null>(null);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    fetchAlbum();
  }, [albumId]);

  const fetchAlbum = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/gallery/albums/${albumId}`);
      if (!res.ok) throw new Error("Gagal memuat album");
      const data = await res.json();
      setAlbum(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleUploadSuccess = async (files: any) => {
    const successFiles = files.allEntries.filter((f: any) => f.status === "success");

    for (const file of successFiles) {
      const imageUrl = file.cdnUrl;
      try {
        await fetch("/api/gallery/photos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            imageUrl,
            albumId,
          }),
        });
      } catch (error) {
        console.error("Gagal menyimpan foto:", error);
      }
    }

    fetchAlbum(); // Refresh photo list
  };

  const handleDeletePhoto = async (photoId: string) => {
    if (!confirm("Yakin ingin menghapus foto ini?")) return;

    try {
      setDeletingId(photoId);
      const res = await fetch(`/api/gallery/photos/${photoId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Gagal menghapus foto");

      setAlbum(prev => prev ? {
        ...prev,
        photos: prev.photos.filter(p => p.id !== photoId)
      } : null);
    } catch (error) {
      console.error(error);
      alert("Gagal menghapus foto.");
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return <div className="p-12 text-center text-muted">Memuat album...</div>;
  if (!album) return <div className="p-12 text-center text-red-500">Album tidak ditemukan.</div>;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/gallery"
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </Link>
          <div>
            <h1 className="font-heading text-2xl font-bold text-foreground">
              {album.title}
            </h1>
            <p className="text-muted text-sm line-clamp-1">
              {album.description || "Kelola foto untuk album ini"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <FileUploaderRegular
            pubkey={process.env.NEXT_PUBLIC_UPLOADCARE_PUBLIC_KEY!}
            multiple={true}
            imgOnly={true}
            sourceList="local, url, camera"
            className="uc-light"
            onDoneClick={handleUploadSuccess}
          />
        </div>
      </div>

      {/* Photo Grid */}
      {album.photos.length === 0 ? (
        <div className="bg-white rounded-2xl border-2 border-dashed border-gray-100 p-12 text-center">
          <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-1">Belum ada foto</h3>
          <p className="text-gray-500 max-w-xs mx-auto mb-6">
            Klik tombol upload di atas untuk mulai menambahkan foto ke album ini.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {album.photos.map((photo) => (
            <div key={photo.id} className="relative aspect-square rounded-xl overflow-hidden group bg-gray-100">
              <img
                src={photo.imageUrl}
                alt=""
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button
                  onClick={() => handleDeletePhoto(photo.id)}
                  disabled={deletingId === photo.id}
                  className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors disabled:opacity-50"
                  title="Hapus Foto"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
