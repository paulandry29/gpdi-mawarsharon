export default function HeroSection() {
  return (
    <section
      id="beranda"
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      {/* Background image */}
      <img
        src="/hero-bg.png"
        alt=""
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* Dark + gradient overlay for text readability */}
      <div className="absolute inset-0 bg-black/60" />
      <div className="absolute inset-0 gradient-hero opacity-10" />

      {/* Decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />
        <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-white/5 rounded-full blur-2xl animate-float" />
        <div
          className="absolute bottom-1/3 left-1/3 w-48 h-48 bg-primary-light/10 rounded-full blur-2xl animate-float"
          style={{ animationDelay: "1.5s" }}
        />
      </div>

      {/* Grid pattern overlay */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, black 1px, transparent 0)`,
          backgroundSize: "40px 40px",
        }}
      />

      {/* Content */}
      <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
        {/* Glass card */}
        <div className="rounded-3xl p-8 md:p-12 lg:p-16">
          {/* Church emblem */}
          <div className="mb-6 animate-fade-in-up">
            <div className="inline-flex items-center justify-center w-30 h-30 md:w-40 md:h-40 rounded-full overflow-hidden">
              {/* Replace the ✝ with your logo */}
              <img
                src="/logo.png"
                alt="GPDI Mawar Sharon Logo"
                className="w-30 h-30 md:w-40 md:h-40 object-contain"
              />
            </div>
          </div>

          <p
            className="text-white/80 text-sm md:text-base font-medium tracking-[0.2em] uppercase mb-4 animate-fade-in-up"
            style={{ animationDelay: "0.2s" }}
          >
            Gereja Pantekosta di Indonesia
          </p>

          <h1
            className="font-heading text-4xl md:text-5xl lg:text-7xl font-bold text-white mb-4 animate-fade-in-up"
            style={{ animationDelay: "0.4s" }}
          >
            GPDI Mawar Sharon
          </h1>

          <p
            className="text-white/90 text-xl md:text-2xl font-heading font-light mb-6 animate-fade-in-up"
            style={{ animationDelay: "0.5s" }}
          >
            Dampit
          </p>

          <div
            className="w-24 h-0.5 bg-accent mx-auto mb-8 animate-fade-in-up"
            style={{ animationDelay: "0.6s" }}
          />

          <p
            className="text-white/80 text-base md:text-lg max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-in-up"
            style={{ animationDelay: "0.7s" }}
          >
            &ldquo;Sebab di mana dua atau tiga orang berkumpul dalam nama-Ku, di
            situ Aku ada di tengah-tengah mereka.&rdquo;
            <br />
            <span className="text-sm text-white/60 mt-2 inline-block">
              — Matius 18:20
            </span>
          </p>

          <div
            className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-up"
            style={{ animationDelay: "0.9s" }}
          >
            <a
              href="#jadwal"
              className="inline-flex items-center justify-center px-8 py-3.5 bg-white text-primary font-semibold rounded-xl hover:bg-white/90 transition-all duration-300 hover:scale-105 hover:shadow-xl"
            >
              <svg
                className="w-5 h-5 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              Jadwal Ibadah
            </a>
            <a
              href="#acara"
              className="inline-flex items-center justify-center px-8 py-3.5 bg-white/10 text-white font-semibold rounded-xl border border-white/30 hover:bg-white/20 transition-all duration-300 hover:scale-105 backdrop-blur-sm"
            >
              <svg
                className="w-5 h-5 mr-2"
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
              Lihat Acara
            </a>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <svg
          className="w-6 h-6 text-white/60"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 14l-7 7m0 0l-7-7m7 7V3"
          />
        </svg>
      </div>
    </section>
  );
}
