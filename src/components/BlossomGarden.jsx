import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useLoader } from '@react-three/fiber';
import { CHECKPOINTS, PROPOSAL_CONFIG } from '../config/storyConfig';
import { getSoftGlowSprite } from '../utils/proceduralTextures';
import { getTerrainHeight } from './WorldEnvironment';

function distToSegment2D(px, pz, ax, az, bx, bz) {
  const vx = bx - ax;
  const vz = bz - az;
  const wx = px - ax;
  const wz = pz - az;
  const lenSq = vx * vx + vz * vz;
  const t = lenSq > 0 ? Math.max(0, Math.min(1, (wx * vx + wz * vz) / lenSq)) : 0;
  const projX = ax + t * vx;
  const projZ = az + t * vz;
  return Math.hypot(px - projX, pz - projZ);
}

function isClearForTree(x, z) {
  for (const cp of CHECKPOINTS) {
    const dCorridor = distToSegment2D(
      x,
      z,
      cp.cameraPos[0],
      cp.cameraPos[2],
      cp.framePos[0],
      cp.framePos[2]
    );
    if (dCorridor < 5.6) return false;
    if (Math.hypot(x - cp.framePos[0], z - cp.framePos[2]) < 5.8) return false;
  }

  const dProp = distToSegment2D(
    x,
    z,
    PROPOSAL_CONFIG.cameraPos[0],
    PROPOSAL_CONFIG.cameraPos[2],
    PROPOSAL_CONFIG.gardenCenter[0],
    PROPOSAL_CONFIG.gardenCenter[2]
  );
  if (dProp < 8.5) return false;
  if (Math.hypot(x - 0, z + 80) < 11.5) return false;
  if (Math.hypot(x - 4, z + 53) < 7.5) return false;
  if (Math.hypot(x - 0.4, z - 4) < 6.8) return false;

  return true;
}

