import React from 'react';
import { PhotoFrame3D } from './PhotoFrame3D';

export function MemoryCheckpoint({ checkpoint, isActive, reducedMotion }) {
  return (
    <group>
      <PhotoFrame3D
        photoUrl={checkpoint.photo}
        caption={checkpoint.fallbackCaption}
        position={checkpoint.framePos}
        rotation={checkpoint.frameRot}
        isActive={isActive}
        reducedMotion={reducedMotion}
      />

      {/* Soft glowing ground marker beneath the memory */}
      <mesh
        position={[checkpoint.framePos[0], 0.25, checkpoint.framePos[2]]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[1.6, 2.1, 32]} />
        <meshBasicMaterial
          color={isActive ? '#f9b4d0' : '#f6c978'}
          transparent
          opacity={isActive ? 0.55 : 0.2}
        />
      </mesh>
    </group>
  );
}
