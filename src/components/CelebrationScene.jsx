import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { motion } from 'framer-motion';
import { PROPOSAL_CONFIG } from '../config/storyConfig';

/**
 * 3D Fireworks, Heart-Shaped Particles & Celebration Petal Rain
 * rendered inside the Three.js Canvas when she says YES!
 */
export function CelebrationEffects3D({ active, reducedMotion }) {
  const heartsRef = useRef();
  const fireworksRef = useRef();
  const rainRef = useRef();

  const heartCount = 160;
  const fwCount = 260;
  const rainCount = 360;

  const heartPositions = useMemo(() => {
    const arr = new Float32Array(heartCount * 3);
    for (let i = 0; i < heartCount; i++) {
      const t = (i / heartCount) * Math.PI * 2;
      const s = 0.35 + (i % 4) * 0.08;
      arr[i * 3] = 16 * Math.pow(Math.sin(t), 3) * s * 0.45;
      arr[i * 3 + 1] =
        4.5 +
        (13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t)) *
          s *
          0.35;
      arr[i * 3 + 2] = -80 + ((i % 7) - 3) * 0.6;
    }
    return arr;
  }, []);

  const fireworkData = useMemo(() => {
    const positions = new Float32Array(fwCount * 3);
    const velocities = [];
    const centers = [
      [-10, 14, -88],
      [10, 15, -90],
      [0, 17, -94],
      [-6, 12, -84],
      [7, 13, -85],
    ];
    for (let i = 0; i < fwCount; i++) {
      const c = centers[i % centers.length];
      positions[i * 3] = c[0];
      positions[i * 3 + 1] = c[1];
      positions[i * 3 + 2] = c[2];

      const theta = (i * 2.39996) % (Math.PI * 2);
      const phi = Math.acos(1 - 2 * ((i % 52) / 52));
      const speed = 3.5 + (i % 5) * 1.1;
      velocities.push({
        vx: Math.sin(phi) * Math.cos(theta) * speed,
        vy: Math.cos(phi) * speed,
        vz: Math.sin(phi) * Math.sin(theta) * speed,
        cx: c[0],
        cy: c[1],
        cz: c[2],
      });
    }
    return { positions, velocities };
  }, []);

  const rainPositions = useMemo(() => {
    const arr = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      arr[i * 3] = ((i * 13) % 44) - 22;
      arr[i * 3 + 1] = 1 + ((i * 7) % 18);
      arr[i * 3 + 2] = -64 - ((i * 11) % 34);
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    if (!active || reducedMotion) return;
    const t = state.clock.elapsedTime;

    if (heartsRef.current) {
      heartsRef.current.rotation.y = Math.sin(t * 0.5) * 0.25;
      heartsRef.current.position.y = Math.sin(t * 1.2) * 0.35;
    }

    if (fireworksRef.current) {
      const pos = fireworksRef.current.geometry.attributes.position;
      const cycle = (t * 0.65) % 1;
      for (let i = 0; i < fwCount; i++) {
        const v = fireworkData.velocities[i];
        const age = (cycle + (i % 5) * 0.18) % 1;
        pos.setXYZ(
          i,
          v.cx + v.vx * age * 2.2,
          v.cy + v.vy * age * 2.2 - age * age * 3.2,
          v.cz + v.vz * age * 2.2
        );
      }
      pos.needsUpdate = true;
    }

    if (rainRef.current) {
      const pos = rainRef.current.geometry.attributes.position;
      for (let i = 0; i < rainCount; i++) {
        let y = pos.getY(i) - delta * 2.8;
        if (y < 0.2) y = 18;
        pos.setY(i, y);
      }
      pos.needsUpdate = true;
    }
  });

  if (!active) return null;

  return (
    <group>
      {/* Glowing Heart Constellation */}
      <points ref={heartsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={heartCount}
            array={heartPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.42}
          color="#ff88b8"
          transparent
          opacity={0.95}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* Sky Fireworks */}
      <points ref={fireworksRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={fwCount}
            array={fireworkData.positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.48}
          color="#ffd984"
          transparent
          opacity={0.95}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* Celebration Petal Rain */}
      <points ref={rainRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={rainCount}
            array={rainPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.3}
          color="#ffb7d5"
          transparent
          opacity={0.9}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

/**
 * Celebration Overlay Banner ("SHE SAID YES!")
 */
export function CelebrationOverlay({ onContinue }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.9 }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 38,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        pointerEvents: 'none',
      }}
    >
      <motion.div
        initial={{ scale: 0.75, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 160, damping: 14 }}
        className="glass-panel"
        style={{
          pointerEvents: 'auto',
          padding: 'clamp(28px, 5vw, 48px) clamp(28px, 6vw, 56px)',
          borderRadius: 32,
          textAlign: 'center',
          maxWidth: 'min(580px, 92vw)',
        }}
      >
        <h1
          className="font-serif-romantic glow-text-gold"
          style={{
            fontSize: 'clamp(2.4rem, 6.5vw, 4.2rem)',
            fontWeight: 700,
            letterSpacing: '0.06em',
            background:
              'linear-gradient(135deg, #fff6fb 0%, #f9b4d0 45%, #f6c978 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: 12,
          }}
        >
          {PROPOSAL_CONFIG.celebrationTitle}
        </h1>

        <p
          className="font-serif-romantic"
          style={{
            fontSize: 'clamp(1.15rem, 2.8vw, 1.55rem)',
            color: 'rgba(255, 236, 244, 0.92)',
            marginBottom: 28,
          }}
        >
          {PROPOSAL_CONFIG.celebrationSubtitle}
        </p>

        <motion.button
          type="button"
          onClick={onContinue}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.97 }}
          style={{
            padding: '13px 30px',
            borderRadius: 999,
            border: '1px solid rgba(246, 201, 120, 0.55)',
            background:
              'linear-gradient(135deg, rgba(249,180,208,0.34), rgba(246,201,120,0.34))',
            color: '#fff',
            fontSize: '0.98rem',
            fontWeight: 500,
            cursor: 'pointer',
          }}
        >
          Read My New Year Wish ✨
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
