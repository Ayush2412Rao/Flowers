import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import gsap from 'gsap';
import { CHECKPOINTS, PROPOSAL_CONFIG } from '../config/storyConfig';

/**
 * Sketchfab-style interactive 3D camera:
 * - GSAP smoothly flies the camera & OrbitControls target to each checkpoint
 * - Once arrived (or immediately when the user drags/zooms), full 360° orbit,
 *   pan, and zoom controls are active so the user can explore freely.
 */
export function FlyingCamera({
  stage,
  checkpointIndex,
  isPaused,
  timeOfDayRef,
  isMobile,
  reducedMotion,
}) {
  const { camera } = useThree();
  const controlsRef = useRef();
  const tweenRef = useRef(null);
  const isUserInteractingRef = useRef(false);

  useEffect(() => {
    camera.fov = isMobile ? 60 : 48;
    camera.updateProjectionMatrix();
  }, [camera, isMobile]);

  useEffect(() => {
    if (tweenRef.current) {
      tweenRef.current.kill();
    }

    let destPos = [0, 14, 52];
    let destLook = [0, 3, 20];
    let destTime = 0.08;
    let duration = reducedMotion ? 0.4 : 2.8;

    if (stage === 'intro') {
      destPos = [0, 15, 56];
      destLook = [0, 3, 18];
      destTime = 0.08;
      duration = 0.1;
    } else if (stage === 'checkpoint') {
      const cp = CHECKPOINTS[checkpointIndex] || CHECKPOINTS[0];
      const pullBack = isMobile ? 2.4 : 0;
      const dir = new THREE.Vector3(
        cp.cameraPos[0] - cp.lookAt[0],
        cp.cameraPos[1] - cp.lookAt[1],
        cp.cameraPos[2] - cp.lookAt[2]
      ).normalize();

      destPos = [
        cp.cameraPos[0] + dir.x * pullBack,
        cp.cameraPos[1] + (isMobile ? 0.4 : 0),
        cp.cameraPos[2] + dir.z * pullBack,
      ];
      destLook = cp.lookAt;
      destTime = cp.timeOfDay;
      duration = reducedMotion ? 0.5 : checkpointIndex === 0 ? 3.2 : 2.8;
    } else if (stage === 'proposal') {
      destPos = [
        PROPOSAL_CONFIG.cameraPos[0],
        PROPOSAL_CONFIG.cameraPos[1] + (isMobile ? 1.2 : 0),
        PROPOSAL_CONFIG.cameraPos[2] + (isMobile ? 4.5 : 0),
      ];
      destLook = PROPOSAL_CONFIG.lookAt;
      destTime = PROPOSAL_CONFIG.timeOfDay;
      duration = reducedMotion ? 0.5 : 3.6;
    } else if (stage === 'celebration' || stage === 'final') {
      destPos = [0, 5.6, -68];
      destLook = [0, 3.8, -81];
      destTime = 1.0;
      duration = 2.0;
    }

    const tl = gsap.timeline({ paused: isPaused });
    tl.to(
      camera.position,
      {
        x: destPos[0],
        y: destPos[1],
        z: destPos[2],
        duration,
        ease: 'power2.inOut',
      },
      0
    );

    if (controlsRef.current) {
      tl.to(
        controlsRef.current.target,
        {
          x: destLook[0],
          y: destLook[1],
          z: destLook[2],
          duration,
          ease: 'power2.inOut',
          onUpdate: () => controlsRef.current?.update(),
        },
        0
      );
    }

    tl.to(
      timeOfDayRef,
      {
        current: destTime,
        duration: duration * 0.9,
        ease: 'sine.inOut',
      },
      0
    );

    tweenRef.current = tl;
  }, [stage, checkpointIndex, isMobile, reducedMotion, camera, timeOfDayRef]);

  useEffect(() => {
    if (tweenRef.current) {
      if (isPaused) tweenRef.current.pause();
      else tweenRef.current.play();
    }
  }, [isPaused]);

  useFrame(() => {
    if (controlsRef.current) {
      controlsRef.current.update();
    }
  });

  const handleUserStart = () => {
    isUserInteractingRef.current = true;
    if (tweenRef.current && tweenRef.current.isActive()) {
      tweenRef.current.kill();
    }
  };

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.06}
      enablePan
      enableZoom
      minDistance={3.2}
      maxDistance={52}
      maxPolarAngle={Math.PI * 0.485}
      autoRotate={(stage === 'celebration' || stage === 'final') && !isPaused && !reducedMotion}
      autoRotateSpeed={0.65}
      onStart={handleUserStart}
      onEnd={() => {
        isUserInteractingRef.current = false;
      }}
    />
  );
}
