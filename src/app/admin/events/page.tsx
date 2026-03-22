"use client";

import { useState, useEffect } from "react";
import DataTable from "@/components/admin/DataTable";
import FormModal from "@/components/admin/FormModal";
import { FileUploaderRegular } from "@uploadcare/react-uploader";
import "@uploadcare/react-uploader/core.css";

interface Event {
  id: string;
  title: string;
  description: string;
  imageUrl?: string | null;
  date: string;
  time: string;
  isPublished: boolean;
}

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form state
  const [formData, setFormData] = useState<Partial<Event>>({
    title: "",
    description: "",
    imageUrl: "",
    date: "",
    time: "",
    isPublished: true,
  });

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/events");
      if (!res.ok) throw new Error("Gagal mengambil acara");
      const data = await res.json();
      setEvents(data);
    } catch (error) {
      console.error(error);
      alert("Terjadi kesalahan saat memuat acara.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (event?: Event) => {
    if (event) {
      setEditingEvent(event);
      setFormData({
        ...event,
        date: event.date ? new Date(event.date).toISOString().split('T')[0] : "",
      });
    } else {
      setEditingEvent(null);
      setFormData({
        title: "",
        description: "",
        imageUrl: "",
        date: "",
        time: "",
        isPublished: true,
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const isEditing = !!editingEvent;
      const url = isEditing ? `/api/events/${editingEvent.id}` : "/api/events";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        throw new Error("Gagal menyimpan acara");
      }

      await fetchEvents(); // Refresh data
      setIsModalOpen(false);
    } catch (error) {
      console.error(error);
      alert("Terjadi kesalahan saat menyimpan acara.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (event: Event) => {
    if (confirm(`Yakin ingin menghapus acara ${event.title}?`)) {
      try {
        const res = await fetch(`/api/events/${event.id}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Gagal menghapus acara");
        
        await fetchEvents(); // Refresh data
      } catch (error) {
        console.error(error);
        alert("Terjadi kesalahan saat menghapus acara.");
      }
    }
  };

  const filtered = events.filter(
    (ev) =>
      ev.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Acara & Kegiatan
          </h1>
          <p className="text-muted text-sm mt-1">
            Kelola event dan kegiatan gereja
          </p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="inline-flex items-center justify-center px-4 py-2 bg-primary text-white font-medium rounded-lg hover:bg-primary-dark transition-colors gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Buat Acara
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
            { header: "Nama Acara", accessorKey: "title" },
            { 
              header: "Tanggal", 
              accessorKey: "date",
              cell: (item) => new Date(item.date).toLocaleDateString("id-ID")
            },
            { header: "Waktu", accessorKey: "time" },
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
        title={editingEvent ? "Edit Acara" : "Buat Acara Baru"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1.5">Judul Acara *</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Tanggal *</label>
              <input
                type="date"
                required
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Waktu (WIB) *</label>
              <input
                type="text"
                required
                placeholder="18:00 WIB"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1.5">Deskripsi Acara *</label>
              <textarea
                required
                rows={4}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm resize-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1.5">Poster Acara</label>
              {formData.imageUrl ? (
                <div className="relative inline-block">
                  <img
                    src={formData.imageUrl}
                    alt="Poster preview"
                    className="w-full max-h-48 object-contain rounded-lg border border-gray-200"
                  />
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, imageUrl: "" })}
                    className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ) : (
                <FileUploaderRegular
                  pubkey={process.env.NEXT_PUBLIC_UPLOADCARE_PUBLIC_KEY!}
                  multiple={false}
                  imgOnly={true}
                  sourceList="local, url, camera"
                  className="uc-light"
                  onDoneClick={(e: any) => {
                    const file = e.allEntries?.find((f: any) => f.status === "success");
                    if (file?.cdnUrl) {
                      setFormData((prev) => ({ ...prev, imageUrl: file.cdnUrl }));
                    }
                  }}
                />
              )}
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
                Publikasikan ke Website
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
              {saving ? "Menyimpan..." : "Simpan Acara"}
            </button>
          </div>
        </form>
      </FormModal>
    </div>
  );
}
