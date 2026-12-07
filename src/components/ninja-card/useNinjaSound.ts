import { useEffect, useCallback, useRef } from 'react';
import { useSound } from '../SoundProvider';

import levelUpAsset from '@/assets/sounds/naruto-jutsu-sound.mp3';
import lightningAsset from '@/assets/sounds/chidori.mp3';
import waterAsset from '@/assets/sounds/WATER-dragon-jutsu.mp3';
import handSignsAsset from '@/assets/sounds/naruto-hand-signs.mp3';
import teleportAsset from '@/assets/sounds/teleport-sasuke.mp3';
import sasukeAsset from '@/assets/sounds/saaaske.mp3';
import katonAsset from '@/assets/sounds/katon.mp3';

export const useNinjaSound = () => {
  const { isMuted } = useSound();
  const synthCtxRef = useRef<AudioContext | null>(null);
  const levelUpSound = useRef<HTMLAudioElement | null>(null);
  const hoverSound = useRef<HTMLAudioElement | null>(null);
  const sharinganSound = useRef<HTMLAudioElement | null>(null);
  const lightningSound = useRef<HTMLAudioElement | null>(null);
  const waterSound = useRef<HTMLAudioElement | null>(null);
  const handSignsSound = useRef<HTMLAudioElement | null>(null);
  const teleportSound = useRef<HTMLAudioElement | null>(null);
  const sasukeSound = useRef<HTMLAudioElement | null>(null);
  const katonSound = useRef<HTMLAudioElement | null>(null);

  const getSynthContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    if (!synthCtxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      synthCtxRef.current = new AudioCtx();
    }
    if (synthCtxRef.current.state === 'suspended') {
      void synthCtxRef.current.resume().catch(() => {});
    }
    return synthCtxRef.current;
  }, []);

  // Synth fallback for reliability
  const playSynthSparks = useCallback(() => {
    if (isMuted) return;
    try {
      const ctx = getSynthContext();
      if (!ctx) return;

      const count = 5;
      for (let i = 0; i < count; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(Math.random() * 2000 + 500, ctx.currentTime + i * 0.05);
        gain.gain.setValueAtTime(0.05, ctx.currentTime + i * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.05 + 0.02);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.05);
        osc.stop(ctx.currentTime + i * 0.05 + 0.02);
      }
    } catch {
      // Ignore Web Audio errors on restricted devices
    }
  }, [isMuted, getSynthContext]);

  const playSynthWave = useCallback(() => {
    if (isMuted) return;
    try {
      const ctx = getSynthContext();
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(200, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + 0.5);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } catch {
      // Ignore Web Audio errors on restricted devices
    }
  }, [isMuted, getSynthContext]);

  useEffect(() => {
    const createSound = (src: string, volume: number, loop = false) => {
      const audio = new Audio(src);
      audio.volume = volume;
      audio.loop = loop;
      audio.preload = 'metadata';
      return audio;
    };

    levelUpSound.current = createSound(levelUpAsset, 0.4);
    hoverSound.current = createSound(
      'https://assets.mixkit.co/sfx/preview/mixkit-fast-small-sweep-transition-166.mp3',
      0.15
    );
    sharinganSound.current = createSound(
      'https://assets.mixkit.co/sfx/preview/mixkit-deep-ambient-hum-2144.mp3',
      0.2,
      true
    );
    lightningSound.current = createSound(lightningAsset, 0.7);
    waterSound.current = createSound(waterAsset, 0.85);
    handSignsSound.current = createSound(handSignsAsset, 0.6);
    teleportSound.current = createSound(teleportAsset, 0.6);
    sasukeSound.current = createSound(sasukeAsset, 0.7);
    katonSound.current = createSound(katonAsset, 0.7);

    const allRefs = [
      levelUpSound,
      hoverSound,
      sharinganSound,
      lightningSound,
      waterSound,
      handSignsSound,
      teleportSound,
      sasukeSound,
      katonSound,
    ];

    return () => {
      for (const ref of allRefs) {
        if (ref.current) {
          ref.current.pause();
          ref.current.src = '';
          ref.current = null;
        }
      }
      if (synthCtxRef.current) {
        void synthCtxRef.current.close().catch(() => {});
        synthCtxRef.current = null;
      }
    };
  }, []);

  const playElement = useCallback(
    (audio: HTMLAudioElement | null, onFail?: () => void) => {
      if (isMuted) return;
      if (!audio) {
        onFail?.();
        return;
      }
      try {
        audio.currentTime = 0;
        const promise = audio.play();
        if (promise && typeof promise.catch === 'function') {
          promise.catch(() => {
            onFail?.();
          });
        }
      } catch {
        onFail?.();
      }
    },
    [isMuted]
  );

  const playLevelUp = useCallback(() => {
    playElement(levelUpSound.current);
  }, [playElement]);

  const playHover = useCallback(() => {
    playElement(hoverSound.current);
  }, [playElement]);

  const playSharingan = useCallback(() => {
    playElement(sharinganSound.current);
  }, [playElement]);

  const stopSharingan = useCallback(() => {
    if (sharinganSound.current) {
      sharinganSound.current.pause();
      sharinganSound.current.currentTime = 0;
    }
  }, []);

  const playLightning = useCallback(() => {
    if (isMuted) return;
    playSynthSparks();
    playElement(lightningSound.current);
  }, [isMuted, playSynthSparks, playElement]);

  const playWater = useCallback(() => {
    if (isMuted) return;
    if (waterSound.current) {
      waterSound.current.pause();
    }
    playElement(waterSound.current, playSynthWave);
  }, [isMuted, playElement, playSynthWave]);

  const playHandSigns = useCallback(() => {
    playElement(handSignsSound.current);
  }, [playElement]);

  const playTeleport = useCallback(() => {
    playElement(teleportSound.current);
  }, [playElement]);

  const playSasuke = useCallback(() => {
    playElement(sasukeSound.current);
  }, [playElement]);

  const playKaton = useCallback(() => {
    playElement(katonSound.current);
  }, [playElement]);

  return {
    playLevelUp,
    playHover,
    playSharingan,
    stopSharingan,
    playLightning,
    playWater,
    playHandSigns,
    playTeleport,
    playSasuke,
    playKaton,
  };
};
