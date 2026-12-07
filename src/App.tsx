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
import { findSectionElement, normalizeSectionId } from "@/hooks/useActiveSectionObserver";
import { Suspense, lazy, useEffect, useLayoutEffect, useRef } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { MotionConfig } from "motion/react";

const NinjaProfilePage = lazy(() =>
  import("@/pages/NinjaProfilePage").then((m) => ({ default: m.NinjaProfilePage }))
);
const AdminPage = lazy(() =>
  import("@/pages/AdminPage").then((m) => ({ default: m.AdminPage }))
);

function RouteFallback() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-400 flex items-center justify-center">
      <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em]">
        <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
        <span>Loading view...</span>
      </div>
    </div>
  );
}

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
    <div className="relative min-h-screen bg-background text-foreground">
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
        <MotionConfig reducedMotion="user">
          <SoundProvider>
            <BrowserRouter>
              <RouteScrollManager />
              <Suspense fallback={<RouteFallback />}>
                <Routes>
                  <Route path="/" element={<Portfolio />} />
                  <Route path="/articles/:slug" element={<Portfolio />} />
                  <Route path="/dossier" element={<NinjaProfilePage />} />
                  <Route path="/admin" element={<AdminPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </BrowserRouter>
          </SoundProvider>
        </MotionConfig>
      </FirebaseProvider>
    </ErrorBoundary>
  );
}
