import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { PROPOSAL_CONFIG } from '../config/storyConfig';

/**
 * Playful NO button that smoothly floats/bounces away from cursor or touch
 * on both desktop and mobile, never allowing an accidental click.
 */
export function FloatingNoButton({ onAttempt }) {
  const [escaped, setEscaped] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0, rotate: 0 });
  const [attempts, setAttempts] = useState(0);

  const dodge = useCallback(
    (e) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const btnW = 140;
      const btnH = 54;
      const pad = 24;

      // Pick a safe random viewport coordinate away from center-bottom YES button
      let nextX = pad + Math.random() * Math.max(40, vw - btnW - pad * 2);
      let nextY = pad + Math.random() * Math.max(40, vh - btnH - pad * 2);

      // Avoid the lower-center zone where YES button sits
      if (Math.abs(nextX - vw / 2) < 120 && nextY > vh * 0.55) {
        nextY = Math.max(pad, vh * 0.2 + Math.random() * (vh * 0.28));
      }

      const nextRotate = (Math.random() - 0.5) * 28;
      const nextAttempts = attempts + 1;

      setEscaped(true);
      setPos({ x: nextX, y: nextY, rotate: nextRotate });
      setAttempts(nextAttempts);

      const msgs = PROPOSAL_CONFIG.noMessages;
      onAttempt?.(msgs[(nextAttempts - 1) % msgs.length]);
    },
    [attempts, onAttempt]
  );

  const scale = Math.max(0.75, 1 - attempts * 0.03);

  return (
    <motion.button
      type="button"
      onMouseEnter={dodge}
      onTouchStart={dodge}
      onPointerDown={(e) => {
        if (e.pointerType !== 'mouse') dodge(e);
      }}
      onClick={dodge}
      animate={
        escaped
          ? {
              position: 'fixed',
              left: pos.x,
              top: pos.y,
              rotate: pos.rotate,
              scale,
              zIndex: 55,
            }
          : {
              scale: 1,
              rotate: 0,
            }
      }
      transition={{
        type: 'spring',
        stiffness: 340,
        damping: 20,
      }}
      style={{
        padding: '14px 30px',
        borderRadius: 999,
        border: '1px solid rgba(255, 255, 255, 0.25)',
        background: 'rgba(32, 20, 48, 0.78)',
        backdropFilter: 'blur(12px)',
        color: 'rgba(255, 228, 240, 0.9)',
        fontSize: '1.02rem',
        fontWeight: 500,
        cursor: 'pointer',
        touchAction: 'none',
        userSelect: 'none',
        minWidth: 126,
      }}
    >
      {PROPOSAL_CONFIG.noLabel}
    </motion.button>
  );
}
