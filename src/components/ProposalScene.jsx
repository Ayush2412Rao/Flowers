import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PROPOSAL_CONFIG } from '../config/storyConfig';
import { FloatingNoButton } from './FloatingNoButton';

export function ProposalScene({ onAccept }) {
  const [noHint, setNoHint] = useState('');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.0 }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 35,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        pointerEvents: 'none',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 28, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1.1, delay: 0.4, ease: 'easeOut' }}
        className="glass-panel story-scroll"
        style={{
          pointerEvents: 'auto',
          width: 'min(700px, 95vw)',
          maxHeight: '84vh',
          overflowY: 'auto',
          borderRadius: 28,
          padding: 'clamp(22px, 4vw, 40px) clamp(20px, 4vw, 42px)',
          textAlign: 'center',
        }}
      >
        <p
          style={{
            fontSize: '0.75rem',
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: '#f6c978',
            marginBottom: 10,
          }}
        >
          {PROPOSAL_CONFIG.locationName}
        </p>

        <h2
          className="font-serif-romantic glow-text-pink"
          style={{
            fontSize: 'clamp(1.75rem, 4.4vw, 2.75rem)',
            fontWeight: 600,
            color: '#ffe8f2',
            marginBottom: 18,
          }}
        >
          {PROPOSAL_CONFIG.heading}
        </h2>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            marginBottom: 22,
          }}
        >
          {PROPOSAL_CONFIG.paragraphs.map((text, idx) => (
            <p
              key={idx}
              className="font-serif-romantic"
              style={{
                fontSize: 'clamp(1.05rem, 2.3vw, 1.3rem)',
                lineHeight: 1.55,
                color: 'rgba(255, 240, 246, 0.9)',
              }}
            >
              {text}
            </p>
          ))}
        </div>

        <p
          className="font-serif-romantic glow-text-gold"
          style={{
            fontSize: 'clamp(1.25rem, 3vw, 1.75rem)',
            fontWeight: 600,
            lineHeight: 1.45,
            color: '#ffd9e8',
            whiteSpace: 'pre-line',
            marginBottom: 26,
          }}
        >
          {PROPOSAL_CONFIG.question}
        </p>

        {/* Humorous feedback when she tries clicking NO */}
        <div style={{ minHeight: 28, marginBottom: 12 }}>
          <AnimatePresence mode="wait">
            {noHint && (
              <motion.p
                key={noHint}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                style={{
                  fontSize: '0.96rem',
                  color: '#f6c978',
                  fontWeight: 500,
                }}
              >
                {noHint}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* YES & NO Buttons */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 18,
            flexWrap: 'wrap',
          }}
        >
          <motion.button
            type="button"
            onClick={onAccept}
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.96 }}
            className="animate-pulse-glow"
            style={{
              padding: '16px 34px',
              borderRadius: 999,
              border: '1px solid rgba(255, 215, 232, 0.65)',
              background:
                'linear-gradient(135deg, #e84a7f 0%, #f98ab4 50%, #f6c978 100%)',
              color: '#fff',
              fontSize: 'clamp(1.02rem, 2.5vw, 1.16rem)',
              fontWeight: 600,
              letterSpacing: '0.04em',
              cursor: 'pointer',
              minWidth: 200,
            }}
          >
            {PROPOSAL_CONFIG.yesLabel}
          </motion.button>

          <FloatingNoButton onAttempt={setNoHint} />
        </div>
      </motion.div>
    </motion.div>
  );
}
