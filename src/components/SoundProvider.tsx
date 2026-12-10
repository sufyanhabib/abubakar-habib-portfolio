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
import { readStorage, writeStorage } from "@/lib/storage";

interface SoundContextType {
  playClick: () => void;
  playUiSound: (id: keyof typeof UI_SPRITES, playbackRate?: number) => void;
  playThemeSound: (targetTheme: "light" | "dark") => void;
  playExport: () => void;
  isMuted: boolean;
  toggleMute: () => void;
}

const SoundContext = createContext<SoundContextType | undefined>(undefined);

const SOUND_ASSETS = {
  uiSprite: "/assets/aistudio/portfolio-ui-sprite.wav",
} as const;

type UiSoundId = "click" | "navigate" | "menuOpen" | "menuClose" | "read" | "selectOn" | "selectOff" | "switchOn" | "switchOff" | "muteOn" | "muteOff" | "clap" | "max" | "play" | "stop" | "success" | "error";

const UI_SPRITES: Record<UiSoundId, [number, number]> = {
  click: [0, 120],
  navigate: [150, 230],
  menuOpen: [420, 260],
  menuClose: [720, 260],
  read: [1020, 320],
  selectOn: [1380, 150],
  selectOff: [1570, 170],
  switchOn: [1780, 200],
  switchOff: [2010, 200],
  muteOn: [2240, 210],
  muteOff: [2480, 210],
  clap: [2720, 290],
  max: [3040, 420],
  play: [3490, 260],
  stop: [3780, 220],
  success: [4030, 460],
  error: [4520, 300],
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
  const playSpriteRef = useRef<(id: keyof typeof UI_SPRITES) => void>(() => {});
  isMutedRef.current = isMuted;

  const [playUiSprite] = useSoundEffect(SOUND_ASSETS.uiSprite, {
    sprite: UI_SPRITES,
    volume: 0.18,
    soundEnabled: !isMuted,
    interrupt: true,
  });
  const playSprite = useCallback(
    (id: keyof typeof UI_SPRITES, playbackRate?: number) =>
      playUiSprite({ id, playbackRate }),
    [playUiSprite],
  );
  const playClick = useCallback(() => playSprite("click"), [playSprite]);
  const playExport = useCallback(() => playSprite("success"), [playSprite]);
  const playThemeSound = useCallback(
    (targetTheme: "light" | "dark") => {
      if (isMutedRef.current) return;
      playSprite(targetTheme === "light" ? "switchOn" : "switchOff");
    },
    [playSprite],
  );

  const toggleMute = useCallback(() => {
    const nextMuted = !isMutedRef.current;
    isMutedRef.current = nextMuted;
    setIsMuted(nextMuted);
    writeStorage("portfolio-muted", String(nextMuted));

    playUiSprite({
      id: nextMuted ? "muteOn" : "muteOff",
      forceSoundEnabled: true,
    });
  }, [playUiSprite]);

  useEffect(() => {
    playSpriteRef.current = playSprite;
  }, [playSprite]);

  useEffect(() => {
    const findControl = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return null;
      return target.closest<HTMLElement>(
        'button:not(:disabled), a[href], [role="button"], [role="switch"]',
      );
    };

    const handleInteractiveClick = (event: MouseEvent) => {
      const target = event.target;
      const control = findControl(target);
      if (!control || control.getAttribute("aria-disabled") === "true") return;
      if (control.dataset.sound === "manual" || control.dataset.sound === "off") {
        return;
      }
      const explicitSound = control.dataset.sound;
      const currentToggleState = control.getAttribute("aria-pressed") ??
        control.getAttribute("aria-checked") ??
        control.getAttribute("aria-expanded");
      const soundId = explicitSound === "select"
        ? "selectOn"
        : explicitSound && explicitSound in UI_SPRITES
        ? (explicitSound as keyof typeof UI_SPRITES)
        : control.hasAttribute("aria-expanded")
          ? (currentToggleState === "true" ? "menuClose" : "menuOpen")
          : currentToggleState !== null
            ? (currentToggleState === "true" ? "selectOff" : "selectOn")
        : control.matches("a[href]")
          ? "navigate"
          : "click";
      playSpriteRef.current(soundId);
    };

    document.addEventListener("click", handleInteractiveClick, true);
    return () => document.removeEventListener("click", handleInteractiveClick, true);
  }, []);

  const value = useMemo(
    () => ({
      playClick,
      playUiSound: playSprite,
      playThemeSound,
      playExport,
      isMuted,
      toggleMute,
    }),
    [playClick, playSprite, playThemeSound, playExport, isMuted, toggleMute],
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

