import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useLoader } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import { skyVertexShader, skyFragmentShader } from '../shaders/skyShader';
import { getSoftGlowSprite } from '../utils/proceduralTextures';

function hash2(x, z) {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function noise2(x, z) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function fbm(x, z) {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 5; i++) {
    val += amp * noise2(x * freq, z * freq);
    freq *= 2.03;
    amp *= 0.48;
  }
  return val;
}

export function getTerrainHeight(x, z) {
  const riverCenterX = Math.sin(z * 0.045) * 4.0 - 1.5;
  const distFromRiver = Math.abs(x - riverCenterX);

  let y = 0;
  if (distFromRiver < 5.6) {
    y = -0.95 * (1 - distFromRiver / 5.6);
  } else {
    const valley = (fbm(x * 0.028 + 10, z * 0.028 + 10) - 0.45) * 1.6;
    const edge = Math.min(1, (distFromRiver - 5.6) / 11);
    y = edge * (0.28 + valley);

    const sideDist = Math.max(0, Math.abs(x) - 26);
    const backDist = Math.max(0, -100 - z);
    const mountainMask = Math.max(sideDist / 36, backDist / 34);
    if (mountainMask > 0) {
      const ridge = Math.pow(fbm(x * 0.032 + 4.2, z * 0.032 - 2.1), 1.3);
      y += Math.pow(mountainMask, 1.4) * (15 + ridge * 38);
    }
  }

  const distProposal = Math.hypot(x, z + 80);
  if (distProposal < 16) {
    const blend = 1 - distProposal / 16;
    y = THREE.MathUtils.lerp(y, 0.22, blend * 0.9);
  }

  const distOverlook = Math.hypot(x + 16, z + 32);
  if (distOverlook < 14) {
    const blend = 1 - distOverlook / 14;
    y = THREE.MathUtils.lerp(y, 3.6, blend * 0.85);
  }

  return y;
}

/**
 * Unified seamless PBR terrain:
 * Smoothly blends Poly Haven grass and rock textures by slope & elevation
 * with dual-scale anti-tiling so there are zero grid seams or cliff cuts.
 */
function SeamlessPBRTerrain() {
  const [grassDiff, grassNor, grassRough, rockDiff, rockNor] = useLoader(
    THREE.TextureLoader,
    [
      '/assets/textures/grass_diff.jpg',
      '/assets/textures/grass_nor.jpg',
      '/assets/textures/grass_rough.jpg',
      '/assets/textures/rock_diff.jpg',
      '/assets/textures/rock_nor.jpg',
    ]
  );

  useMemo(() => {
    [grassDiff, grassNor, grassRough, rockDiff, rockNor].forEach((t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
    });
    grassDiff.colorSpace = THREE.SRGBColorSpace;
    rockDiff.colorSpace = THREE.SRGBColorSpace;
  }, [grassDiff, grassNor, grassRough, rockDiff, rockNor]);

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(270, 290, 200, 210);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i) - 25;
      pos.setZ(i, z);
      pos.setY(i, getTerrainHeight(x, z));
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  const customMaterial = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({
      map: grassDiff,
      normalMap: grassNor,
      roughnessMap: grassRough,
      roughness: 0.94,
      metalness: 0.0,
    });

    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uRockDiff = { value: rockDiff };
      shader.uniforms.uRockNor = { value: rockNor };

      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
           varying vec3 vTerrainWorldPos;
           varying vec3 vTerrainWorldNormal;`
        )
        .replace(
          '#include <worldpos_vertex>',
          `#include <worldpos_vertex>
           vec4 tWp = modelMatrix * vec4(transformed, 1.0);
           vTerrainWorldPos = tWp.xyz;
           vTerrainWorldNormal = normalize(mat3(modelMatrix) * objectNormal);`
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
           uniform sampler2D uRockDiff;
           uniform sampler2D uRockNor;
           varying vec3 vTerrainWorldPos;
           varying vec3 vTerrainWorldNormal;`
        )
        .replace(
          '#include <map_fragment>',
          `
           // Anti-tiled dual-scale world-space UVs for grass & rock
           vec2 uvGrassA = vTerrainWorldPos.xz * 0.14;
           vec2 uvGrassB = vec2(
             vTerrainWorldPos.x * 0.052 - vTerrainWorldPos.z * 0.031,
             vTerrainWorldPos.x * 0.031 + vTerrainWorldPos.z * 0.052
           );
           vec4 gCol = mix(
             texture2D(map, uvGrassA),
             texture2D(map, uvGrassB),
             0.45
           );

           vec2 uvRockA = vTerrainWorldPos.xz * 0.08 + vTerrainWorldPos.y * 0.06;
           vec2 uvRockB = vTerrainWorldPos.xz * 0.025 - vTerrainWorldPos.y * 0.02;
           vec4 rCol = mix(
             texture2D(uRockDiff, uvRockA),
             texture2D(uRockDiff, uvRockB),
             0.45
           );

           // Smooth slope + altitude rock blend
           float slope = 1.0 - clamp(vTerrainWorldNormal.y, 0.0, 1.0);
           float rockMix = smoothstep(0.16, 0.38, slope) * 0.85 + smoothstep(5.5, 16.0, vTerrainWorldPos.y) * 0.75;
           rockMix = clamp(rockMix, 0.0, 1.0);

           // Subtle mossy riverbank darkening
           float bankWet = smoothstep(0.6, -0.3, vTerrainWorldPos.y);
           gCol.rgb *= mix(1.0, 0.58, bankWet);

           vec4 blendedDiffuse = mix(gCol, rCol, rockMix);
           diffuseColor *= blendedDiffuse;
          `
        );
    };

    return mat;
  }, [grassDiff, grassNor, grassRough, rockDiff, rockNor]);

  return <mesh geometry={geometry} material={customMaterial} receiveShadow />;
}

