import React, { useState } from 'react';
import { Volume2, VolumeX, Play, Pause, Maximize2, Minimize2, Music } from 'lucide-react';
import { AUDIO_CONFIG } from '../config/storyConfig';

export function MusicController({
  isPlaying,
  volume,
  onTogglePlay,
  onVolumeChange,
}) {
  const [showSlider, setShowSlider] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 16,
        right: 16,
        zIndex: 40,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
      }}
      onMouseEnter={() => setShowSlider(true)}
      onMouseLeave={() => setShowSlider(false)}
    >
      <div
        className="glass-pill"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '8px 12px',
          borderRadius: 999,
        }}
      >
        <Music
          size={14}
          color="#f9b4d0"
          style={{
            opacity: isPlaying ? 1 : 0.5,
          }}
        />
        <span
          className="font-sans-clean"
          style={{
            fontSize: '0.75rem',
            color: 'rgba(255, 238, 246, 0.85)',
            maxWidth: 110,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            display: 'none',
          }}
        >
          {AUDIO_CONFIG.title}
        </span>

        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Pause music' : 'Play music'}
          style={{
            width: 30,
            height: 30,
            borderRadius: '50%',
            border: '1px solid rgba(249,180,208,0.3)',
            background: 'rgba(249,180,208,0.16)',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          {isPlaying ? <Pause size={13} /> : <Play size={13} />}
        </button>

        <button
          type="button"
          onClick={() => onVolumeChange(volume > 0 ? 0 : AUDIO_CONFIG.defaultVolume)}
          aria-label={volume === 0 ? 'Unmute music' : 'Mute music'}
          style={{
            width: 28,
            height: 28,
            borderRadius: '50%',
            border: 'none',
            background: 'transparent',
            color: 'rgba(255,240,248,0.85)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          {volume === 0 ? <VolumeX size={15} /> : <Volume2 size={15} />}
        </button>

        {showSlider && (
          <input
            type="range"
            min="0"
            max="1"
            step="0.02"
            value={volume}
            onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
            aria-label="Music volume"
            style={{
              width: 72,
              accentColor: '#f9b4d0',
              cursor: 'pointer',
            }}
          />
        )}

        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          style={{
            width: 28,
            height: 28,
            borderRadius: '50%',
            border: 'none',
            background: 'transparent',
            color: 'rgba(255,240,248,0.85)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
        </button>
      </div>
    </div>
  );
}
