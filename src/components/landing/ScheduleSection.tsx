import { prisma } from "@/lib/prisma";
import { WorshipSchedule } from "@prisma/client";
import { getDayOrder } from "@/lib/utils";


export default async function ScheduleSection() {
  const schedules = await prisma.worshipSchedule.findMany({
    where: { isActive: true },
    orderBy: { order: "asc" },
  });


  const dayColors: Record<string, string> = {
    Minggu: "from-primary to-primary-light",
    Senin: "from-blue-500 to-blue-400",
    Selasa: "from-blue-600 to-blue-500",
    Rabu: "from-primary to-blue-500",
    Kamis: "from-blue-500 to-primary-light",
    Jumat: "from-primary-dark to-primary",
    Sabtu: "from-accent to-accent-light",
  };

  const dayIcons: Record<string, string> = {
    Minggu: "☀️",
    Rabu: "🙏",
    Jumat: "🎵",
    Sabtu: "📖",
  };

  const sorted = [...schedules].sort(
    (a, b) => getDayOrder(a.dayOfWeek) - getDayOrder(b.dayOfWeek)
  );

  return (
    <section id="jadwal" className="section-padding bg-white relative">
      {/* Subtle background pattern */}
      <div
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, #1E40AF 1px, transparent 0)`,
          backgroundSize: "32px 32px",
        }}
      />

      <div className="relative max-w-6xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-12">
          <span className="inline-block px-4 py-1.5 bg-primary/10 text-primary text-sm font-semibold rounded-full mb-4">
            Jadwal Ibadah
          </span>
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">
            Jadwal Ibadah Mingguan
          </h2>
          <p className="text-muted max-w-xl mx-auto">
            Mari bersama-sama beribadah dan memuliakan Tuhan. Berikut jadwal
            ibadah rutin kami.
          </p>
        </div>

        {/* Schedule cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sorted.map((schedule: WorshipSchedule, index: number) => (
            <div
              key={schedule.id}
              className="group relative bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden card-hover"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Top color bar */}
              <div
                className={`h-1.5 bg-gradient-to-r ${dayColors[schedule.dayOfWeek] || "from-primary to-primary-light"
                  }`}
              />

              <div className="p-6">
                {/* Day & icon */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">
                      {dayIcons[schedule.dayOfWeek] || "⛪"}
                    </span>
                    <span className="font-heading font-bold text-primary text-lg">
                      {schedule.dayOfWeek}
                    </span>
                  </div>
                  <span className="px-3 py-1 bg-primary/10 text-primary text-sm font-semibold rounded-lg">
                    {schedule.time}
                  </span>
                </div>

                {/* Title */}
                <h3 className="font-heading font-semibold text-xl text-foreground mb-2 group-hover:text-primary transition-colors">
                  {schedule.title}
                </h3>

                {/* Description */}
                {schedule.description && (
                  <p className="text-muted text-sm mb-3">
                    {schedule.description}
                  </p>
                )}

                {/* Location */}
                {schedule.location && (
                  <div className="flex items-center gap-2 text-sm text-muted">
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                    <span>{schedule.location}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
