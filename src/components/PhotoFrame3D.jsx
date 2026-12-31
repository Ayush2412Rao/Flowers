import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

function createFallbackTexture(caption) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 512, 640);
  grad.addColorStop(0, '#3a1f47');
  grad.addColorStop(0.5, '#7a3e65');
  grad.addColorStop(1, '#261436');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 640);

  ctx.fillStyle = '#ffe5f0';
  ctx.font = 'italic 32px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Our Little Forever', 256, 290);

  ctx.fillStyle = '#f6c978';
  ctx.font = '24px Georgia, serif';
  ctx.fillText(caption || 'Devi Ji ❤️', 256, 340);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Ornate museum-grade 3D gallery frame mounted on a grounded floral pedestal
 * so every memory feels physically anchored in the world.
 */
export function PhotoFrame3D({
  photoUrl,
  caption,
  position = [0, 3.5, 0],
  rotation = [0, 0, 0],
  isActive = false,
  isHeartHalo = false,
  reducedMotion = false,
}) {
  const frameGroupRef = useRef();
  const [texture, setTexture] = useState(() => createFallbackTexture(caption));
  const [aspect, setAspect] = useState(0.75);

  useEffect(() => {
    let mounted = true;
    const loader = new THREE.TextureLoader();

    loader.load(
      photoUrl,
      (loadedTex) => {
        if (!mounted) {
          loadedTex.dispose();
          return;
        }
        loadedTex.colorSpace = THREE.SRGBColorSpace;
        loadedTex.minFilter = THREE.LinearFilter;
        loadedTex.magFilter = THREE.LinearFilter;
        if (loadedTex.image && loadedTex.image.width && loadedTex.image.height) {
          const ratio = loadedTex.image.width / loadedTex.image.height;
          setAspect(Math.max(0.52, Math.min(1.65, ratio)));
        }
        setTexture(loadedTex);
      },
      undefined,
      () => {}
    );

    return () => {
      mounted = false;
    };
  }, [photoUrl]);

  useFrame((state) => {
    if (!frameGroupRef.current || reducedMotion) return;
    const t = state.clock.elapsedTime;
    frameGroupRef.current.position.y = Math.sin(t * 1.2 + position[2]) * 0.08;
    frameGroupRef.current.rotation.y = Math.sin(t * 0.55 + position[0]) * 0.04;
  });

  const frameHeight = 3.25;
  const frameWidth = frameHeight * aspect;
  const borderPad = 0.2;
  const pedestalHeight = Math.max(0.4, position[1] - frameHeight * 0.5 - 0.15);

  return (
    <group position={position} rotation={rotation}>
      {/* Grounded Stone & Gold Gallery Pedestal */}
      <group position={[0, -frameHeight * 0.5 - pedestalHeight * 0.5 - 0.12, 0]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.26, 0.42, pedestalHeight, 16]} />
          <meshStandardMaterial color="#e8dce2" roughness={0.55} metalness={0.1} />
        </mesh>
        <mesh position={[0, pedestalHeight * 0.5, 0]}>
          <cylinderGeometry args={[0.38, 0.28, 0.14, 16]} />
          <meshStandardMaterial color="#d4af37" roughness={0.32} metalness={0.78} />
        </mesh>
      </group>

      {/* Ornate Floating Gallery Frame */}
      <group ref={frameGroupRef}>
        {/* Brushed Gold Outer Molding */}
        <mesh castShadow>
          <boxGeometry args={[frameWidth + borderPad * 2, frameHeight + borderPad * 2, 0.14]} />
          <meshStandardMaterial
            color="#e2be6d"
            emissive={isActive ? '#f9b4d0' : '#000000'}
            emissiveIntensity={isActive ? 0.18 : 0}
            metalness={0.82}
            roughness={0.24}
          />
        </mesh>

        {/* Warm Ivory Museum Mat */}
        <mesh position={[0, 0, 0.055]}>
          <boxGeometry args={[frameWidth + 0.09, frameHeight + 0.09, 0.05]} />
          <meshStandardMaterial color="#faf3f6" roughness={0.72} />
        </mesh>

        {/* Crisp Photograph Plane */}
        <mesh position={[0, 0, 0.09]}>
          <planeGeometry args={[frameWidth, frameHeight]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>

        {isHeartHalo && (
          <mesh position={[0, 0, -0.08]}>
            <torusGeometry args={[Math.max(frameWidth, frameHeight) * 0.68, 0.045, 16, 64]} />
            <meshStandardMaterial
              color="#f9b4d0"
              emissive="#f6c978"
              emissiveIntensity={1.4}
              metalness={0.6}
              roughness={0.2}
            />
          </mesh>
        )}

        {isActive && (
          <pointLight
            position={[0, 0.8, 2.4]}
            color="#fff0e8"
            intensity={3.2}
            distance={10}
            decay={2}
          />
        )}
      </group>
    </group>
  );
}
