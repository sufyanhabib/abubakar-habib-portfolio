import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "motion/react";
import { useSound } from "@/components/SoundProvider";
import { readStorage, writeStorage } from "@/lib/storage";

export function ThemeToggle() {
  const { playThemeSound } = useSound();
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof window !== "undefined") {
      const saved = readStorage("theme");
      if (saved === "light" || saved === "dark") return saved;
      
      // Default to 'dark' if no theme is found in localStorage or system preferences
      return "dark";
    }
    return "dark";
  });
  const [themePulseKey, setThemePulseKey] = useState(0);

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
      root.setAttribute('data-theme', 'dark');
    } else {
      root.classList.remove("dark");
      root.setAttribute('data-theme', 'light');
    }
    writeStorage("theme", theme);
  }, [theme]);

  useEffect(() => {
    const handleSync = (e: Event) => {
      const next = (e as CustomEvent<"light" | "dark">).detail;
      if (next === "light" || next === "dark") {
        setTheme(next);
      }
    };
    window.addEventListener("portfolio-theme-sync", handleSync);
    return () => window.removeEventListener("portfolio-theme-sync", handleSync);
  }, []);

  const toggleTheme = () => {
    const next: "light" | "dark" = theme === "light" ? "dark" : "light";
    setTheme(next);
    setThemePulseKey((k) => k + 1);
    playThemeSound(next);
    window.dispatchEvent(new CustomEvent<"light" | "dark">("portfolio-theme-sync", { detail: next }));
  };

  return (
    <motion.button
      type="button"
      onClick={toggleTheme}
      data-sound="manual"
      whileTap={{ scale: 0.88 }}
      whileHover={{ scale: 1.06 }}
      transition={{ type: "spring", stiffness: 450, damping: 24 }}
      className={cn(
        buttonVariants({ variant: "ghost", size: "icon" }),
        "rounded-full w-10 h-10 cursor-pointer relative overflow-hidden"
      )}
      aria-label="Toggle theme"
      aria-pressed={theme === "dark"}
    >
      {themePulseKey > 0 && (
        <motion.span
          key={`theme-switch-ring-${themePulseKey}`}
          aria-hidden="true"
          initial={
            theme === "light"
              ? { scale: 0.45, opacity: 0.65 }
              : { scale: 1.2, opacity: 0.5 }
          }
          animate={
            theme === "light"
              ? { scale: 1.38, opacity: 0 }
              : { scale: 0.45, opacity: 0 }
          }
          transition={{ duration: 0.38, ease: "easeOut" }}
          className="pointer-events-none absolute inset-1 rounded-full border border-current"
        />
      )}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={theme}
          initial={
            theme === "light"
              ? { y: 14, scale: 0.72, rotate: 90, opacity: 0 }
              : { y: -14, scale: 0.72, rotate: -90, opacity: 0 }
          }
          animate={{ y: 0, scale: 1, rotate: 0, opacity: 1 }}
          exit={
            theme === "light"
              ? { y: -14, scale: 0.72, rotate: -90, opacity: 0 }
              : { y: 14, scale: 0.72, rotate: 90, opacity: 0 }
          }
          transition={{ type: "spring", stiffness: 420, damping: 26 }}
          className="flex items-center justify-center"
        >
          {theme === "light" ? (
            <Moon className="h-[1.2rem] w-[1.2rem]" />
          ) : (
            <Sun className="h-[1.2rem] w-[1.2rem]" />
          )}
        </motion.div>
      </AnimatePresence>
    </motion.button>
  );
}

