import Navbar from "@/components/landing/Navbar";
import HeroSection from "@/components/landing/HeroSection";
import BibleVerseSection from "@/components/landing/BibleVerseSection";
import ScheduleSection from "@/components/landing/ScheduleSection";
import NewsSection from "@/components/landing/NewsSection";
import EventsSection from "@/components/landing/EventsSection";
import SermonSection from "@/components/landing/SermonSection";
import GallerySection from "@/components/landing/GallerySection";
import Footer from "@/components/landing/Footer";

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <Navbar />
      <HeroSection />
      <BibleVerseSection />
      <ScheduleSection />
      <SermonSection />
      <EventsSection />
      <NewsSection />
      <GallerySection />
      <Footer />
    </main>
  );
}
