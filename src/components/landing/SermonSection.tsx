"use client";

import { useState, useEffect } from "react";
import { formatDate, getYoutubeEmbedUrl, getYoutubeThumbnail } from "@/lib/utils";

export default function SermonSection() {
  const [sermons, setSermons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeVideo, setActiveVideo] = useState<string | null>(null);
  const [selectedSermon, setSelectedSermon] = useState<any | null>(null);

  useEffect(() => {
    const fetchSermons = async () => {
      try {
        const res = await fetch("/api/sermons");
        if (res.ok) {
          const data = await res.json();
          const publishedSermons = data.filter((s: any) => s.isPublished);
          setSermons(publishedSermons);
        }
      } catch (error) {
        console.error("Gagal memuat khotbah:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSermons();
  }, []);

  return (
    <section id="khotbah" className="section-padding bg-card relative">
      <div className="max-w-6xl mx-auto">
        {/* Section header */}
        <div className="text-center mb-12">
          <span className="inline-block px-4 py-1.5 bg-primary/10 text-primary text-sm font-semibold rounded-full mb-4">
            Khotbah & Renungan
          </span>
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">
            Khotbah Terbaru
          </h2>
          <p className="text-muted max-w-xl mx-auto">
            Simak khotbah dan renungan terbaru dari pendeta kami.
          </p>
        </div>

        {/* Sermon grid */}
        {loading ? (
          <div className="text-center py-12 text-muted">Memuat khotbah...</div>
        ) : sermons.length === 0 ? (
          <div className="text-center py-12 text-muted">Belum ada khotbah tersedia.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {sermons.map((sermon: any, index: number) => (
              <div
                key={sermon.id}
                className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm card-hover cursor-pointer"
                style={{ animationDelay: `${index * 0.15}s` }}
                onClick={() => setSelectedSermon(sermon)}
              >
                {/* YouTube thumbnail / player */}
                <div className="relative h-48 bg-gray-900 overflow-hidden">
                  {activeVideo === sermon.id ? (
                    <iframe
                      src={`${getYoutubeEmbedUrl(sermon.youtubeUrl)}?autoplay=1`}
                      className="absolute inset-0 w-full h-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      title={sermon.title}
                    />
                  ) : (
                    <div
                      className="absolute inset-0 cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveVideo(sermon.id);
                      }}
                    >
                      {/* YouTube thumbnail */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <img
                          src={getYoutubeThumbnail(sermon.youtubeUrl)}
                          alt={sermon.title}
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors" />
                        <div className="relative text-center text-white z-10">
                          <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center mx-auto mb-2 group-hover:scale-110 group-hover:bg-white/30 transition-all duration-300">
                            <svg
                              className="w-7 h-7 ml-1"
                              fill="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path d="M8 5v14l11-7z" />
                            </svg>
                          </div>
                          <span className="text-xs text-white/80">
                            Tonton Video
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xs font-medium text-muted">
                      {formatDate(sermon.date)}
                    </span>
                  </div>

                  <h3 className="font-heading font-semibold text-lg text-foreground mb-2 group-hover:text-primary transition-colors">
                    {sermon.title}
                  </h3>

                  <p className="text-sm text-primary font-medium mb-3 flex items-center gap-1.5">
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
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                    {sermon.speaker}
                  </p>

                  {sermon.summary && (
                    <p className="text-muted text-sm line-clamp-2">
                      {sermon.summary}
                    </p>
                  )}

                  <button className="mt-4 text-primary font-medium text-sm flex items-center gap-2 group-hover:gap-3 transition-all">
                    Lihat Detail
                    <svg
                      className="w-4 h-4 transition-transform group-hover:translate-x-1"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Sermon Detail Modal */}
      {selectedSermon && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-overlay animate-fade-in"
          onClick={() => setSelectedSermon(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-slide-down"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Embedded YouTube Player */}
            <div className="relative aspect-video bg-gray-900 rounded-t-2xl overflow-hidden">
              <iframe
                src={getYoutubeEmbedUrl(selectedSermon.youtubeUrl)}
                className="absolute inset-0 w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                title={selectedSermon.title}
              />
              <button
                onClick={() => setSelectedSermon(null)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/70 transition-colors z-10"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Modal body */}
            <div className="p-6 md:p-8">
              <h3 className="font-heading font-bold text-2xl text-foreground mb-4">
                {selectedSermon.title}
              </h3>

              <div className="flex flex-wrap gap-4 mb-6">
                <div className="flex items-center gap-2 px-3 py-2 bg-primary/5 rounded-lg">
                  <svg
                    className="w-5 h-5 text-primary"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  <span className="text-sm font-medium text-foreground">
                    {formatDate(selectedSermon.date)}
                  </span>
                </div>
                <div className="flex items-center gap-2 px-3 py-2 bg-accent/5 rounded-lg">
                  <svg
                    className="w-5 h-5 text-accent"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                  <span className="text-sm font-medium text-foreground">
                    {selectedSermon.speaker}
                  </span>
                </div>
              </div>

              {selectedSermon.summary && (
                <p className="text-muted leading-relaxed whitespace-pre-line">
                  {selectedSermon.summary}
                </p>
              )}

              <a
                href={selectedSermon.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
                Tonton di YouTube
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
