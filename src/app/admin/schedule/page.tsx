"use client";

import { useState, useEffect } from "react";
import DataTable from "@/components/admin/DataTable";
import FormModal from "@/components/admin/FormModal";

interface Schedule {
  id: string;
  dayOfWeek: string;
  time: string;
  title: string;
  description?: string;
  location?: string;
  isActive: boolean;
  order: number;
}

export default function SchedulePage() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form state
  const [formData, setFormData] = useState<Partial<Schedule>>({
    dayOfWeek: "Minggu",
    time: "08:00 WIB",
    title: "",
    description: "",
    location: "Gedung Utama",
    isActive: true,
    order: 0,
  });

  useEffect(() => {
    fetchSchedules();
  }, []);

  const fetchSchedules = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/schedule");
      if (!res.ok) throw new Error("Gagal mengambil jadwal");
      const data = await res.json();
      setSchedules(data);
    } catch (error) {
      console.error(error);
      alert("Terjadi kesalahan saat memuat jadwal.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (schedule?: Schedule) => {
    if (schedule) {
      setEditingSchedule(schedule);
      setFormData(schedule);
    } else {
      setEditingSchedule(null);
      setFormData({
        dayOfWeek: "Minggu",
        time: "08:00 WIB",
        title: "",
        description: "",
        location: "Gedung Utama",
        isActive: true,
        order: schedules.length + 1,
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const isEditing = !!editingSchedule;
      const url = isEditing ? `/api/schedule/${editingSchedule.id}` : "/api/schedule";
      const method = isEditing ? "PUT" : "POST";

      const payload = {
        ...formData,
        order: Number(formData.order) || 0,
      };
      
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error("Gagal menyimpan jadwal");
      }

      await fetchSchedules(); // Refresh data
      setIsModalOpen(false);
    } catch (error) {
      console.error(error);
      alert("Terjadi kesalahan saat menyimpan jadwal.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (schedule: Schedule) => {
    if (confirm(`Yakin ingin menghapus jadwal ${schedule.title}?`)) {
      try {
        const res = await fetch(`/api/schedule/${schedule.id}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Gagal menghapus jadwal");
        
        await fetchSchedules(); // Refresh data
      } catch (error) {
        console.error(error);
        alert("Terjadi kesalahan saat menghapus jadwal.");
      }
    }
  };

  const filtered = schedules.filter(
    (s) =>
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.dayOfWeek.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Jadwal Ibadah
          </h1>
          <p className="text-muted text-sm mt-1">
            Kelola jadwal ibadah rutin mingguan
          </p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="inline-flex items-center justify-center px-4 py-2 bg-primary text-white font-medium rounded-lg hover:bg-primary-dark transition-colors gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Tambah Jadwal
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
            { header: "Hari", accessorKey: "dayOfWeek" },
            { header: "Waktu", accessorKey: "time" },
            { header: "Ibadah", accessorKey: "title" },
            { header: "Lokasi", accessorKey: "location" },
            {
              header: "Status",
              accessorKey: "isActive",
              cell: (item) => (
                <span className={`px-2.5 py-1 text-xs font-medium rounded-full border ${item.isActive ? "bg-green-50 text-green-700 border-green-100" : "bg-gray-50 text-gray-700 border-gray-200"}`}>
                  {item.isActive ? "Aktif" : "Nonaktif"}
                </span>
              ),
            },
          ]}
        />
      )}

      <FormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingSchedule ? "Edit Jadwal" : "Tambah Jadwal Baru"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Hari *</label>
              <select
                required
                value={formData.dayOfWeek}
                onChange={(e) => setFormData({ ...formData, dayOfWeek: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm"
              >
                {["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"].map(day => (
                  <option key={day} value={day}>{day}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Waktu (WIB) *</label>
              <input
                type="text"
                required
                placeholder="08:00 WIB"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1.5">Nama Ibadah *</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1.5">Deskripsi</label>
              <textarea
                rows={2}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm resize-none"
              />
            </div>

            <div className="md:col-span-2 flex items-center gap-2 mt-2">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                className="w-4 h-4 text-primary rounded border-gray-300 focus:ring-primary"
              />
              <label htmlFor="isActive" className="text-sm font-medium text-foreground">
                Jadwal Aktif (ditampilkan di website)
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
              {saving ? "Menyimpan..." : "Simpan Jadwal"}
            </button>
          </div>
        </form>
      </FormModal>
    </div>
  );
}
