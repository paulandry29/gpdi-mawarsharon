"use client";

import { useState, useEffect } from "react";
import DataTable from "@/components/admin/DataTable";
import FormModal from "@/components/admin/FormModal";

interface Sermon {
  id: string;
  title: string;
  speaker: string;
  summary?: string;
  youtubeUrl: string;
  date: string;
  isPublished: boolean;
}

export default function SermonsPage() {
  const [sermons, setSermons] = useState<Sermon[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSermon, setEditingSermon] = useState<Sermon | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form state
  const [formData, setFormData] = useState<Partial<Sermon>>({
    title: "",
    speaker: "",
    summary: "",
    youtubeUrl: "",
    date: "",
    isPublished: true,
  });

  useEffect(() => {
    fetchSermons();
  }, []);

  const fetchSermons = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/sermons");
      if (!res.ok) throw new Error("Gagal mengambil khotbah");
      const data = await res.json();
      setSermons(data);
    } catch (error) {
      console.error(error);
      alert("Terjadi kesalahan saat memuat khotbah.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (sermon?: Sermon) => {
    if (sermon) {
      setEditingSermon(sermon);
      setFormData({
        ...sermon,
        date: sermon.date ? new Date(sermon.date).toISOString().split('T')[0] : "",
      });
    } else {
      setEditingSermon(null);
      setFormData({
        title: "",
        speaker: "",
        summary: "",
        youtubeUrl: "",
        date: "",
        isPublished: true,
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const isEditing = !!editingSermon;
      const url = isEditing ? `/api/sermons/${editingSermon.id}` : "/api/sermons";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        console.error("API Error:", res.status, errorData);
        throw new Error(errorData?.error || `Gagal menyimpan khotbah (${res.status})`);
      }

      await fetchSermons(); // Refresh data
      setIsModalOpen(false);
    } catch (error: any) {
      console.error(error);
      alert(error?.message || "Terjadi kesalahan saat menyimpan khotbah.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (sermon: Sermon) => {
    if (confirm(`Yakin ingin menghapus khotbah: ${sermon.title}?`)) {
      try {
        const res = await fetch(`/api/sermons/${sermon.id}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Gagal menghapus khotbah");
        
        await fetchSermons(); // Refresh data
      } catch (error) {
        console.error(error);
        alert("Terjadi kesalahan saat menghapus khotbah.");
      }
    }
  };

  const filtered = sermons.filter(
    (s) => 
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.speaker.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Khotbah & Renungan
          </h1>
          <p className="text-muted text-sm mt-1">
            Kelola arsip khotbah video YouTube
          </p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="inline-flex items-center justify-center px-4 py-2 bg-primary text-white font-medium rounded-lg hover:bg-primary-dark transition-colors gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Tambah Khotbah
        </button>
      </div>

      {loading ? (
        <div className="p-12 text-center text-gray-500">Memuat data...</div>
      ) : (
        <DataTable
          data={filtered}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onEdit={handleOpenModal}
          onDelete={handleDelete}
          columns={[
            { header: "Judul Khotbah", accessorKey: "title" },
            { header: "Pembicara", accessorKey: "speaker" },
            { 
              header: "Tanggal Ibadah", 
              accessorKey: "date",
              cell: (item) => new Date(item.date).toLocaleDateString("id-ID")
            },
            {
              header: "Status",
              accessorKey: "isPublished",
              cell: (item) => (
                <span className={`px-2.5 py-1 text-xs font-medium rounded-full border ${item.isPublished ? "bg-green-50 text-green-700 border-green-100" : "bg-yellow-50 text-yellow-700 border-yellow-100"}`}>
                  {item.isPublished ? "Publik" : "Draft"}
                </span>
              ),
            },
          ]}
        />
      )}

      <FormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingSermon ? "Edit Khotbah" : "Tambah Khotbah Baru"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1.5">Judul Khotbah *</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Pembicara (Pendeta) *</label>
              <input
                type="text"
                required
                value={formData.speaker}
                onChange={(e) => setFormData({ ...formData, speaker: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Tanggal Ibadah *</label>
              <input
                type="date"
                required
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1.5">Link YouTube URL *</label>
              <input
                type="url"
                required
                placeholder="https://www.youtube.com/watch?v=..."
                value={formData.youtubeUrl}
                onChange={(e) => setFormData({ ...formData, youtubeUrl: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1.5">Ringkasan (Opsional)</label>
              <textarea
                rows={3}
                value={formData.summary || ""}
                onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm resize-none"
              />
            </div>

            <div className="md:col-span-2 flex items-center gap-2 mt-2">
              <input
                type="checkbox"
                id="isPublished"
                checked={formData.isPublished}
                onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                className="w-4 h-4 text-primary rounded border-gray-300 focus:ring-primary"
              />
              <label htmlFor="isPublished" className="text-sm font-medium text-foreground">
                Tampilkan di Website
              </label>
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
              {saving ? "Menyimpan..." : "Simpan Khotbah"}
            </button>
          </div>
        </form>
      </FormModal>
    </div>
  );
}
