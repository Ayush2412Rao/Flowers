import React, { Suspense, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { AnimatePresence } from 'framer-motion';

import { AUDIO_CONFIG, CHECKPOINTS, FINAL_CONFIG } from './config/storyConfig';
import { useBackgroundMusic } from './hooks/useBackgroundMusic';
import { LoadingScreen } from './components/LoadingScreen';
import { IntroScene } from './components/IntroScene';
import { MusicController } from './components/MusicController';
import { WorldEnvironment } from './components/WorldEnvironment';
import { RiverSystem } from './components/RiverSystem';
import { BlossomGarden } from './components/BlossomGarden';
import { MemoryCheckpoint } from './components/MemoryCheckpoint';
import { PhotoFrame3D } from './components/PhotoFrame3D';
import { FlyingCamera } from './components/FlyingCamera';
import { StoryOverlay } from './components/StoryOverlay';
import { ProposalScene } from './components/ProposalScene';
import {
  CelebrationEffects3D,
  CelebrationOverlay,
} from './components/CelebrationScene';
import { FinalMessageScene } from './components/FinalMessageScene';

class WebGLErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'radial-gradient(circle at center, #251338, #080612)',
            padding: 24,
            textAlign: 'center',
          }}
        >
          <div className="glass-panel" style={{ padding: 32, borderRadius: 24, maxWidth: 460 }}>
            <h2 className="font-serif-romantic" style={{ fontSize: '1.8rem', marginBottom: 12 }}>
              Our Little Forever ❤️
            </h2>
            <p style={{ color: 'rgba(255,235,244,0.85)', lineHeight: 1.6 }}>
              Your browser could not initialize 3D WebGL rendering. Please open this page in a
              modern browser like Chrome, Safari, or Edge for the full 3D experience.
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [loadingProgress, setLoadingProgress] = useState(15);
  const [isLoaded, setIsLoaded] = useState(false);
  const [stage, setStage] = useState('intro'); // 'intro' | 'checkpoint' | 'proposal' | 'celebration' | 'final'
  const [checkpointIndex, setCheckpointIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  // Shared mutable ref for smooth 60fps sky/water/lighting interpolation
  const timeOfDayRef = useRef(0.08);

  const {
    isPlaying,
    volume,
    startMusic,
    togglePlay,
    setVolume,
    transitionSceneVolume,
  } = useBackgroundMusic();

  // Responsive listener
  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMq = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onMq);

    return () => {
      window.removeEventListener('resize', onResize);
      mq.removeEventListener?.('change', onMq);
    };
  }, []);

  // Smooth loading progress animation
  useEffect(() => {
    const timer = setInterval(() => {
      setLoadingProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(() => setIsLoaded(true), 350);
          return 100;
        }
        return Math.min(100, prev + 14);
      });
    }, 160);
    return () => clearInterval(timer);
  }, []);

  // Gentle music volume transitions for emotional scenes
  useEffect(() => {
    if (stage === 'proposal') {
      transitionSceneVolume(AUDIO_CONFIG.proposalVolume, 2400);
    } else if (stage === 'celebration' || stage === 'final') {
      transitionSceneVolume(AUDIO_CONFIG.finalVolume, 2000);
    }
  }, [stage, transitionSceneVolume]);

  const handleBeginJourney = () => {
    startMusic();
    setStage('checkpoint');
    setCheckpointIndex(0);
    setIsPaused(false);
  };

  const handlePrev = () => {
    setCheckpointIndex((i) => Math.max(0, i - 1));
    setIsPaused(false);
  };

  const handleNext = () => {
    if (checkpointIndex < CHECKPOINTS.length - 1) {
      setCheckpointIndex((i) => i + 1);
      setIsPaused(false);
    } else {
      setStage('proposal');
    }
  };

  const handleJumpTo = (idx) => {
    setStage('checkpoint');
    setCheckpointIndex(idx);
    setIsPaused(false);
  };

  const handleAcceptProposal = () => {
    setStage('celebration');
    setIsPaused(false);
  };

  const handleReplay = () => {
    setStage('checkpoint');
    setCheckpointIndex(0);
    setIsPaused(false);
    transitionSceneVolume(AUDIO_CONFIG.defaultVolume, 1500);
  };

  return (
    <WebGLErrorBoundary>
      <div style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden' }}>
        {/* 3D World Canvas */}
        <Canvas
          shadows={!isMobile}
          dpr={isMobile ? [1, 1.5] : [1, 2]}
          camera={{ position: [0, 15, 56], fov: isMobile ? 62 : 48, near: 0.2, far: 400 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.05,
          }}
          onCreated={() => setLoadingProgress((p) => Math.max(p, 85))}
        >
          <Suspense fallback={null}>
            <WorldEnvironment timeOfDayRef={timeOfDayRef} isMobile={isMobile} />
            <RiverSystem timeOfDayRef={timeOfDayRef} />
            <BlossomGarden
              timeOfDayRef={timeOfDayRef}
              isMobile={isMobile}
              reducedMotion={reducedMotion}
            />

            {/* 5 Romantic Memory Checkpoints */}
            {CHECKPOINTS.map((cp, idx) => (
              <MemoryCheckpoint
                key={cp.id}
                checkpoint={cp}
                isActive={stage === 'checkpoint' && checkpointIndex === idx}
                reducedMotion={reducedMotion}
              />
            ))}

            {/* Final Couple Photo Frame in the Heart Garden */}
            {(stage === 'celebration' || stage === 'final') && (
              <PhotoFrame3D
                photoUrl={FINAL_CONFIG.photo}
                caption={FINAL_CONFIG.fallbackCaption}
                position={[0, 3.8, -81]}
                rotation={[0, 0, 0]}
                isActive
                isHeartHalo
                reducedMotion={reducedMotion}
              />
            )}

            <CelebrationEffects3D
              active={stage === 'celebration' || stage === 'final'}
              reducedMotion={reducedMotion}
            />

            <FlyingCamera
              stage={stage}
              checkpointIndex={checkpointIndex}
              isPaused={isPaused}
              timeOfDayRef={timeOfDayRef}
              isMobile={isMobile}
              reducedMotion={reducedMotion}
            />

            {!isMobile && !reducedMotion && (
              <EffectComposer>
                <Bloom
                  mipmapBlur
                  luminanceThreshold={0.85}
                  luminanceSmoothing={0.25}
                  intensity={0.65}
                />
              </EffectComposer>
            )}
          </Suspense>
        </Canvas>

        {/* Global Floating Music & Fullscreen Controls */}
        {isLoaded && stage !== 'intro' && (
          <MusicController
            isPlaying={isPlaying}
            volume={volume}
            onTogglePlay={togglePlay}
            onVolumeChange={setVolume}
          />
        )}

        {/* Loading Screen */}
        <AnimatePresence>
          {!isLoaded && <LoadingScreen progress={loadingProgress} />}
        </AnimatePresence>

        {/* Cinematic Opening */}
        <AnimatePresence>
          {isLoaded && stage === 'intro' && (
            <IntroScene onBegin={handleBeginJourney} reducedMotion={reducedMotion} />
          )}
        </AnimatePresence>

        {/* Checkpoint Story Overlay */}
        {stage === 'checkpoint' && (
          <StoryOverlay
            checkpointIndex={checkpointIndex}
            isPaused={isPaused}
            onTogglePause={() => setIsPaused((p) => !p)}
            onPrev={handlePrev}
            onNext={handleNext}
            onJumpTo={handleJumpTo}
            onGoToProposal={() => setStage('proposal')}
          />
        )}

        {/* Grand Proposal Scene */}
        <AnimatePresence>
          {stage === 'proposal' && <ProposalScene onAccept={handleAcceptProposal} />}
        </AnimatePresence>

        {/* Celebration Banner */}
        <AnimatePresence>
          {stage === 'celebration' && (
            <CelebrationOverlay onContinue={() => setStage('final')} />
          )}
        </AnimatePresence>

        {/* Final Forever New Year Message */}
        <AnimatePresence>
          {stage === 'final' && <FinalMessageScene onReplay={handleReplay} />}
        </AnimatePresence>
      </div>
    </WebGLErrorBoundary>
  );
}
