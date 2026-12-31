import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, Play, Sparkles, Move } from 'lucide-react';
import { CHECKPOINTS } from '../config/storyConfig';

export function StoryOverlay({
  checkpointIndex,
  isPaused,
  onTogglePause,
  onPrev,
  onNext,
  onJumpTo,
  onGoToProposal,
}) {
  const cp = CHECKPOINTS[checkpointIndex];
  if (!cp) return null;

  const isLast = checkpointIndex === CHECKPOINTS.length - 1;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 30,
        pointerEvents: 'none',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '16px',
      }}
    >
      {/* Top Bar: Location Badge + Interactive 3D Hint */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: 8,
        }}
      >
        <div
          className="glass-pill"
          style={{
            padding: '8px 15px',
            borderRadius: 999,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            pointerEvents: 'auto',
          }}
        >
          <Sparkles size={14} color="#f6c978" />
          <span
            style={{
              fontSize: '0.74rem',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: '#f9b4d0',
              fontWeight: 600,
            }}
          >
            Memory {cp.number}
          </span>
          <span style={{ color: 'rgba(255,255,255,0.35)' }}>•</span>
          <span style={{ fontSize: '0.78rem', color: 'rgba(255,244,248,0.88)' }}>
            {cp.locationName}
          </span>
        </div>

        <div
          className="glass-pill"
          style={{
            padding: '6px 12px',
            borderRadius: 999,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: '0.72rem',
            color: 'rgba(255, 236, 245, 0.78)',
          }}
        >
          <Move size={13} color="#f9b4d0" />
          <span>Drag to look around • Scroll/Pinch to zoom</span>
        </div>
      </div>

      {/* Bottom Story Card + Navigation */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 12,
          width: '100%',
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={cp.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="glass-panel story-scroll"
            style={{
              pointerEvents: 'auto',
              width: 'min(540px, 92vw)',
              maxHeight: '22vh',
              overflowY: 'auto',
              borderRadius: 18,
              padding: 'clamp(10px, 1.8vw, 15px) clamp(16px, 2.5vw, 24px)',
              textAlign: 'center',
            }}
          >
            <h2
              className="font-serif-romantic glow-text-gold"
              style={{
                fontSize: 'clamp(1.35rem, 3vw, 1.85rem)',
                fontWeight: 600,
                color: '#ffe8f2',
                marginBottom: 8,
              }}
            >
              {cp.title}
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {cp.messages.map((line, i) => (
                <p
                  key={i}
                  className="font-serif-romantic"
                  style={{
                    fontSize: 'clamp(1rem, 2.1vw, 1.18rem)',
                    lineHeight: 1.5,
                    color: 'rgba(255, 240, 246, 0.92)',
                  }}
                >
                  {line}
                </p>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Controls Bar */}
        <div
          className="glass-pill"
          style={{
            pointerEvents: 'auto',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '8px 14px',
            borderRadius: 999,
          }}
        >
          <button
            type="button"
            onClick={onPrev}
            disabled={checkpointIndex === 0}
            aria-label="Previous memory"
            style={{
              width: 38,
              height: 38,
              borderRadius: '50%',
              border: '1px solid rgba(255,255,255,0.16)',
              background: 'rgba(255,255,255,0.06)',
              color: checkpointIndex === 0 ? 'rgba(255,255,255,0.28)' : '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: checkpointIndex === 0 ? 'default' : 'pointer',
            }}
          >
            <ChevronLeft size={18} />
          </button>

          <button
            type="button"
            onClick={onTogglePause}
            aria-label={isPaused ? 'Resume flight' : 'Pause flight'}
            style={{
              width: 38,
              height: 38,
              borderRadius: '50%',
              border: '1px solid rgba(249,180,208,0.35)',
              background: 'rgba(249,180,208,0.15)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            {isPaused ? <Play size={16} /> : <Pause size={16} />}
          </button>

          {/* Checkpoint Dots */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '0 6px' }}>
            {CHECKPOINTS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onJumpTo(idx)}
                aria-label={`Go to memory ${idx + 1}: ${item.title}`}
                style={{
                  width: idx === checkpointIndex ? 22 : 8,
                  height: 8,
                  borderRadius: 999,
                  border: 'none',
                  background:
                    idx === checkpointIndex
                      ? 'linear-gradient(90deg, #f9b4d0, #f6c978)'
                      : 'rgba(255,255,255,0.28)',
                  transition: 'all 0.3s ease',
                  cursor: 'pointer',
                }}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={isLast ? onGoToProposal : onNext}
            style={{
              height: 38,
              padding: '0 16px',
              borderRadius: 999,
              border: '1px solid rgba(246, 201, 120, 0.45)',
              background:
                'linear-gradient(135deg, rgba(249,180,208,0.32), rgba(246,201,120,0.32))',
              color: '#fff9fc',
              fontSize: '0.84rem',
              fontWeight: 500,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              cursor: 'pointer',
            }}
          >
            <span>{isLast ? 'Continue ✨' : 'Next'}</span>
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
