import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useLoader } from '@react-three/fiber';
import { waterVertexShader, waterFragmentShader } from '../shaders/waterShader';

/**
 * Generates a ribbon mesh along a 3D CatmullRomCurve3 for the flowing river.
 */
function createRiverGeometry(curve, segments = 220, width = 9.5) {
  const points = curve.getPoints(segments);
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const pt = points[i];
    const tangent = curve.getTangent(t).normalize();
    const side = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

    // Slightly widen river near proposal lake
    const localWidth = width + (pt.z < -75 ? 4.5 : 0);
    const left = pt.clone().addScaledVector(side, -localWidth * 0.5);
    const right = pt.clone().addScaledVector(side, localWidth * 0.5);

    positions.push(left.x, left.y, left.z);
    positions.push(right.x, right.y, right.z);

    uvs.push(0, t * 14);
    uvs.push(1, t * 14);

    if (i < segments) {
      const a = i * 2;
      const b = i * 2 + 1;
      const c = (i + 1) * 2;
      const d = (i + 1) * 2 + 1;
      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Wooden Bridge over the flowing river at Checkpoint 2 (z ≈ 4)
 */
function WoodenBridge({ position = [0, 0.35, 4], rotationY = -0.18 }) {
  const planks = useMemo(() => Array.from({ length: 16 }, (_, i) => i), []);
  const posts = useMemo(() => [-5.2, -2.6, 0, 2.6, 5.2], []);
  const [woodDiff, woodNor, woodRough] = useLoader(THREE.TextureLoader, [
    '/assets/textures/wood_diff.jpg',
    '/assets/textures/wood_nor.jpg',
    '/assets/textures/wood_rough.jpg',
  ]);
  useMemo(() => {
    woodDiff.colorSpace = THREE.SRGBColorSpace;
  }, [woodDiff]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Arched bridge planks */}
      {planks.map((i) => {
        const t = i / (planks.length - 1);
        const x = (t - 0.5) * 11.4;
        const archY = Math.sin(t * Math.PI) * 1.15;
        const tilt = Math.cos(t * Math.PI) * 0.16;
        return (
          <mesh
            key={i}
            position={[x, archY, 0]}
            rotation={[0, 0, tilt]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.62, 0.14, 3.2]} />
            <meshStandardMaterial
              map={woodDiff}
              normalMap={woodNor}
              roughnessMap={woodRough}
              roughness={0.85}
            />
          </mesh>
        );
      })}

      {/* Side beams */}
      {[-1.45, 1.45].map((zOff, idx) => (
        <group key={idx} position={[0, 0, zOff]}>
          {posts.map((xPos, pIdx) => {
            const t = (xPos + 5.7) / 11.4;
            const archY = Math.sin(t * Math.PI) * 1.15;
            return (
              <group key={pIdx} position={[xPos, archY, 0]}>
                <mesh position={[0, 0.65, 0]} castShadow>
                  <cylinderGeometry args={[0.09, 0.11, 1.45, 8]} />
                  <meshStandardMaterial color="#593825" roughness={0.9} />
                </mesh>
                {/* Glowing warm bridge lantern on outer/center posts */}
                {(pIdx === 0 || pIdx === 2 || pIdx === 4) && (
                  <group position={[0, 1.48, 0]}>
                    <mesh>
                      <sphereGeometry args={[0.14, 10, 10]} />
                      <meshStandardMaterial
                        color="#ffdca8"
                        emissive="#ffae52"
                        emissiveIntensity={2.2}
                      />
                    </mesh>
                    <pointLight color="#ffbe6b" intensity={2.2} distance={8} decay={2} />
                  </group>
                )}
              </group>
            );
          })}
          {/* Top handrail */}
          <mesh position={[0, 1.65, 0]} rotation={[0, 0, 0]} castShadow>
            <boxGeometry args={[11.2, 0.1, 0.12]} />
            <meshStandardMaterial color="#7a5138" roughness={0.85} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function RiverSystem({ timeOfDayRef }) {
  const materialRef = useRef();

  const { riverGeo, stonesData } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-12, 0.12, 65),
      new THREE.Vector3(-4, 0.12, 36),
      new THREE.Vector3(0, 0.12, 12),
      new THREE.Vector3(0.5, 0.12, 4), // Under Wooden Bridge
      new THREE.Vector3(-3, 0.12, -16),
      new THREE.Vector3(-6, 0.12, -38),
      new THREE.Vector3(-2, 0.12, -62),
      new THREE.Vector3(0, 0.12, -96), // Flows behind Proposal Heart Garden
      new THREE.Vector3(14, 0.12, -118),
    ]);

    const geo = createRiverGeometry(curve, 220, 9.2);

    // Riverbank stones
    const stones = [];
    const pts = curve.getPoints(90);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const tan = curve.getTangent(i / pts.length);
      const side = new THREE.Vector3(-tan.z, 0, tan.x).normalize();
      for (const dir of [-1, 1]) {
        if ((i + (dir > 0 ? 1 : 0)) % 2 === 0) {
          const offset = 4.6 + ((i * 17) % 10) * 0.15;
          const pos = p.clone().addScaledVector(side, dir * offset);
          stones.push({
            position: [pos.x, 0.08, pos.z],
            scale: [0.45 + (i % 4) * 0.18, 0.22 + (i % 3) * 0.1, 0.4 + (i % 5) * 0.15],
            rotation: [0, (i * 1.3) % Math.PI, 0],
          });
        }
      }
    }

    return { riverGeo: geo, stonesData: stones };
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uNightMix: { value: 0 },
      uSunDir: { value: new THREE.Vector3(0.3, 0.4, -0.85) },
    }),
    []
  );

  useFrame((_, delta) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value += delta;
      materialRef.current.uniforms.uNightMix.value = THREE.MathUtils.smoothstep(
        timeOfDayRef.current,
        0.45,
        0.95
      );
    }
  });

  return (
    <group>
      {/* Flowing Water Mesh */}
      <mesh geometry={riverGeo} receiveShadow>
        <shaderMaterial
          ref={materialRef}
          vertexShader={waterVertexShader}
          fragmentShader={waterFragmentShader}
          uniforms={uniforms}
          transparent
          depthWrite={false}
        />
      </mesh>

      {/* Riverbed beneath water so water has natural depth */}
      <mesh position={[0, -0.35, -25]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[180, 220]} />
        <meshStandardMaterial color="#0d231e" roughness={1} />
      </mesh>

      {/* Riverbank Stones */}
      {stonesData.map((s, idx) => (
        <mesh
          key={idx}
          position={s.position}
          scale={s.scale}
          rotation={s.rotation}
          receiveShadow
          castShadow
        >
          <dodecahedronGeometry args={[1, 1]} />
          <meshStandardMaterial color={idx % 2 === 0 ? '#5c6168' : '#4a4e54'} roughness={0.9} />
        </mesh>
      ))}

      {/* Wooden Bridge at Checkpoint 2 */}
      <WoodenBridge position={[0.4, 0.25, 4]} rotationY={-0.12} />
    </group>
  );
}