function mergeGeometriesSimple(geos) {
  let totalVerts = 0;
  let totalIndices = 0;
  for (const g of geos) {
    totalVerts += g.attributes.position.count;
    totalIndices += g.index ? g.index.count : g.attributes.position.count;
  }

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const indices = new Uint32Array(totalIndices);

  let vOffset = 0;
  let iOffset = 0;

  for (const g of geos) {
    const pos = g.attributes.position;
    const norm = g.attributes.normal;
    const uv = g.attributes.uv;

    positions.set(pos.array, vOffset * 3);
    normals.set(norm.array, vOffset * 3);
    if (uv) uvs.set(uv.array, vOffset * 2);

    if (g.index) {
      const idxArr = g.index.array;
      for (let i = 0; i < idxArr.length; i++) {
        indices[iOffset + i] = idxArr[i] + vOffset;
      }
      iOffset += idxArr.length;
    } else {
      for (let i = 0; i < pos.count; i++) {
        indices[iOffset + i] = vOffset + i;
      }
      iOffset += pos.count;
    }
    vOffset += pos.count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  merged.setIndex(new THREE.BufferAttribute(indices, 1));
  return merged;
}

/**
 * Creates a natural curved organic sakura tree trunk + forked limbs using TubeGeometry.
 * Returns both the merged bark geometry and the exact 3D branch tip coordinates
 * where blossom clusters naturally grow.
 */
function createCurvedSakuraTree() {
  const parts = [];
  const blossomTips = [];

  const addCurvedBranch = (points, rStart, rEnd, tubularSegs = 10, radialSegs = 7) => {
    const curve = new THREE.CatmullRomCurve3(points);
    const tube = new THREE.TubeGeometry(curve, tubularSegs, 1, radialSegs, false);
    const pos = tube.attributes.position;
    const centers = curve.getSpacedPoints(tubularSegs);

    for (let i = 0; i <= tubularSegs; i++) {
      const t = i / tubularSegs;
      const r = THREE.MathUtils.lerp(rStart, rEnd, t);
      const c = centers[i];
      for (let j = 0; j <= radialSegs; j++) {
        const idx = i * (radialSegs + 1) + j;
        const vx = pos.getX(idx) - c.x;
        const vy = pos.getY(idx) - c.y;
        const vz = pos.getZ(idx) - c.z;
        pos.setXYZ(idx, c.x + vx * r, c.y + vy * r, c.z + vz * r);
      }
    }
    tube.computeVertexNormals();
    parts.push(tube);
  };

  // Main curved trunk
  addCurvedBranch(
    [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.14, 1.1, 0.06),
      new THREE.Vector3(-0.08, 2.2, -0.05),
      new THREE.Vector3(0.05, 3.0, 0.04),
    ],
    0.34,
    0.16,
    12,
    8
  );

  // 5 organic sweeping boughs
  const angles = [0.15, 1.4, 2.65, 3.9, 5.15];
  angles.forEach((a, idx) => {
    const startY = 2.1 + (idx % 2) * 0.45;
    const reach = 1.7 + (idx % 3) * 0.3;
    const mid = new THREE.Vector3(
      Math.cos(a) * reach * 0.55,
      startY + 0.85,
      Math.sin(a) * reach * 0.55
    );
    const tip = new THREE.Vector3(
      Math.cos(a) * reach,
      startY + 1.45 + (idx % 2) * 0.35,
      Math.sin(a) * reach
    );
    addCurvedBranch([new THREE.Vector3(0, startY, 0), mid, tip], 0.13, 0.045, 8, 6);
    blossomTips.push(tip);

    // Secondary twigs
    for (const sub of [-0.5, 0.5]) {
      const subTip = new THREE.Vector3(
        tip.x + Math.cos(a + sub) * 0.95,
        tip.y + 0.65,
        tip.z + Math.sin(a + sub) * 0.95
      );
      addCurvedBranch([tip, subTip], 0.045, 0.018, 5, 5);
      blossomTips.push(subTip);
    }
  });

  // Top crown tip
  blossomTips.push(new THREE.Vector3(0, 4.4, 0));

  return { geometry: mergeGeometriesSimple(parts), blossomTips };
}

/**
 * Anatomical butterfly wing texture with delicate veins & natural margins.
 */
function createButterflyWingTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(6, 118);
  ctx.bezierCurveTo(60, 24, 226, 14, 244, 68);
  ctx.bezierCurveTo(250, 108, 186, 134, 118, 136);
  ctx.bezierCurveTo(182, 148, 198, 214, 135, 234);
  ctx.bezierCurveTo(74, 246, 22, 198, 6, 148);
  ctx.closePath();

  const grad = ctx.createRadialGradient(18, 128, 10, 140, 120, 195);
  grad.addColorStop(0, '#fff9fc');
  grad.addColorStop(0.38, '#ffc5e0');
  grad.addColorStop(0.75, '#ef8fb9');
  grad.addColorStop(0.92, '#3d1f2d');
  grad.addColorStop(1, '#1e0e16');
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = 'rgba(34, 14, 22, 0.78)';
  ctx.lineWidth = 2.4;
  const veins = [
    [10, 118, 195, 58],
    [10, 122, 222, 92],
    [10, 126, 175, 122],
    [10, 138, 158, 182],
    [10, 144, 118, 218],
  ];
  for (const [x1, y1, x2, y2] of veins) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) * 0.5, (y1 + y2) * 0.48, x2, y2);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(255, 250, 252, 0.88)';
  for (const [sx, sy] of [
    [224, 72],
    [216, 94],
    [194, 114],
    [154, 198],
    [128, 220],
  ]) {
    ctx.beginPath();
    ctx.arc(sx, sy, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function BlossomGarden({ timeOfDayRef, isMobile, reducedMotion }) {
  const trunkMeshRef = useRef();
  const blossomClustersRef = useRef();
  const flowerStemsRef = useRef();
  const flowerHeadsRef = useRef();
  const petalPointsRef = useRef();
  const fireflyPointsRef = useRef();
  const butterfliesRef = useRef();

  const [barkDiff, barkNor, barkRough] = useLoader(THREE.TextureLoader, [
    '/assets/textures/bark_diff.jpg',
    '/assets/textures/bark_nor.jpg',
    '/assets/textures/bark_rough.jpg',
  ]);

  const { geometry: treeGeo, blossomTips } = useMemo(() => createCurvedSakuraTree(), []);
  const butterflyWingTex = useMemo(() => createButterflyWingTexture(), []);
  const glowSprite = useMemo(() => getSoftGlowSprite(), []);

  // Wing geometries translated so their inner edge is at x=0 (anatomical hinge)
  const { rightWingGeo, leftWingGeo } = useMemo(() => {
    const r = new THREE.PlaneGeometry(0.46, 0.46);
    r.rotateX(-Math.PI / 2);
    r.translate(0.23, 0, 0);

    const l = new THREE.PlaneGeometry(0.46, 0.46);
    l.rotateX(-Math.PI / 2);
    l.scale(-1, 1, 1);
    l.translate(-0.23, 0, 0);
    return { rightWingGeo: r, leftWingGeo: l };
  }, []);

  useMemo(() => {
    barkDiff.colorSpace = THREE.SRGBColorSpace;
  }, [barkDiff]);

  const treeCount = isMobile ? 36 : 58;
  const puffsPerTip = 3;
  const flowerCount = isMobile ? 300 : 580;
  const petalCount = isMobile ? 220 : 480;
  const fireflyCount = isMobile ? 90 : 190;
  const butterflyCount = isMobile ? 10 : 18;

  const seeded = (i) => {
    const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  };

  const treeTransforms = useMemo(() => {
    const list = [];
    let attempt = 0;
    while (list.length < treeCount && attempt < treeCount * 16) {
      attempt++;
      const side = attempt % 2 === 0 ? -1 : 1;
      const z = 45 - seeded(attempt * 3.1) * 145;
      const riverCenterX = Math.sin(z * 0.045) * 4.0 - 1.5;
      const x = riverCenterX + side * (7.2 + seeded(attempt * 5.7) * 17);
      if (!isClearForTree(x, z)) continue;
      const groundY = Math.max(0.05, getTerrainHeight(x, z) - 0.12);
      const scale = 0.95 + seeded(attempt * 7.3) * 0.55;
      list.push({ x, y: groundY, z, scale, rot: seeded(attempt * 11) * Math.PI * 2 });
    }
    return list;
  }, [treeCount]);

  const totalBlossomPuffs = treeTransforms.length * blossomTips.length * puffsPerTip;

  const flowerTransforms = useMemo(() => {
    const list = [];
    const palette = [
      new THREE.Color('#f472b6'),
      new THREE.Color('#e11d48'),
      new THREE.Color('#c084fc'),
      new THREE.Color('#fb923c'),
      new THREE.Color('#fbcfe8'),
    ];

    for (let i = 0; i < flowerCount; i++) {
      let x, y, z;
      if (i < Math.floor(flowerCount * 0.34)) {
        const t = (i / (flowerCount * 0.34)) * Math.PI * 2;
        const rScale = 0.52 + (i % 5) * 0.085;
        const hx = 16 * Math.pow(Math.sin(t), 3) * rScale * 0.72;
        const hz =
          -(
            13 * Math.cos(t) -
            5 * Math.cos(2 * t) -
            2 * Math.cos(3 * t) -
            Math.cos(4 * t)
          ) *
          rScale *
          0.72;
        x = hx;
        y = 0.25;
        z = -80 + hz;
      } else {
        const side = i % 2 === 0 ? -1 : 1;
        z = 42 - seeded(i * 5) * 135;
        const riverCenterX = Math.sin(z * 0.045) * 4.0 - 1.5;
        x = riverCenterX + side * (6.2 + seeded(i * 9) * 19);
        y = Math.max(0.12, getTerrainHeight(x, z));
      }
      list.push({
        x,
        y,
        z,
        scale: 0.65 + seeded(i * 13) * 0.55,
        color: palette[i % palette.length],
      });
    }
    return list;
  }, [flowerCount]);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const blossomPalette = [
      new THREE.Color('#ffd6e7'),
      new THREE.Color('#ffb8d5'),
      new THREE.Color('#ffeef5'),
      new THREE.Color('#ffa8cb'),
    ];

    if (trunkMeshRef.current && blossomClustersRef.current) {
      let puffIdx = 0;
      treeTransforms.forEach((t, i) => {
        dummy.position.set(t.x, t.y, t.z);
        dummy.rotation.set(0, t.rot, 0);
        dummy.scale.set(t.scale, t.scale, t.scale);
        dummy.updateMatrix();
        trunkMeshRef.current.setMatrixAt(i, dummy.matrix);

        const cosR = Math.cos(t.rot);
        const sinR = Math.sin(t.rot);

        blossomTips.forEach((tip, tipIdx) => {
          for (let p = 0; p < puffsPerTip; p++) {
            const ox = tip.x + (seeded(i * 71 + tipIdx * 13 + p) - 0.5) * 0.85;
            const oy = tip.y + (seeded(i * 53 + tipIdx * 7 + p) - 0.35) * 0.55;
            const oz = tip.z + (seeded(i * 37 + tipIdx * 19 + p) - 0.5) * 0.85;

            const wx = t.x + (ox * cosR - oz * sinR) * t.scale;
            const wy = t.y + oy * t.scale;
            const wz = t.z + (ox * sinR + oz * cosR) * t.scale;

            dummy.position.set(wx, wy, wz);
            dummy.rotation.set(
              seeded(p * 11) * Math.PI,
              seeded(tipIdx * 5) * Math.PI,
              0
            );
            const ps = (0.55 + seeded(i + tipIdx + p) * 0.45) * t.scale;
            dummy.scale.set(ps * 1.15, ps * 0.8, ps * 1.15);
            dummy.updateMatrix();
            blossomClustersRef.current.setMatrixAt(puffIdx, dummy.matrix);
            blossomClustersRef.current.setColorAt(
              puffIdx,
              blossomPalette[(i + tipIdx + p) % blossomPalette.length]
            );
            puffIdx++;
          }
        });
      });
      trunkMeshRef.current.instanceMatrix.needsUpdate = true;
      blossomClustersRef.current.instanceMatrix.needsUpdate = true;
      if (blossomClustersRef.current.instanceColor) {
        blossomClustersRef.current.instanceColor.needsUpdate = true;
      }
    }

    if (flowerStemsRef.current && flowerHeadsRef.current) {
      flowerTransforms.forEach((f, i) => {
        dummy.position.set(f.x, f.y + 0.18 * f.scale, f.z);
        dummy.rotation.set(0, seeded(i) * Math.PI, 0);
        dummy.scale.set(f.scale, f.scale, f.scale);
        dummy.updateMatrix();
        flowerStemsRef.current.setMatrixAt(i, dummy.matrix);

        dummy.position.set(f.x, f.y + 0.36 * f.scale, f.z);
        dummy.scale.set(f.scale, f.scale * 0.75, f.scale);
        dummy.updateMatrix();
        flowerHeadsRef.current.setMatrixAt(i, dummy.matrix);
        flowerHeadsRef.current.setColorAt(i, f.color);
      });
      flowerStemsRef.current.instanceMatrix.needsUpdate = true;
      flowerHeadsRef.current.instanceMatrix.needsUpdate = true;
      if (flowerHeadsRef.current.instanceColor) {
        flowerHeadsRef.current.instanceColor.needsUpdate = true;
      }
    }
  }, [treeTransforms, blossomTips, flowerTransforms]);

  const petalPositions = useMemo(() => {
    const arr = new Float32Array(petalCount * 3);
    for (let i = 0; i < petalCount; i++) {
      arr[i * 3] = (seeded(i * 2) - 0.5) * 70;
      arr[i * 3 + 1] = 0.5 + seeded(i * 3) * 14;
      arr[i * 3 + 2] = 45 - seeded(i * 5) * 145;
    }
    return arr;
  }, [petalCount]);

  const fireflyPositions = useMemo(() => {
    const arr = new Float32Array(fireflyCount * 3);
    for (let i = 0; i < fireflyCount; i++) {
      arr[i * 3] = (seeded(i * 7 + 1) - 0.5) * 55;
      arr[i * 3 + 1] = 0.8 + seeded(i * 11 + 2) * 5.5;
      arr[i * 3 + 2] = 35 - seeded(i * 13 + 3) * 130;
    }
    return arr;
  }, [fireflyCount]);

  const butterflies = useMemo(
    () =>
      Array.from({ length: butterflyCount }, (_, i) => ({
        baseX: (seeded(i * 17) - 0.5) * 28,
        baseY: 1.8 + seeded(i * 19) * 3.0,
        baseZ: 28 - (i / butterflyCount) * 112,
        speed: 0.72 + seeded(i * 23) * 0.75,
        phase: seeded(i * 29) * Math.PI * 2,
        tint: i % 3 === 0 ? '#ffd9ec' : i % 3 === 1 ? '#ffe4b8' : '#e2d4ff',
      })),
    [butterflyCount]
  );

  useFrame((state, delta) => {
    const elapsed = state.clock.elapsedTime;
    if (reducedMotion) return;

    if (petalPointsRef.current) {
      const pos = petalPointsRef.current.geometry.attributes.position;
      for (let i = 0; i < petalCount; i++) {
        let x = pos.getX(i) + Math.sin(elapsed * 0.6 + i) * 0.012;
        let y = pos.getY(i) - delta * (0.45 + (i % 4) * 0.12);
        if (y < 0.2) {
          y = 13.5;
          x = (seeded(i * 2 + Math.floor(elapsed)) - 0.5) * 65;
        }
        pos.setXY(i, x, y);
      }
      pos.needsUpdate = true;
    }

    if (fireflyPointsRef.current) {
      const pos = fireflyPointsRef.current.geometry.attributes.position;
      for (let i = 0; i < fireflyCount; i++) {
        const y = pos.getY(i) + Math.sin(elapsed * 1.8 + i) * 0.006;
        const x = pos.getX(i) + Math.cos(elapsed * 1.2 + i) * 0.006;
        pos.setXY(i, x, y);
      }
      pos.needsUpdate = true;
      fireflyPointsRef.current.material.opacity =
        0.28 + THREE.MathUtils.smoothstep(timeOfDayRef.current, 0.35, 0.95) * 0.72;
    }

    if (butterfliesRef.current) {
      butterfliesRef.current.children.forEach((bGroup, idx) => {
        const b = butterflies[idx];
        const t = elapsed * b.speed + b.phase;
        const nx = b.baseX + Math.sin(t) * 2.4;
        const ny = b.baseY + Math.sin(t * 2.3) * 0.55;
        const nz = b.baseZ + Math.cos(t * 0.85) * 2.4;
        bGroup.position.set(nx, ny, nz);

        const dx = Math.cos(t) * 2.4;
        const dz = -Math.sin(t * 0.85) * 2.04;
        bGroup.rotation.y = Math.atan2(dx, dz);
        bGroup.rotation.x = Math.sin(t * 2.3) * 0.16;

        // Hinge-pivoted realistic wing flap with gentle glide
        const flap = Math.sin(elapsed * 12 + b.phase) * 0.78 + 0.12;
        if (bGroup.children[1]) bGroup.children[1].rotation.z = flap;
        if (bGroup.children[2]) bGroup.children[2].rotation.z = -flap;
      });
    }
  });

  return (
    <group>
      {/* Curved Branching Poly Haven Bark Trees */}
      <instancedMesh
        ref={trunkMeshRef}
        args={[treeGeo, null, treeTransforms.length]}
        frustumCulled={false}
        castShadow
      >
        <meshStandardMaterial
          map={barkDiff}
          normalMap={barkNor}
          roughnessMap={barkRough}
          roughness={0.92}
        />
      </instancedMesh>

      {/* 3D Volumetric Sakura Blossom Clusters */}
      <instancedMesh
        ref={blossomClustersRef}
        args={[null, null, totalBlossomPuffs]}
        frustumCulled={false}
        castShadow
      >
        <icosahedronGeometry args={[0.72, 2]} />
        <meshStandardMaterial roughness={0.78} metalness={0.02} />
      </instancedMesh>

      {/* Centerpiece Branching Cherry Blossom Tree at Proposal Garden [0, 0.2, -88] */}
      <group position={[0, 0.2, -88]} scale={1.75}>
        <mesh geometry={treeGeo} castShadow>
          <meshStandardMaterial
            map={barkDiff}
            normalMap={barkNor}
            roughnessMap={barkRough}
            roughness={0.9}
          />
        </mesh>
        {blossomTips.map((tip, i) => (
          <mesh key={i} position={[tip.x, tip.y, tip.z]} scale={[1.1, 0.85, 1.1]}>
            <icosahedronGeometry args={[0.78, 2]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? '#ffc8df' : '#ffe3ef'}
              emissive="#ff7eb6"
              emissiveIntensity={0.14}
              roughness={0.75}
            />
          </mesh>
        ))}
        <pointLight position={[0, 4.8, 1.5]} color="#ffb8da" intensity={5} distance={22} decay={2} />
      </group>

      {/* 3D Flower Stems & Blossoms */}
      <instancedMesh ref={flowerStemsRef} args={[null, null, flowerTransforms.length]} frustumCulled={false}>
        <cylinderGeometry args={[0.025, 0.035, 0.36, 5]} />
        <meshStandardMaterial color="#275c35" roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={flowerHeadsRef} args={[null, null, flowerTransforms.length]} frustumCulled={false}>
        <dodecahedronGeometry args={[0.16, 1]} />
        <meshStandardMaterial roughness={0.62} />
      </instancedMesh>

      {/* Soft Glowing Floating Petals */}
      <points ref={petalPointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={petalCount}
            array={petalPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.34}
          map={glowSprite}
          color="#ffc8df"
          transparent
          opacity={0.88}
          depthWrite={false}
        />
      </points>

      {/* Soft Glowing Fireflies */}
      <points ref={fireflyPointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={fireflyCount}
            array={fireflyPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.42}
          map={glowSprite}
          color="#ffe680"
          transparent
          opacity={0.75}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* Hinge-Pivoted Anatomical Textured Butterflies */}
      <group ref={butterfliesRef}>
        {butterflies.map((b, idx) => (
          <group key={idx} position={[b.baseX, b.baseY, b.baseZ]} scale={0.58}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <capsuleGeometry args={[0.022, 0.24, 4, 8]} />
              <meshStandardMaterial color="#22121a" roughness={0.55} />
            </mesh>
            <mesh geometry={rightWingGeo}>
              <meshPhysicalMaterial
                map={butterflyWingTex}
                color={b.tint}
                alphaTest={0.22}
                transparent
                side={THREE.DoubleSide}
                roughness={0.38}
                iridescence={0.65}
              />
            </mesh>
            <mesh geometry={leftWingGeo}>
              <meshPhysicalMaterial
                map={butterflyWingTex}
                color={b.tint}
                alphaTest={0.22}
                transparent
                side={THREE.DoubleSide}
                roughness={0.38}
                iridescence={0.65}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
