"use client";

import { useState, useEffect } from "react";
import DataTable from "@/components/admin/DataTable";
import FormModal from "@/components/admin/FormModal";
import { FileUploaderRegular } from "@uploadcare/react-uploader";
import "@uploadcare/react-uploader/core.css";

interface Member {
  id: string;
  name: string;
  dateOfBirth: string;
  baptismalName?: string | null;
  dateOfBaptism?: string | null;
  baptismCertUrl?: string | null;
  phone: string;
  email?: string | null;
  address: string;
  maritalStatus: string;
}

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form state
  const [formData, setFormData] = useState<Partial<Member>>({
    name: "",
    dateOfBirth: "",
    baptismalName: "",
    dateOfBaptism: "",
    baptismCertUrl: "",
    phone: "",
    email: "",
    address: "",
    maritalStatus: "Belum Menikah",
  });

  useEffect(() => {
    fetchMembers();
  }, []);

  const fetchMembers = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/members");
      if (!res.ok) throw new Error("Gagal mengambil data");
      const data = await res.json();
      setMembers(data);
    } catch (error) {
      console.error(error);
      alert("Terjadi kesalahan saat memuat data.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (member?: Member) => {
    if (member) {
      setEditingMember(member);
      setFormData({
        ...member,
        dateOfBirth: member.dateOfBirth ? new Date(member.dateOfBirth).toISOString().split('T')[0] : "",
        dateOfBaptism: member.dateOfBaptism ? new Date(member.dateOfBaptism).toISOString().split('T')[0] : "",
      });
    } else {
      setEditingMember(null);
      setFormData({
        name: "",
        dateOfBirth: "",
        baptismalName: "",
        dateOfBaptism: "",
        baptismCertUrl: "",
        phone: "",
        email: "",
        address: "",
        maritalStatus: "Belum Menikah",
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const isEditing = !!editingMember;
      const url = isEditing ? `/api/members/${editingMember.id}` : "/api/members";
      const method = isEditing ? "PUT" : "POST";
      
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        throw new Error("Gagal menyimpan data");
      }

      await fetchMembers(); // Refresh data
      setIsModalOpen(false);
    } catch (error) {
      console.error(error);
      alert("Terjadi kesalahan saat menyimpan data.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (member: Member) => {
    if (confirm(`Yakin ingin menghapus anggota ${member.name}?`)) {
      try {
        const res = await fetch(`/api/members/${member.id}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Gagal menghapus data");
        
        await fetchMembers(); // Refresh data
      } catch (error) {
        console.error(error);
        alert("Terjadi kesalahan saat menghapus data.");
      }
    }
  };

  const filteredMembers = members.filter(
    (m) =>
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.phone.includes(searchQuery) ||
      m.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Data Anggota Jemaat
          </h1>
          <p className="text-muted text-sm mt-1">
            Kelola data registrasi dan informasi jemaat
          </p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="inline-flex items-center justify-center px-4 py-2 bg-primary text-white font-medium rounded-lg hover:bg-primary-dark transition-colors gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Tambah Anggota
        </button>
      </div>

      {/* Main Content */}
      {loading ? (
        <div className="p-12 text-center text-gray-500">Memuat data...</div>
      ) : (
        <DataTable
          data={filteredMembers}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onEdit={handleOpenModal}
          onDelete={handleDelete}
          columns={[
            {
              header: "Nama",
              accessorKey: "name",
            },
            {
              header: "No. HP",
              accessorKey: "phone",
            },
            {
              header: "Status",
              accessorKey: "maritalStatus",
              cell: (item) => (
                <span className="px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded-full border border-blue-100">
                  {item.maritalStatus}
                </span>
              ),
            },
            {
              header: "Alamat",
              accessorKey: "address",
              cell: (item) => (
                <span className="truncate max-w-[200px] inline-block" title={item.address}>
                  {item.address}
                </span>
              ),
            },
            {
              header: "Tgl Lahir",
              accessorKey: "dateOfBirth",
              cell: (item) => new Date(item.dateOfBirth).toLocaleDateString("id-ID"),
            },
          ]}
        />
      )}

      {/* Form Modal */}
      <FormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingMember ? "Edit Anggota" : "Tambah Anggota Baru"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Nama Lengkap */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1.5">Nama Lengkap *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm"
              />
            </div>

            {/* Tgl Lahir */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Tanggal Lahir *</label>
              <input
                type="date"
                required
                value={formData.dateOfBirth}
                onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm"
              />
            </div>

            {/* Status Pernikahan */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Status *</label>
              <select
                required
                value={formData.maritalStatus}
                onChange={(e) => setFormData({ ...formData, maritalStatus: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm"
              >
                <option value="Belum Menikah">Belum Menikah</option>
                <option value="Menikah">Menikah</option>
                <option value="Janda">Janda</option>
                <option value="Duda">Duda</option>
              </select>
            </div>

            {/* Nama Baptis */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Nama Baptis</label>
              <input
                type="text"
                value={formData.baptismalName || ""}
                onChange={(e) => setFormData({ ...formData, baptismalName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm"
              />
            </div>

            {/* Tgl Baptis */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Tanggal Baptis</label>
              <input
                type="date"
                value={formData.dateOfBaptism || ""}
                onChange={(e) => setFormData({ ...formData, dateOfBaptism: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm"
              />
            </div>

            {/* Sertifikat Baptis */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1.5">Sertifikat Baptis</label>
              {formData.baptismCertUrl ? (
                <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <svg className="w-5 h-5 text-green-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <a
                    href={formData.baptismCertUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-green-700 hover:underline truncate flex-1"
                  >
                    Lihat Sertifikat
                  </a>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, baptismCertUrl: "" })}
                    className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
                    title="Hapus file"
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
                  sourceList="local, url, camera"
                  className="uc-light"
                  onDoneClick={(e: any) => {
                    const file = e.allEntries?.find((f: any) => f.status === "success");
                    if (file?.cdnUrl) {
                      setFormData((prev) => ({ ...prev, baptismCertUrl: file.cdnUrl }));
                    }
                  }}
                />
              )}
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">No. HP / WhatsApp *</label>
              <input
                type="tel"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Email</label>
              <input
                type="email"
                value={formData.email || ""}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm"
              />
            </div>

            {/* Alamat */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-1.5">Alamat Lengkap *</label>
              <textarea
                required
                rows={3}
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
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
              {saving ? "Menyimpan..." : "Simpan Data"}
            </button>
          </div>
        </form>
      </FormModal>
    </div>
  );
}
