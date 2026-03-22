"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import FormModal from "@/components/admin/FormModal";

interface Album {
  id: string;
  title: string;
  description?: string;
  photoCount: number;
  coverPhotos?: string[];
  createdAt: string;
}

export default function GalleryPage() {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAlbum, setEditingAlbum] = useState<Album | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form state
  const [formData, setFormData] = useState<Partial<Album>>({
    title: "",
    description: "",
  });

  useEffect(() => {
    fetchAlbums();
  }, []);

  const fetchAlbums = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/gallery/albums");
      if (!res.ok) throw new Error("Gagal mengambil album");
      const data = await res.json();
      setAlbums(data);
    } catch (error) {
      console.error(error);
      alert("Terjadi kesalahan saat memuat album.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (album?: Album) => {
    if (album) {
      setEditingAlbum(album);
      setFormData(album);
    } else {
      setEditingAlbum(null);
      setFormData({
        title: "",
        description: "",
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const isEditing = !!editingAlbum;
      const url = isEditing ? `/api/gallery/albums/${editingAlbum.id}` : "/api/gallery/albums";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        throw new Error("Gagal menyimpan album");
      }

      await fetchAlbums(); // Refresh data
      setIsModalOpen(false);
    } catch (error) {
      console.error(error);
      alert("Terjadi kesalahan saat menyimpan album.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (album: Album) => {
    if (confirm(`Yakin ingin menghapus album: ${album.title}? Semua foto di dalam album ini juga akan terhapus.`)) {
      try {
        const res = await fetch(`/api/gallery/albums/${album.id}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Gagal menghapus album");
        
        await fetchAlbums(); // Refresh data
      } catch (error) {
        console.error(error);
        alert("Terjadi kesalahan saat menghapus album.");
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Galeri Foto
          </h1>
          <p className="text-muted text-sm mt-1">
            Kelola album foto kegiatan gereja
          </p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="inline-flex items-center justify-center px-4 py-2 bg-primary text-white font-medium rounded-lg hover:bg-primary-dark transition-colors gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Buat Album Baru
        </button>
      </div>

      {loading ? (
        <div className="p-12 text-center text-gray-500">Memuat data...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {albums.map((album) => (
            <div key={album.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden group">
              {/* Album Cover / Photo Collage */}
              <div className="aspect-video relative overflow-hidden">
                {album.coverPhotos && album.coverPhotos.length > 0 ? (
                  <div className={`w-full h-full grid gap-0.5 ${
                    album.coverPhotos.length === 1 ? "grid-cols-1" :
                    album.coverPhotos.length === 2 ? "grid-cols-2" :
                    album.coverPhotos.length === 3 ? "grid-cols-2 grid-rows-2" :
                    "grid-cols-2 grid-rows-2"
                  }`}>
                    {album.coverPhotos.slice(0, 4).map((url, i) => (
                      <div 
                        key={i} 
                        className={`overflow-hidden bg-gray-200 ${
                          album.coverPhotos!.length === 3 && i === 0 ? "row-span-2" : ""
                        }`}
                      >
                        <img 
                          src={url} 
                          alt="" 
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                    <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                )}

                {/* Overlay actions */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <button 
                    onClick={() => handleOpenModal(album)}
                    className="p-2 bg-white text-gray-700 rounded-full hover:bg-gray-100 transition-colors"
                    title="Edit Info"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                  </button>
                  <button 
                    onClick={() => handleDelete(album)}
                    className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                    title="Hapus Album"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Album Info */}
              <div className="p-5">
                <div className="flex items-start justify-between gap-4 mb-2">
                  <h3 className="font-heading font-semibold text-lg text-foreground line-clamp-1">
                    {album.title}
                  </h3>
                  <span className="shrink-0 px-2 py-1 bg-primary/10 text-primary text-xs font-medium rounded-md">
                    {album.photoCount} Foto
                  </span>
                </div>
                {album.description && (
                  <p className="text-muted text-sm line-clamp-2 mb-4">
                    {album.description}
                  </p>
                )}
                <div className="pt-4 border-t border-gray-100">
                  <Link 
                    href={`/admin/gallery/${album.id}`}
                    className="block w-full py-2 bg-gray-50 text-primary font-medium text-sm text-center rounded-lg hover:bg-primary/10 transition-colors"
                  >
                    Kelola Foto
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <FormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingAlbum ? "Edit Info Album" : "Buat Album Baru"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Nama Album *</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Deskripsi Album</label>
              <textarea
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm resize-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 mt-6 border-t border-gray-100">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-50"
            >
              {saving ? "Menyimpan..." : "Simpan Album"}
            </button>
          </div>
        </form>
      </FormModal>
    </div>
  );
}
