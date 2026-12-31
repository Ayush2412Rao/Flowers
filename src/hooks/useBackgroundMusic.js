import { useEffect, useRef, useState, useCallback } from 'react';
import { AUDIO_CONFIG } from '../config/storyConfig';

/**
 * Global HTML5 Audio controller with smooth fade-ins, volume transitions,
 * and mobile browser compatibility (starts on user gesture).
 */
export function useBackgroundMusic() {
  const audioRef = useRef(null);
  const fadeFrameRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [volume, setVolumeState] = useState(AUDIO_CONFIG.defaultVolume);
  const [userMuted, setUserMuted] = useState(false);

  useEffect(() => {
    const audio = new Audio(AUDIO_CONFIG.src);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0;
    audioRef.current = audio;

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);

    return () => {
      if (fadeFrameRef.current) cancelAnimationFrame(fadeFrameRef.current);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.pause();
      audio.src = '';
    };
  }, []);

  const fadeVolumeTo = useCallback((targetVol, durationMs = 1500) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (fadeFrameRef.current) cancelAnimationFrame(fadeFrameRef.current);

    const startVol = audio.volume;
    const clampedTarget = Math.max(0, Math.min(1, targetVol));
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / Math.max(1, durationMs));
      const eased = 1 - Math.pow(1 - t, 3);
      audio.volume = startVol + (clampedTarget - startVol) * eased;
      if (t < 1) {
        fadeFrameRef.current = requestAnimationFrame(step);
      }
    };

    fadeFrameRef.current = requestAnimationFrame(step);
  }, []);

  const startMusic = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      audio.volume = 0;
      await audio.play();
      setHasStarted(true);
      setIsPlaying(true);
      if (!userMuted) {
        fadeVolumeTo(volume, AUDIO_CONFIG.fadeInMs);
      }
    } catch {
      // Browser blocked autoplay or file unavailable; user can still use play button
      setHasStarted(true);
    }
  }, [fadeVolumeTo, userMuted, volume]);

  const togglePlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      try {
        await audio.play();
        setIsPlaying(true);
        fadeVolumeTo(userMuted ? 0 : volume, 600);
      } catch {
        // Ignore play errors
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, [fadeVolumeTo, userMuted, volume]);

  const setVolume = useCallback(
    (nextVol) => {
      const clamped = Math.max(0, Math.min(1, nextVol));
      setVolumeState(clamped);
      setUserMuted(clamped === 0);
      if (audioRef.current && !audioRef.current.paused) {
        audioRef.current.volume = clamped;
      }
    },
    []
  );

  const transitionSceneVolume = useCallback(
    (targetVol, durationMs = 2000) => {
      if (userMuted || !audioRef.current || audioRef.current.paused) return;
      // Scale relative to user's chosen volume
      const scaled = Math.min(1, targetVol * (volume / AUDIO_CONFIG.defaultVolume));
      fadeVolumeTo(scaled, durationMs);
    },
    [fadeVolumeTo, userMuted, volume]
  );

  return {
    isPlaying,
    hasStarted,
    volume,
    startMusic,
    togglePlay,
    setVolume,
    transitionSceneVolume,
  };
}
