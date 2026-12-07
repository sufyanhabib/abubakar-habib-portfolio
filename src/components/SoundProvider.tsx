import React, { createContext, useContext, useEffect, useRef, useState, useCallback, useMemo } from 'react';

import exportAsset from '@/assets/sounds/export.mp3';

interface SoundContextType {
  playClick: () => void;
  playHover: () => void;
  playThemeSound: (targetTheme: "light" | "dark") => void;
  playExport: () => void;
  isMuted: boolean;
  toggleMute: () => void;
}

const SoundContext = createContext<SoundContextType | undefined>(undefined);

export const SoundProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isMuted, setIsMuted] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('portfolio-muted') === 'true';
    }
    return false;
  });

  const isMutedRef = useRef(isMuted);
  isMutedRef.current = isMuted;

  const audioContext = useRef<AudioContext | null>(null);
  const clickBuffer = useRef<AudioBuffer | null>(null);
  const hoverBuffer = useRef<AudioBuffer | null>(null);
  const exportBuffer = useRef<AudioBuffer | null>(null);
  const exportAudio = useRef<HTMLAudioElement | null>(null);
  const disableAudio = useRef<HTMLAudioElement | null>(null);
  const enableAudio = useRef<HTMLAudioElement | null>(null);
  const switchOnAudio = useRef<HTMLAudioElement | null>(null);
  const switchOffAudio = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Initialize AudioContext lazily on first interaction
    const initAudio = () => {
      if (!audioContext.current) {
        const AudioCtx =
          window.AudioContext ||
          (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        audioContext.current = new AudioCtx();
      }

      // Preload/Decode synth buffers
      clickBuffer.current = createSynthBuffer(audioContext.current, 800, 0.1);
      hoverBuffer.current = createSynthBuffer(audioContext.current, 400, 0.05);
      exportBuffer.current = createExportBuffer(audioContext.current);
    };

    // Lightweight native HTMLAudioElements for export, disable/enable, and light/dark switch cues
    const audio = new Audio(exportAsset);
    audio.volume = 0.3;
    audio.preload = 'auto';
    exportAudio.current = audio;

    const disableCue = new Audio('/assets/aistudio/disable-sound_957d3135.mp3');
    disableCue.volume = 0.55;
    disableCue.preload = 'auto';
    disableAudio.current = disableCue;

    const enableCue = new Audio('/assets/aistudio/enable-sound_8048dea4.mp3');
    enableCue.volume = 0.55;
    enableCue.preload = 'auto';
    enableAudio.current = enableCue;

    const switchOnCue = new Audio('/assets/aistudio/switch-on_9855631d.mp3');
    switchOnCue.volume = 0.55;
    switchOnCue.preload = 'auto';
    switchOnAudio.current = switchOnCue;

    const switchOffCue = new Audio('/assets/aistudio/switch-off_5deacab0.mp3');
    switchOffCue.volume = 0.55;
    switchOffCue.preload = 'auto';
    switchOffAudio.current = switchOffCue;

    const handleFirstInteraction = () => {
      initAudio();
      window.removeEventListener('click', handleFirstInteraction);
    };

    window.addEventListener('click', handleFirstInteraction);
    return () => {
      window.removeEventListener('click', handleFirstInteraction);
      for (const ref of [exportAudio, disableAudio, enableAudio, switchOnAudio, switchOffAudio]) {
        if (ref.current) {
          ref.current.pause();
          ref.current.src = '';
          ref.current = null;
        }
      }
      if (audioContext.current) {
        void audioContext.current.close().catch(() => {});
        audioContext.current = null;
      }
    };
  }, []);

  const createSynthBuffer = (ctx: AudioContext, freq: number, duration: number) => {
    const sampleRate = ctx.sampleRate;
    const frameCount = sampleRate * duration;
    const buffer = ctx.createBuffer(1, frameCount, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < frameCount; i++) {
      // Simple sine wave with exponential decay
      const t = i / sampleRate;
      const decay = Math.exp(-t * 50);
      data[i] = Math.sin(2 * Math.PI * freq * t) * decay * 0.2;
    }
    return buffer;
  };

  const createExportBuffer = (ctx: AudioContext) => {
    const duration = 0.5;
    const sampleRate = ctx.sampleRate;
    const frameCount = sampleRate * duration;
    const buffer = ctx.createBuffer(1, frameCount, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < frameCount; i++) {
      const t = i / sampleRate;
      // White noise with envelope for a "paper" sound
      const noise = Math.random() * 2 - 1;
      const envelope = Math.exp(-t * 10) * (1 - Math.exp(-t * 100)); // Rise and fall
      data[i] = noise * envelope * 0.1;
    }
    return buffer;
  };

  const playSound = (buffer: AudioBuffer | null, volume = 0.5) => {
    const ctx = audioContext.current;
    if (isMuted || !ctx || ctx.state === 'closed' || !buffer) return;

    try {
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }

      const source = ctx.createBufferSource();
      const gainNode = ctx.createGain();

      source.buffer = buffer;
      gainNode.gain.value = volume;

      source.connect(gainNode);
      gainNode.connect(ctx.destination);

      source.start();
    } catch {
      // Ignore Web Audio autoplay/state errors so UI interactions never break
    }
  };

  const playClick = useCallback(() => playSound(clickBuffer.current, 0.15), [isMuted]);
  const playHover = useCallback(() => playSound(hoverBuffer.current, 0.05), [isMuted]);
  const playExport = useCallback(() => {
    if (isMuted) return;
    const audio = exportAudio.current;
    if (audio) {
      try {
        audio.currentTime = 0;
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            playSound(exportBuffer.current, 0.3);
          });
        }
        return;
      } catch {
        // Fallback to synth buffer below
      }
    }
    playSound(exportBuffer.current, 0.3);
  }, [isMuted]);

  const playThemeSound = useCallback((targetTheme: "light" | "dark") => {
    if (isMutedRef.current) return;

    const activeCue = targetTheme === "light" ? switchOnAudio.current : switchOffAudio.current;
    const otherCue = targetTheme === "light" ? switchOffAudio.current : switchOnAudio.current;

    if (otherCue) {
      otherCue.pause();
      otherCue.currentTime = 0;
    }

    if (activeCue) {
      try {
        activeCue.currentTime = 0;
        const playPromise = activeCue.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {});
        }
      } catch {
        // Ignore audio playback errors
      }
    }
  }, []);

  const toggleMute = useCallback(() => {
    const nextMuted = !isMutedRef.current;
    isMutedRef.current = nextMuted;
    setIsMuted(nextMuted);

    try {
      localStorage.setItem('portfolio-muted', String(nextMuted));
    } catch {
      // Ignore storage restrictions
    }

    const activeCue = nextMuted ? disableAudio.current : enableAudio.current;
    const otherCue = nextMuted ? enableAudio.current : disableAudio.current;

    if (otherCue) {
      otherCue.pause();
      otherCue.currentTime = 0;
    }

    if (activeCue) {
      try {
        activeCue.currentTime = 0;
        const playPromise = activeCue.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {});
        }
      } catch {
        // Ignore audio playback errors
      }
    }
  }, []);

  const value = useMemo(() => ({
    playClick,
    playHover,
    playThemeSound,
    playExport,
    isMuted,
    toggleMute
  }), [playClick, playHover, playThemeSound, playExport, isMuted, toggleMute]);

  return (
    <SoundContext.Provider value={value}>
      {children}
    </SoundContext.Provider>
  );
};

export const useSound = () => {
  const context = useContext(SoundContext);
  if (!context) {
    throw new Error('useSound must be used within a SoundProvider');
  }
  return context;
};
