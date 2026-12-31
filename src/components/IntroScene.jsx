import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { INTRO_CONFIG } from '../config/storyConfig';

/**
 * Opening cinematic screen with glowing stars, floating petals,
 * and gradual poetic reveal before entering the 3D world.
 */
export function IntroScene({ onBegin, reducedMotion }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setStep(1), 600);
    const t2 = setTimeout(() => setStep(2), 2800);
    const t3 = setTimeout(() => setStep(3), 5000);
    const t4 = setTimeout(() => setStep(4), 6300);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, []);

  const stars = useMemo(
    () =>
      Array.from({ length: 75 }, (_, i) => ({
        id: i,
        left: `${(i * 37) % 100}%`,
        top: `${(i * 53) % 100}%`,
        size: (i % 3) + 1.2,
        delay: (i % 7) * 0.55,
        duration: 2.4 + (i % 4) * 0.8,
      })),
    []
  );

  const petals = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        id: i,
        left: `${(i * 19 + 5) % 98}%`,
        delay: (i % 8) * 0.9,
        duration: 8 + (i % 5) * 1.8,
        size: 10 + (i % 4) * 4,
        drift: ((i % 2 === 0 ? 1 : -1) * (30 + (i % 4) * 20)),
      })),
    []
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.4, ease: 'easeInOut' }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background:
          'radial-gradient(ellipse at 50% 35%, #1b102d 0%, #0d0818 55%, #05030b 100%)',
        padding: '24px',
        overflow: 'hidden',
      }}
    >
      {/* Twinkling stars */}
      {stars.map((s) => (
        <motion.div
          key={s.id}
          animate={
            reducedMotion
              ? { opacity: 0.6 }
              : { opacity: [0.2, 0.95, 0.2], scale: [0.85, 1.25, 0.85] }
          }
          transition={{
            duration: s.duration,
            delay: s.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{
            position: 'absolute',
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            borderRadius: '50%',
            backgroundColor: s.id % 5 === 0 ? '#f9b4d0' : '#fff6e5',
            boxShadow: '0 0 8px rgba(255, 240, 220, 0.6)',
            pointerEvents: 'none',
          }}
        />
      ))}

      {/* Floating cherry blossom petals */}
      {!reducedMotion &&
        petals.map((p) => (
          <motion.div
            key={p.id}
            initial={{ y: '-10vh', x: 0, rotate: 0, opacity: 0 }}
            animate={{
              y: '110vh',
              x: [0, p.drift, -p.drift * 0.6, p.drift * 0.4],
              rotate: [0, 180, 360],
              opacity: [0, 0.75, 0.75, 0],
            }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: 'linear',
            }}
            style={{
              position: 'absolute',
              left: p.left,
              top: 0,
              width: p.size,
              height: p.size * 0.7,
              borderRadius: '80% 20% 70% 30%',
              background:
                'linear-gradient(135deg, rgba(255,192,218,0.85), rgba(249,150,192,0.55))',
              filter: 'blur(0.4px)',
              pointerEvents: 'none',
            }}
          />
        ))}

      {/* Poetic narrative */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          maxWidth: 740,
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '22px',
        }}
      >
        <AnimatePresence>
          {step >= 1 && (
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.4, ease: 'easeOut' }}
              className="font-serif-romantic"
              style={{
                fontSize: 'clamp(1.25rem, 3.2vw, 1.85rem)',
                fontStyle: 'italic',
                color: 'rgba(255, 232, 243, 0.88)',
                lineHeight: 1.5,
              }}
            >
              {INTRO_CONFIG.line1}
            </motion.p>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {step >= 2 && (
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.4, ease: 'easeOut' }}
              className="font-serif-romantic"
              style={{
                fontSize: 'clamp(1.25rem, 3.2vw, 1.85rem)',
                fontStyle: 'italic',
                color: 'rgba(255, 224, 200, 0.92)',
                lineHeight: 1.5,
              }}
            >
              {INTRO_CONFIG.line2}
            </motion.p>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {step >= 3 && (
            <motion.h1
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 1.3, ease: 'easeOut' }}
              className="font-serif-romantic glow-text-gold"
              style={{
                fontSize: 'clamp(2.1rem, 5.5vw, 3.7rem)',
                fontWeight: 600,
                lineHeight: 1.2,
                marginTop: 14,
                background:
                  'linear-gradient(135deg, #fff6fb 0%, #f9b4d0 48%, #f6c978 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              {INTRO_CONFIG.welcomeTitle}
            </motion.h1>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {step >= 4 && (
            <motion.button
              type="button"
              onClick={onBegin}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.9 }}
              className="animate-pulse-glow"
              style={{
                marginTop: 22,
                padding: '16px 38px',
                borderRadius: 999,
                border: '1px solid rgba(255, 222, 236, 0.55)',
                background:
                  'linear-gradient(135deg, rgba(249,180,208,0.28) 0%, rgba(200,182,255,0.24) 50%, rgba(246,201,120,0.28) 100%)',
                backdropFilter: 'blur(12px)',
                color: '#fff9fc',
                fontSize: 'clamp(1rem, 2.4vw, 1.15rem)',
                fontWeight: 500,
                letterSpacing: '0.06em',
                cursor: 'pointer',
              }}
            >
              {INTRO_CONFIG.ctaLabel}
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
