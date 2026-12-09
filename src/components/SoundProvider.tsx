import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import useSoundEffect from "use-sound";
import exportAsset from "@/assets/sounds/export.mp3";
import { readStorage, writeStorage } from "@/lib/storage";

interface SoundContextType {
  playClick: () => void;
  playHover: () => void;
  playThemeSound: (targetTheme: "light" | "dark") => void;
  playExport: () => void;
  isMuted: boolean;
  toggleMute: () => void;
}

const SoundContext = createContext<SoundContextType | undefined>(undefined);

const SOUND_ASSETS = {
  click: "/assets/aistudio/switch-on_9855631d.mp3",
  switchOn: "/assets/aistudio/switch-on_9855631d.mp3",
  switchOff: "/assets/aistudio/switch-off_5deacab0.mp3",
  enable: "/assets/aistudio/enable-sound_8048dea4.mp3",
  disable: "/assets/aistudio/disable-sound_957d3135.mp3",
} as const;

export const SoundProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isMuted, setIsMuted] = useState(() => {
    if (typeof window !== "undefined") {
      return readStorage("portfolio-muted") === "true";
    }
    return false;
  });

  const isMutedRef = useRef(isMuted);
  const playClickRef = useRef<() => void>(() => {});
  const playSwitchOnRef = useRef<() => void>(() => {});
  const playSwitchOffRef = useRef<() => void>(() => {});
  isMutedRef.current = isMuted;

  const [playClickCue] = useSoundEffect(SOUND_ASSETS.click, {
    volume: 0.1,
    soundEnabled: !isMuted,
    interrupt: true,
  });
  const [playHoverCue] = useSoundEffect(SOUND_ASSETS.click, {
    volume: 0.045,
    soundEnabled: !isMuted,
    interrupt: true,
  });
  const [playSwitchOn] = useSoundEffect(SOUND_ASSETS.switchOn, {
    volume: 0.18,
    soundEnabled: !isMuted,
    interrupt: true,
  });
  const [playSwitchOff] = useSoundEffect(SOUND_ASSETS.switchOff, {
    volume: 0.18,
    soundEnabled: !isMuted,
    interrupt: true,
  });
  const [playEnableCue] = useSoundEffect(SOUND_ASSETS.enable, {
    volume: 0.24,
    interrupt: true,
  });
  const [playDisableCue] = useSoundEffect(SOUND_ASSETS.disable, {
    volume: 0.24,
    interrupt: true,
  });
  const [playExportCue] = useSoundEffect(exportAsset, {
    volume: 0.3,
    soundEnabled: !isMuted,
    interrupt: true,
  });

  const playClick = useCallback(() => playClickCue(), [playClickCue]);
  const playHover = useCallback(() => playHoverCue(), [playHoverCue]);
  const playExport = useCallback(() => playExportCue(), [playExportCue]);
  const playThemeSound = useCallback(
    (targetTheme: "light" | "dark") => {
      if (isMutedRef.current) return;
      if (targetTheme === "light") playSwitchOn();
      else playSwitchOff();
    },
    [playSwitchOff, playSwitchOn],
  );

  const toggleMute = useCallback(() => {
    const nextMuted = !isMutedRef.current;
    isMutedRef.current = nextMuted;
    setIsMuted(nextMuted);
    writeStorage("portfolio-muted", String(nextMuted));

    if (nextMuted) playDisableCue();
    else playEnableCue();
  }, [playDisableCue, playEnableCue]);

  useEffect(() => {
    playClickRef.current = playClick;
    playSwitchOnRef.current = playSwitchOn;
    playSwitchOffRef.current = playSwitchOff;
  }, [playClick, playSwitchOn, playSwitchOff]);

  useEffect(() => {
    const handleInteractiveClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const control = target.closest<HTMLElement>(
        'button:not(:disabled), a[href], [role="button"], [role="switch"]',
      );
      if (!control || control.getAttribute("aria-disabled") === "true") return;
      if (control.dataset.sound === "manual" || control.dataset.sound === "off") {
        return;
      }
      if (control.dataset.sound === "select") {
        playSwitchOnRef.current();
        return;
      }

      playClickRef.current();
    };

    document.addEventListener("click", handleInteractiveClick, true);
    return () => document.removeEventListener("click", handleInteractiveClick, true);
  }, []);

  const value = useMemo(
    () => ({
      playClick,
      playHover,
      playThemeSound,
      playExport,
      isMuted,
      toggleMute,
    }),
    [playClick, playHover, playThemeSound, playExport, isMuted, toggleMute],
  );

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
};

export const useSound = () => {
  const context = useContext(SoundContext);
  if (!context) {
    throw new Error("useSound must be used within a SoundProvider");
  }
  return context;
};

