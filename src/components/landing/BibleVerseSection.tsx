interface BibleVerse {
  reference: string;
  text: string;
}

async function fetchBibleVerse(): Promise<BibleVerse> {
  try {
    // Use bible-api.com for random verse - Indonesian translation
    const books = [
      { book: "Mazmur", chapters: 150 },
      { book: "Amsal", chapters: 31 },
      { book: "Yohanes", chapters: 21 },
      { book: "Roma", chapters: 16 },
      { book: "Filipi", chapters: 4 },
      { book: "Kolose", chapters: 4 },
      { book: "Ibrani", chapters: 13 },
    ];

    // Pick based on day of year for consistency within a day
    const dayOfYear = Math.floor(
      (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) /
      86400000
    );
    const bookIndex = dayOfYear % books.length;
    const book = books[bookIndex];
    const chapter = (dayOfYear % book.chapters) + 1;
    const verse = (dayOfYear % 10) + 1;

    const res = await fetch(
      `https://bible-api.com/${book.book}+${chapter}:${verse}?translation=web`,
      { next: { revalidate: 86400 } } // Revalidate daily
    );

    if (!res.ok) throw new Error("Failed to fetch");

    const data = await res.json();
    return {
      reference: data.reference || `${book.book} ${chapter}:${verse}`,
      text: data.text?.trim() || "Tuhan itu baik, suatu perlindungan pada hari kesesakan.",
    };
  } catch {
    return {
      reference: "Mazmur 72:19",
      text: "Dan terpujilah kiranya nama-Nya yang mulia selama-lamanya, dan kiranya kemuliaannya memenuhi seluruh bumi. Amin, ya amin.",
    };
  }
}

export default async function BibleVerseSection() {
  const verse = await fetchBibleVerse();

  return (
    <section className="relative py-16 md:py-24 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-16 bg-gradient-to-b from-transparent to-primary/20" />

      <div className="relative max-w-4xl mx-auto px-4 text-center">
        {/* Label */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="h-px w-12 bg-accent/30" />
          <span className="text-accent font-semibold text-sm tracking-widest uppercase">
            Ayat Hari Ini
          </span>
          <div className="h-px w-12 bg-accent/30" />
        </div>

        {/* Verse card */}
        <div className="glass-white rounded-2xl p-8 md:p-12 relative">
          {/* Quote marks */}
          <div className="absolute top-4 left-6 text-6xl text-primary/10 font-serif leading-none">
            &ldquo;
          </div>
          <div className="absolute bottom-4 right-6 text-6xl text-primary/10 font-serif leading-none">
            &rdquo;
          </div>

          <blockquote className="relative z-10">
            <p className="text-lg md:text-2xl text-foreground leading-relaxed font-light italic mb-6 px-4">
              {verse.text}
            </p>
            <footer className="flex items-center justify-center gap-2">
              <div className="w-8 h-0.5 bg-accent rounded" />
              <cite className="text-primary font-heading font-semibold text-base not-italic">
                {verse.reference}
              </cite>
              <div className="w-8 h-0.5 bg-accent rounded" />
            </footer>
          </blockquote>
        </div>
      </div>
    </section>
  );
}
