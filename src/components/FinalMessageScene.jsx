import React from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import { FINAL_CONFIG } from '../config/storyConfig';

export function FinalMessageScene({ onReplay }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.1 }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 38,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        pointerEvents: 'none',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 26 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.0, delay: 0.25 }}
        className="glass-panel story-scroll"
        style={{
          pointerEvents: 'auto',
          width: 'min(760px, 95vw)',
          maxHeight: '86vh',
          overflowY: 'auto',
          borderRadius: 28,
          padding: 'clamp(22px, 4vw, 38px) clamp(20px, 4vw, 40px)',
          textAlign: 'center',
        }}
      >
        {/* Couple Photo in Glowing Heart-Accented Frame */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            marginBottom: 20,
          }}
        >
          <div
            className="animate-pulse-glow"
            style={{
              width: 'min(220px, 52vw)',
              aspectRatio: '4 / 5',
              borderRadius: '46% 46% 48% 48% / 40% 40% 56% 56%',
              padding: 5,
              background: 'linear-gradient(135deg, #f9b4d0, #f6c978, #c8b6ff)',
              overflow: 'hidden',
            }}
          >
            <img
              src={FINAL_CONFIG.photo}
              alt={FINAL_CONFIG.fallbackCaption}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                borderRadius: '44% 44% 46% 46% / 38% 38% 54% 54%',
                display: 'block',
              }}
            />
          </div>
        </div>

        <h1
          className="font-serif-romantic glow-text-gold"
          style={{
            fontSize: 'clamp(1.8rem, 4.5vw, 2.8rem)',
            fontWeight: 700,
            background:
              'linear-gradient(135deg, #fff6fb 0%, #f9b4d0 45%, #f6c978 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: 16,
          }}
        >
          {FINAL_CONFIG.heading}
        </h1>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            marginBottom: 22,
          }}
        >
          {FINAL_CONFIG.paragraphs.map((p, idx) => (
            <p
              key={idx}
              className="font-serif-romantic"
              style={{
                fontSize: 'clamp(1.04rem, 2.2vw, 1.25rem)',
                lineHeight: 1.58,
                color: 'rgba(255, 240, 246, 0.92)',
              }}
            >
              {p}
            </p>
          ))}
        </div>

        <p
          className="font-serif-romantic glow-text-pink"
          style={{
            fontSize: 'clamp(1.35rem, 3vw, 1.85rem)',
            fontWeight: 700,
            color: '#ffd1e6',
            marginBottom: 4,
          }}
        >
          {FINAL_CONFIG.signature}
        </p>

        <p
          className="font-serif-romantic"
          style={{
            fontSize: 'clamp(1.1rem, 2.3vw, 1.35rem)',
            fontStyle: 'italic',
            color: '#f6c978',
            marginBottom: 20,
          }}
        >
          {FINAL_CONFIG.foreverYours}
        </p>

        <p
          style={{
            fontSize: '0.88rem',
            letterSpacing: '0.18em',
            color: '#ffe8f2',
            fontWeight: 600,
            marginBottom: 24,
          }}
        >
          {FINAL_CONFIG.tagline}
        </p>

        <button
          type="button"
          onClick={onReplay}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '12px 26px',
            borderRadius: 999,
            border: '1px solid rgba(249, 180, 208, 0.45)',
            background: 'rgba(249, 180, 208, 0.16)',
            color: '#fff',
            fontSize: '0.92rem',
            fontWeight: 500,
            cursor: 'pointer',
          }}
        >
          <RotateCcw size={15} />
          <span>{FINAL_CONFIG.replayLabel}</span>
        </button>
      </motion.div>
    </motion.div>
  );
}
