import { Navbar } from "@/components/Navbar";
import { Hero } from "@/sections/Hero";
import { About } from "@/sections/About";
import { Skills } from "@/sections/Skills";
import { Experience } from "@/sections/Experience";
import { Projects } from "@/sections/Projects";
import { Articles } from "@/sections/Articles";
import { Contact } from "@/sections/Contact";
import { Footer } from "@/sections/Footer";
import { SoundProvider } from "@/components/SoundProvider";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { FirebaseProvider } from "@/components/FirebaseProvider";
import { NinjaProfilePage } from "@/pages/NinjaProfilePage";
import { AdminPage } from "@/pages/AdminPage";
import { findSectionElement, normalizeSectionId } from "@/hooks/useActiveSectionObserver";
import { useEffect, useLayoutEffect, useRef } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { MotionConfig } from "motion/react";

const NAVBAR_HEADER_OFFSET = 85;

function scrollToHashTarget(rawHash: string, behavior: ScrollBehavior = "smooth") {
  const targetId = normalizeSectionId(rawHash);
  if (!targetId) return;

  if (targetId === "hero") {
    window.scrollTo({ top: 0, behavior });
    return;
  }

  const el = findSectionElement(targetId);
  if (!el) return;

  const targetY = el.getBoundingClientRect().top + window.scrollY - NAVBAR_HEADER_OFFSET + 4;
  window.scrollTo({
    top: Math.max(0, targetY),
    behavior,
  });
}

function RouteScrollManager() {
  const { pathname, hash, state } = useLocation();
  const prevPathnameRef = useRef<string | null>(null);

  useLayoutEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  useEffect(() => {
    const prevPathname = prevPathnameRef.current;
    prevPathnameRef.current = pathname;

    // Keep underlying portfolio scroll position intact while an article modal route is active
    if (pathname.startsWith("/articles/")) {
      return;
    }

    const navState = state as { fromNavbarScroll?: boolean } | null;

    if (pathname === "/" && hash) {
      if (navState?.fromNavbarScroll) {
        return;
      }

      let rafId = 0;
      const delay = prevPathname?.startsWith("/articles/") ? 80 : 40;
      const timerId = window.setTimeout(() => {
        rafId = window.requestAnimationFrame(() => {
          scrollToHashTarget(hash, "smooth");
        });
      }, delay);

      return () => {
        window.clearTimeout(timerId);
        if (rafId) window.cancelAnimationFrame(rafId);
      };
    }

    // Returning from /articles/:slug back to "/" via browser Back preserves scroll position
    if (pathname === "/" && prevPathname?.startsWith("/articles/")) {
      return;
    }

    window.scrollTo({
      top: 0,
      behavior: prevPathname === "/" && pathname === "/" ? "smooth" : "auto",
    });
  }, [pathname, hash, state]);

  return null;
}

function Portfolio() {
  return (
    <div className="relative min-h-screen bg-background text-foreground selection:bg-primary/30 selection:text-primary">
      <Navbar />
      <main className="relative">
        <Hero />
        <About />
        <Skills />
        <Experience />
        <Projects />
        <Articles />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <MotionConfig reducedMotion="never">
          <SoundProvider>
            <BrowserRouter>
              <RouteScrollManager />
              <Routes>
                <Route path="/" element={<Portfolio />} />
                <Route path="/articles/:slug" element={<Portfolio />} />
                <Route path="/dossier" element={<NinjaProfilePage />} />
                <Route path="/admin" element={<AdminPage />} />
              </Routes>
            </BrowserRouter>
          </SoundProvider>
        </MotionConfig>
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
