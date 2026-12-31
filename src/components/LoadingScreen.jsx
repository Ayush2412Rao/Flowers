import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

export function LoadingScreen({ progress = 0 }) {
  const pct = Math.min(100, Math.max(0, Math.round(progress)));

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.0, ease: 'easeInOut' }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 60,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background:
          'radial-gradient(circle at 50% 40%, #1d1233 0%, #0d091a 55%, #06040d 100%)',
        padding: '24px',
      }}
    >
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
        style={{
          width: 72,
          height: 72,
          borderRadius: '50%',
          border: '1px solid rgba(249, 180, 208, 0.35)',
          borderTopColor: '#f6c978',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 28,
          boxShadow: '0 0 40px rgba(249, 180, 208, 0.25)',
        }}
      >
        <Sparkles size={28} color="#f9b4d0" />
      </motion.div>

      <h2
        className="font-serif-romantic glow-text-pink"
        style={{
          fontSize: 'clamp(1.6rem, 4vw, 2.4rem)',
          fontWeight: 500,
          letterSpacing: '0.03em',
          textAlign: 'center',
          marginBottom: 10,
          color: '#ffe8f2',
        }}
      >
        Creating Our Little Universe...
      </h2>

      <p
        style={{
          fontSize: '0.9rem',
          color: 'rgba(255, 228, 240, 0.65)',
          marginBottom: 28,
          letterSpacing: '0.06em',
          textAlign: 'center',
        }}
      >
        Preparing a special New Year surprise for Devi Ji
      </p>

      <div
        style={{
          width: 'min(300px, 78vw)',
          height: 4,
          borderRadius: 999,
          background: 'rgba(255, 255, 255, 0.1)',
          overflow: 'hidden',
          marginBottom: 12,
        }}
      >
        <motion.div
          style={{
            height: '100%',
            borderRadius: 999,
            background: 'linear-gradient(90deg, #f9b4d0, #c8b6ff, #f6c978)',
            width: `${pct}%`,
          }}
          transition={{ duration: 0.25 }}
        />
      </div>

      <span
        style={{
          fontSize: '0.78rem',
          color: 'rgba(246, 201, 120, 0.85)',
          letterSpacing: '0.15em',
        }}
      >
        {pct}%
      </span>
    </motion.div>
  );
}