/**
 * Soft radial atmospheric valley mist sprites (no hard rectangular edges).
 */
function ValleyMist({ timeOfDayRef }) {
  const mistRef = useRef();
  const glowSprite = useMemo(() => getSoftGlowSprite(), []);
  const layers = useMemo(
    () => [
      { pos: [-38, 7.5, -35], scale: 38 },
      { pos: [40, 8.0, -45], scale: 42 },
      { pos: [0, 11.0, -110], scale: 68 },
    ],
    []
  );

  useFrame((state) => {
    if (!mistRef.current) return;
    const t = state.clock.elapsedTime;
    const night = THREE.MathUtils.smoothstep(timeOfDayRef.current, 0.5, 1.0);
    mistRef.current.children.forEach((m, idx) => {
      m.position.x = layers[idx].pos[0] + Math.sin(t * 0.12 + idx) * 3.0;
      m.material.opacity = THREE.MathUtils.lerp(0.22, 0.1, night);
    });
  });

  return (
    <group ref={mistRef}>
      {layers.map((l, idx) => (
        <sprite key={idx} position={l.pos} scale={[l.scale, l.scale * 0.45, 1]}>
          <spriteMaterial
            map={glowSprite}
            color="#ffe6f0"
            transparent
            opacity={0.18}
            depthWrite={false}
          />
        </sprite>
      ))}
    </group>
  );
}

function RomanticGazebo({ position = [4, 0.2, -53] }) {
  const [woodDiff, woodNor, woodRough] = useLoader(THREE.TextureLoader, [
    '/assets/textures/wood_diff.jpg',
    '/assets/textures/wood_nor.jpg',
    '/assets/textures/wood_rough.jpg',
  ]);

  const pillars = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const angle = (i / 6) * Math.PI * 2;
      return [Math.cos(angle) * 3.4, 0, Math.sin(angle) * 3.4];
    });
  }, []);

  return (
    <group position={position}>
      <mesh position={[0, 0.2, 0]} receiveShadow>
        <cylinderGeometry args={[3.9, 4.2, 0.4, 36]} />
        <meshStandardMaterial color="#e6dce0" roughness={0.65} metalness={0.05} />
      </mesh>

      {pillars.map((p, idx) => (
        <group key={idx} position={p}>
          <mesh position={[0, 2.0, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.15, 3.6, 16]} />
            <meshStandardMaterial
              map={woodDiff}
              normalMap={woodNor}
              roughnessMap={woodRough}
              roughness={0.8}
            />
          </mesh>
          <mesh position={[0, 3.3, 0]}>
            <sphereGeometry args={[0.13, 12, 12]} />
            <meshStandardMaterial
              color="#ffe5b4"
              emissive="#ffba66"
              emissiveIntensity={2.4}
            />
          </mesh>
        </group>
      ))}

      <mesh position={[0, 4.35, 0]} castShadow>
        <coneGeometry args={[4.2, 2.0, 32]} />
        <meshStandardMaterial
          map={woodDiff}
          normalMap={woodNor}
          color="#6b4b5c"
          roughness={0.75}
        />
      </mesh>

      <pointLight position={[0, 3.4, 0]} color="#ffd28e" intensity={6} distance={18} decay={2} />
    </group>
  );
}

