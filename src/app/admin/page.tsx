import { prisma } from "@/lib/prisma";

export default async function AdminDashboard() {
  // Fetch real counts from DB
  const memberCount = await prisma.member.count();
  const upcomingEventsCount = await prisma.event.count({
    where: { date: { gte: new Date() } }
  });
  const publishedNewsCount = await prisma.news.count({
    where: { isPublished: true }
  });
  const galleryAlbumCount = await prisma.galleryAlbum.count();

  // Fetch recent activity
  const recentMembers = await prisma.member.findMany({ orderBy: { createdAt: "desc" }, take: 2 });
  const recentEvents = await prisma.event.findMany({ orderBy: { createdAt: "desc" }, take: 2 });
  const recentNews = await prisma.news.findMany({ orderBy: { createdAt: "desc" }, take: 1 });

  const activities = [
    ...recentMembers.map((m: { name: string; createdAt: Date }) => ({ action: "Anggota baru ditambahkan", name: m.name, time: new Date(m.createdAt).toLocaleDateString("id-ID"), icon: "👤", ts: m.createdAt.getTime() })),
    ...recentEvents.map((e: { title: string; createdAt: Date }) => ({ action: "Acara baru dibuat", name: e.title, time: new Date(e.createdAt).toLocaleDateString("id-ID"), icon: "📅", ts: e.createdAt.getTime() })),
    ...recentNews.map((n: { title: string; createdAt: Date }) => ({ action: "Berita dipublikasikan", name: n.title, time: new Date(n.createdAt).toLocaleDateString("id-ID"), icon: "📰", ts: n.createdAt.getTime() })),
  ].sort((a, b) => b.ts - a.ts).slice(0, 5);

  const stats = [
    {
      label: "Total Anggota",
      value: memberCount.toString(),
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
      color: "bg-blue-50 text-blue-600",
      trend: "+5 bulan ini",
    },
    {
      label: "Acara Mendatang",
      value: upcomingEventsCount.toString(),
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
      color: "bg-amber-50 text-amber-600",
      trend: "Bulan ini",
    },
    {
      label: "Berita Terpublikasi",
      value: publishedNewsCount.toString(),
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
        </svg>
      ),
      color: "bg-green-50 text-green-600",
      trend: "Aktif",
    },
    {
      label: "Album Galeri",
      value: galleryAlbumCount.toString(),
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
      color: "bg-purple-50 text-purple-600",
      trend: "45 foto",
    },
  ];

  return (
    <div className="space-y-8 pt-12 lg:pt-0">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl md:text-3xl font-bold text-foreground">
          Dashboard
        </h1>
        <p className="text-muted mt-1">
          Selamat datang di panel admin GPDI Mawar Sharon Dampit
        </p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <div
            key={index}
            className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm card-hover"
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`p-3 rounded-xl ${stat.color}`}>{stat.icon}</div>
            </div>
            <p className="text-3xl font-heading font-bold text-foreground">{stat.value}</p>
            <p className="text-sm text-muted mt-1">{stat.label}</p>
            <p className="text-xs text-primary font-medium mt-2">{stat.trend}</p>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <h2 className="font-heading text-lg font-semibold text-foreground mb-4">
          Aksi Cepat
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { href: "/admin/members", label: "Tambah Anggota", icon: "👥" },
            { href: "/admin/news", label: "Buat Berita", icon: "📰" },
            { href: "/admin/events", label: "Buat Acara", icon: "📅" },
            { href: "/admin/sermons", label: "Tambah Khotbah", icon: "🎤" },
          ].map((action) => (
            <a
              key={action.href}
              href={action.href}
              className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-50 hover:bg-primary/5 hover:border-primary/20 border border-transparent text-foreground font-medium text-sm transition-all duration-200"
            >
              <span className="text-xl">{action.icon}</span>
              {action.label}
            </a>
          ))}
        </div>
      </div>

      {/* Recent Activity placeholder */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <h2 className="font-heading text-lg font-semibold text-foreground mb-4">
          Aktivitas Terakhir
        </h2>
        <div className="space-y-4">
          {activities.length > 0 ? activities.map((activity, index) => (
            <div
              key={index}
              className="flex items-center gap-4 py-3 border-b border-gray-50 last:border-0"
            >
              <span className="text-xl">{activity.icon}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">{activity.action}</p>
                <p className="text-xs text-muted truncate">{activity.name}</p>
              </div>
              <span className="text-xs text-muted whitespace-nowrap">{activity.time}</span>
            </div>
          )) : (
            <p className="text-sm text-muted">Belum ada aktivitas.</p>
          )}
        </div>
      </div>
    </div>
  );
}
