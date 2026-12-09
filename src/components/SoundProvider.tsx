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
  playUiSound: (id: keyof typeof UI_SPRITES) => void;
  playThemeSound: (targetTheme: "light" | "dark") => void;
  playExport: () => void;
  isMuted: boolean;
  toggleMute: () => void;
}

const SoundContext = createContext<SoundContextType | undefined>(undefined);

const SOUND_ASSETS = {
  uiSprite: "/assets/aistudio/portfolio-ui-sprite.wav",
  switchOn: "/assets/aistudio/switch-on_9855631d.mp3",
  switchOff: "/assets/aistudio/switch-off_5deacab0.mp3",
  enable: "/assets/aistudio/enable-sound_8048dea4.mp3",
  disable: "/assets/aistudio/disable-sound_957d3135.mp3",
} as const;

type UiSoundId = "hover" | "click" | "navigate" | "read" | "selectOn" | "selectOff" | "play" | "stop" | "success" | "error";

const UI_SPRITES: Record<UiSoundId, [number, number]> = {
  hover: [0, 110],
  click: [150, 130],
  navigate: [320, 190],
  read: [550, 220],
  selectOn: [810, 150],
  selectOff: [1000, 150],
  play: [1190, 180],
  stop: [1410, 150],
  success: [1600, 330],
  error: [1970, 230],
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
  const stopSpriteRef = useRef<() => void>(() => {});
  const hoverActiveRef = useRef(false);
  isMutedRef.current = isMuted;

  const [playUiSprite, { stop: stopUiSprite }] = useSoundEffect(SOUND_ASSETS.uiSprite, {
    sprite: UI_SPRITES,
    volume: 0.11,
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

  const playSprite = useCallback(
    (id: keyof typeof UI_SPRITES) => playUiSprite({ id }),
    [playUiSprite],
  );
  const playClick = useCallback(() => playSprite("click"), [playSprite]);
  const playHover = useCallback(() => playSprite("hover"), [playSprite]);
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
    playSpriteRef.current = playSprite;
    stopSpriteRef.current = () => stopUiSprite();
  }, [playSprite, stopUiSprite]);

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
      if (hoverActiveRef.current) {
        stopSpriteRef.current();
        hoverActiveRef.current = false;
      }
      const soundId = explicitSound === "select"
        ? "selectOn"
        : explicitSound && explicitSound in UI_SPRITES
        ? (explicitSound as keyof typeof UI_SPRITES)
        : currentToggleState !== null
          ? (currentToggleState === "true" ? "selectOff" : "selectOn")
        : control.matches("a[href]")
          ? "navigate"
          : "click";
      playSpriteRef.current(soundId);
    };

    const handlePointerOver = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const control = findControl(event.target);
      if (!control || control.dataset.sound === "off") return;
      if (event.relatedTarget instanceof Node && control.contains(event.relatedTarget)) return;
      hoverActiveRef.current = true;
      playSpriteRef.current("hover");
    };

    const handlePointerOut = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const control = findControl(event.target);
      if (!control || (event.relatedTarget instanceof Node && control.contains(event.relatedTarget))) return;
      if (hoverActiveRef.current) {
        stopSpriteRef.current();
        hoverActiveRef.current = false;
      }
    };

    document.addEventListener("click", handleInteractiveClick, true);
    document.addEventListener("pointerover", handlePointerOver, true);
    document.addEventListener("pointerout", handlePointerOut, true);
    return () => {
      document.removeEventListener("click", handleInteractiveClick, true);
      document.removeEventListener("pointerover", handlePointerOver, true);
      document.removeEventListener("pointerout", handlePointerOut, true);
    };
  }, []);

  const value = useMemo(
    () => ({
      playClick,
      playHover,
      playUiSound: playSprite,
      playThemeSound,
      playExport,
      isMuted,
      toggleMute,
    }),
    [playClick, playHover, playSprite, playThemeSound, playExport, isMuted, toggleMute],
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