function GlowingLanterns() {
  const lanternPositions = useMemo(
    () => [
      [-13, 0.2, 29],
      [-19, 0.2, 27],
      [-14, 0.2, 21],
      [11, 0.2, -9],
      [19, 0.2, -11],
      [12, 0.2, -17],
      [18, 0.2, -17],
      [-12, 3.2, -28],
      [-20, 3.2, -30],
      [-2.5, 0.2, -62],
      [2.5, 0.2, -62],
      [-2.5, 0.2, -68],
      [2.5, 0.2, -68],
      [-2.5, 0.2, -73],
      [2.5, 0.2, -73],
    ],
    []
  );

  return (
    <group>
      {lanternPositions.map((pos, idx) => (
        <group key={idx} position={pos}>
          <mesh position={[0, 0.9, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.07, 1.8, 8]} />
            <meshStandardMaterial color="#4a3022" roughness={0.85} />
          </mesh>
          <mesh position={[0, 1.85, 0]}>
            <cylinderGeometry args={[0.18, 0.14, 0.36, 12]} />
            <meshStandardMaterial
              color="#ffe4b8"
              emissive="#ff9f59"
              emissiveIntensity={2.3}
            />
          </mesh>
          {idx % 2 === 0 && (
            <pointLight
              position={[0, 1.9, 0]}
              color="#ffb469"
              intensity={2.4}
              distance={9}
              decay={2}
            />
          )}
        </group>
      ))}
    </group>
  );
}

export function WorldEnvironment({ timeOfDayRef, isMobile }) {
  const skyMatRef = useRef();
  const dirLightRef = useRef();
  const hemiLightRef = useRef();
  const fogRef = useRef();

  const skyUniforms = useMemo(
    () => ({
      uTimeOfDay: { value: 0.08 },
      uTime: { value: 0 },
    }),
    []
  );

  const dayColor = useMemo(() => new THREE.Color('#ffd9c0'), []);
  const sunsetColor = useMemo(() => new THREE.Color('#ff9d8a'), []);
  const nightColor = useMemo(() => new THREE.Color('#9ab4ff'), []);

  const fogMorning = useMemo(() => new THREE.Color('#f5c9d3'), []);
  const fogSunset = useMemo(() => new THREE.Color('#8c5377'), []);
  const fogNight = useMemo(() => new THREE.Color('#0e0b20'), []);

  useFrame((_, delta) => {
    const t = timeOfDayRef.current;
    if (skyMatRef.current) {
      skyMatRef.current.uniforms.uTimeOfDay.value = t;
      skyMatRef.current.uniforms.uTime.value += delta;
    }

    if (dirLightRef.current) {
      if (t < 0.5) {
        dirLightRef.current.color.copy(dayColor).lerp(sunsetColor, t * 2);
        dirLightRef.current.intensity = THREE.MathUtils.lerp(1.75, 1.25, t * 2);
      } else {
        dirLightRef.current.color.copy(sunsetColor).lerp(nightColor, (t - 0.5) * 2);
        dirLightRef.current.intensity = THREE.MathUtils.lerp(1.25, 0.72, (t - 0.5) * 2);
      }
    }

    if (hemiLightRef.current) {
      hemiLightRef.current.intensity = THREE.MathUtils.lerp(0.85, 0.38, t);
    }

    if (fogRef.current) {
      if (t < 0.5) {
        fogRef.current.color.copy(fogMorning).lerp(fogSunset, t * 2);
      } else {
        fogRef.current.color.copy(fogSunset).lerp(fogNight, (t - 0.5) * 2);
      }
      fogRef.current.density = THREE.MathUtils.lerp(0.0062, 0.0092, t);
    }
  });

  return (
    <group>
      <fogExp2 ref={fogRef} attach="fog" args={['#f5c9d3', 0.0068]} />

      <Environment files="/assets/textures/sunset_1k.hdr" environmentIntensity={0.68} />

      <mesh scale={[240, 240, 240]}>
        <sphereGeometry args={[1, 32, 24]} />
        <shaderMaterial
          ref={skyMatRef}
          vertexShader={skyVertexShader}
          fragmentShader={skyFragmentShader}
          uniforms={skyUniforms}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      <ambientLight intensity={0.28} color="#ffdbe8" />
      <hemisphereLight ref={hemiLightRef} args={['#ffd9ec', '#1a3829', 0.8]} />
      <directionalLight
        ref={dirLightRef}
        position={[35, 42, -55]}
        intensity={1.6}
        castShadow={!isMobile}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={5}
        shadow-camera-far={180}
        shadow-camera-left={-65}
        shadow-camera-right={65}
        shadow-camera-top={65}
        shadow-camera-bottom={-65}
      />

      <SeamlessPBRTerrain />
      <ValleyMist timeOfDayRef={timeOfDayRef} />
      <RomanticGazebo position={[4, 0.2, -53]} />
      <GlowingLanterns />
    </group>
  );
}
