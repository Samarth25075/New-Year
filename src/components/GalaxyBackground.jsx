import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { detectWebGL, getPerfTier, usePrefersReducedMotion } from '../utils/webgl';

/**
 * Shared soft radial glow sprite texture for realistic luminous stars/dust.
 */
function createGlowTexture(inner = 'rgba(255,255,255,1)', mid = 'rgba(255,255,255,0.35)') {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner);
  g.addColorStop(0.28, mid);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createNebulaTexture(c1, c2, c3) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);

  const blobs = [
    { x: 0.5, y: 0.5, r: 0.48, color: c1 },
    { x: 0.34, y: 0.42, r: 0.34, color: c2 },
    { x: 0.67, y: 0.58, r: 0.36, color: c3 },
  ];

  blobs.forEach((b) => {
    const g = ctx.createRadialGradient(
      b.x * size,
      b.y * size,
      0,
      b.x * size,
      b.y * size,
      b.r * size
    );
    g.addColorStop(0, b.color);
    g.addColorStop(0.55, b.color.replace(/[\d.]+\)$/, '0.08)'));
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function StarField({ count, pointerRef, phaseRef, remainingMsRef, reducedMotion }) {
  const pointsRef = useRef(null);
  const basePosRef = useRef(null);

  const { geometry, material, glowTex } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const basePositions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const palette = [
      new THREE.Color('#F8FAFC'),
      new THREE.Color('#DDE8FF'),
      new THREE.Color('#8B5CF6'),
      new THREE.Color('#00D9FF'),
      new THREE.Color('#FFD700'),
    ];

    for (let i = 0; i < count; i++) {
      // Spiral + deep spherical distribution
      const r = 10 + Math.pow(Math.random(), 0.65) * 85;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.cos(phi) * 0.68;
      const z = r * Math.sin(phi) * Math.sin(theta) - 18;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      basePositions[i * 3] = x;
      basePositions[i * 3 + 1] = y;
      basePositions[i * 3 + 2] = z;

      const roll = Math.random();
      const c =
        roll < 0.56
          ? palette[0]
          : roll < 0.72
          ? palette[1]
          : roll < 0.84
          ? palette[2]
          : roll < 0.93
          ? palette[3]
          : palette[4];

      const brightness = 0.65 + Math.random() * 0.35;
      colors[i * 3] = c.r * brightness;
      colors[i * 3 + 1] = c.g * brightness;
      colors[i * 3 + 2] = c.b * brightness;
    }

    basePosRef.current = basePositions;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const tex = createGlowTexture('rgba(255,255,255,1)', 'rgba(215,205,255,0.42)');
    const mat = new THREE.PointsMaterial({
      size: 0.68,
      map: tex,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });

    return { geometry: geo, material: mat, glowTex: tex };
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
      glowTex.dispose();
    };
  }, [geometry, material, glowTex]);

  useFrame((state, delta) => {
    const pts = pointsRef.current;
    if (!pts) return;
    const dt = Math.min(delta, 0.05);
    const phase = phaseRef.current;
    const remMs = remainingMsRef.current;

    const speedMult =
      reducedMotion ? 0.15 : phase === 'final' ? 2.4 + (10_000 - Math.min(10_000, remMs)) / 2400 : phase === 'celebrating' ? 1.35 : 1;

    pts.rotation.y += dt * 0.018 * speedMult;
    pts.rotation.x += dt * 0.004 * speedMult;

    // Gentle pointer parallax
    const px = pointerRef.current.x;
    const py = pointerRef.current.y;
    pts.position.x += (px * 1.4 - pts.position.x) * 0.03;
    pts.position.y += (py * 0.9 - pts.position.y) * 0.03;

    // Gravitational collapse at final <= 1.2s
    const collapsing = !reducedMotion && phase === 'final' && remMs <= 1250 && remMs > 0;
    const posAttr = pts.geometry.attributes.position;
    const arr = posAttr.array;
    const base = basePosRef.current;

    if (collapsing) {
      const pull = Math.min(1, (1250 - remMs) / 1150);
      const easePull = 1 - pull * pull * 0.86;
      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        arr[i3] = base[i3] * easePull;
        arr[i3 + 1] = base[i3 + 1] * easePull;
        arr[i3 + 2] = base[i3 + 2] * (0.35 + easePull * 0.65);
      }
      posAttr.needsUpdate = true;
      material.opacity = 0.9 + pull * 0.1;
      material.size = 0.68 + pull * 0.52;
    } else {
      // Smoothly restore positions after collapse/replay
      let dirty = false;
      const sampleDiff = Math.abs(arr[0] - base[0]);
      if (sampleDiff > 0.01) {
        for (let i = 0; i < count; i++) {
          const i3 = i * 3;
          arr[i3] += (base[i3] - arr[i3]) * 0.08;
          arr[i3 + 1] += (base[i3 + 1] - arr[i3 + 1]) * 0.08;
          arr[i3 + 2] += (base[i3 + 2] - arr[i3 + 2]) * 0.08;
        }
        posAttr.needsUpdate = true;
        dirty = true;
      }
      if (!dirty) {
        material.size += ((phase === 'celebrating' ? 0.78 : 0.68) - material.size) * 0.06;
        const targetOpacity = phase === 'final' ? 0.78 : phase === 'celebrating' ? 0.96 : 0.88;
        material.opacity += (targetOpacity - material.opacity) * 0.06;
      }
    }
  });

  return <points ref={pointsRef} geometry={geometry} material={material} />;
}

function GoldenDust({ count, pointerRef, phaseRef, remainingMsRef, reducedMotion }) {
  const dustRef = useRef(null);

  const { geometry, material, glowTex, speeds, baseArr } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const base = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 44;
      const y = (Math.random() - 0.5) * 26;
      const z = (Math.random() - 0.5) * 24 - 2;
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
      base[i * 3] = x;
      base[i * 3 + 1] = y;
      base[i * 3 + 2] = z;
      spd[i] = 0.35 + Math.random() * 0.9;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const tex = createGlowTexture('rgba(255,245,180,1)', 'rgba(255,215,0,0.45)');
    const mat = new THREE.PointsMaterial({
      size: 0.42,
      map: tex,
      color: '#FFD700',
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geometry: geo, material: mat, glowTex: tex, speeds: spd, baseArr: base };
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
      glowTex.dispose();
    };
  }, [geometry, material, glowTex]);

  useFrame((state, delta) => {
    if (!dustRef.current) return;
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    const phase = phaseRef.current;
    const remMs = remainingMsRef.current;
    const collapsing = !reducedMotion && phase === 'final' && remMs <= 1250 && remMs > 0;

    const attr = geometry.attributes.position;
    const arr = attr.array;
    const px = pointerRef.current.x * 16;
    const py = pointerRef.current.y * 10;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      if (collapsing) {
        arr[i3] *= 0.88;
        arr[i3 + 1] *= 0.88;
        arr[i3 + 2] += (2 - arr[i3 + 2]) * 0.12;
      } else {
        const s = speeds[i];
        arr[i3 + 1] += dt * (phase === 'celebrating' ? 0.55 : 0.24) * s * (reducedMotion ? 0.2 : 1);
        if (arr[i3 + 1] > 14) arr[i3 + 1] = -14;
        const targetX = baseArr[i3] + Math.sin(t * 0.35 + i) * 0.9 + (px - baseArr[i3]) * 0.04;
        arr[i3] += (targetX - arr[i3]) * 0.03;
        if (Math.abs(arr[i3 + 2] - baseArr[i3 + 2]) > 0.1) {
          arr[i3 + 2] += (baseArr[i3 + 2] - arr[i3 + 2]) * 0.05;
        }
        // Subtle pointer hover lift
        const dx = arr[i3] - px;
        const dy = arr[i3 + 1] - py;
        const distSq = dx * dx + dy * dy;
        if (distSq < 25 && !reducedMotion) {
          arr[i3] += dx * 0.012;
          arr[i3 + 1] += dy * 0.012;
        }
      }
    }
    attr.needsUpdate = true;

    const targetOpacity = phase === 'celebrating' ? 0.85 : phase === 'final' ? 0.95 : 0.58;
    material.opacity += (targetOpacity - material.opacity) * 0.05;
  });

  return <points ref={dustRef} geometry={geometry} material={material} />;
}

function NebulaClouds({ pointerRef, phaseRef, reducedMotion }) {
  const groupRef = useRef(null);

  const clouds = useMemo(() => {
    const purpleTex = createNebulaTexture(
      'rgba(139,92,246,0.34)',
      'rgba(88,28,135,0.28)',
      'rgba(16,8,37,0.22)'
    );
    const blueTex = createNebulaTexture(
      'rgba(0,217,255,0.22)',
      'rgba(59,130,246,0.18)',
      'rgba(139,92,246,0.16)'
    );
    const goldTex = createNebulaTexture(
      'rgba(255,215,0,0.18)',
      'rgba(139,92,246,0.14)',
      'rgba(0,0,0,0)'
    );
    return [
      { tex: purpleTex, pos: [-14, 6, -34], scale: [44, 28, 1], rot: 0.2 },
      { tex: blueTex, pos: [16, -2, -38], scale: [42, 26, 1], rot: -0.25 },
      { tex: purpleTex, pos: [4, 12, -46], scale: [50, 30, 1], rot: 0.5 },
      { tex: goldTex, pos: [0, -10, -32], scale: [38, 16, 1], rot: 0 },
    ];
  }, []);

  useEffect(() => {
    return () => {
      clouds.forEach((c) => c.tex.dispose());
    };
  }, [clouds]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    const phase = phaseRef.current;

    if (!reducedMotion) {
      groupRef.current.rotation.z = Math.sin(t * 0.04) * 0.03;
      groupRef.current.position.x += (pointerRef.current.x * 2.1 - groupRef.current.position.x) * 0.02;
      groupRef.current.position.y += (pointerRef.current.y * 1.3 - groupRef.current.position.y) * 0.02;
    }

    groupRef.current.children.forEach((child, idx) => {
      if (!child.material) return;
      const baseOp = idx === 3 ? (phase === 'celebrating' ? 0.62 : 0.24) : phase === 'final' ? 0.22 : phase === 'celebrating' ? 0.44 : 0.34;
      child.material.opacity += (baseOp - child.material.opacity) * Math.min(1, dt * 2.5);
    });
  });

  return (
    <group ref={groupRef}>
      {clouds.map((c, i) => (
        <mesh key={i} position={c.pos} rotation={[0, 0, c.rot]} scale={c.scale}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            map={c.tex}
            transparent
            opacity={0.32}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}
    </group>
  );
}

function ShootingStars({ reducedMotion }) {
  const count = 3;
  const meshesRef = useRef([]);
  const dataRef = useRef(
    Array.from({ length: count }, (_, i) => ({
      active: false,
      timer: 1.5 + i * 3.8 + Math.random() * 2.5,
      x: 0,
      y: 0,
      z: -24,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 0.9,
    }))
  );

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);

    dataRef.current.forEach((s, i) => {
      const mesh = meshesRef.current[i];
      if (!mesh) return;

      if (!s.active) {
        s.timer -= dt;
        mesh.visible = false;
        if (s.timer <= 0) {
          s.active = true;
          s.life = 0;
          s.maxLife = 0.75 + Math.random() * 0.45;
          const fromLeft = Math.random() > 0.35;
          s.x = fromLeft ? -26 + Math.random() * 14 : 12 + Math.random() * 16;
          s.y = 8 + Math.random() * 10;
          s.z = -18 - Math.random() * 14;
          s.vx = fromLeft ? 28 + Math.random() * 12 : -(28 + Math.random() * 12);
          s.vy = -(10 + Math.random() * 8);
          mesh.rotation.z = Math.atan2(s.vy, s.vx);
        }
        return;
      }

      s.life += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      const p = s.life / s.maxLife;
      mesh.visible = true;
      mesh.position.set(s.x, s.y, s.z);
      mesh.material.opacity = Math.sin(p * Math.PI) * 0.85;
      mesh.scale.set(1 + p * 0.5, 1, 1);

      if (s.life >= s.maxLife) {
        s.active = false;
        s.timer = 4.5 + Math.random() * 6;
      }
    });
  });

  return (
    <group>
      {Array.from({ length: count }).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            meshesRef.current[i] = el;
          }}
          visible={false}
        >
          <planeGeometry args={[4.4, 0.08]} />
          <meshBasicMaterial
            color={i === 1 ? '#FFD700' : '#00D9FF'}
            transparent
            opacity={0}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}
    </group>
  );
}

function DistantHorizon({ phaseRef }) {
  const glowRef = useRef(null);

  const horizonTex = useMemo(() => {
    const w = 512;
    const h = 256;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    const g = ctx.createRadialGradient(w / 2, h * 0.92, 12, w / 2, h * 0.92, w * 0.56);
    g.addColorStop(0, 'rgba(0, 217, 255, 0.34)');
    g.addColorStop(0.28, 'rgba(139, 92, 246, 0.24)');
    g.addColorStop(0.55, 'rgba(255, 215, 0, 0.08)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    return new THREE.CanvasTexture(canvas);
  }, []);

  useEffect(() => {
    return () => horizonTex.dispose();
  }, [horizonTex]);

  useFrame((_, delta) => {
    if (!glowRef.current) return;
    const dt = Math.min(delta, 0.05);
    const phase = phaseRef.current;
    const target = phase === 'celebrating' ? 0.9 : phase === 'final' ? 0.32 : 0.62;
    glowRef.current.material.opacity += (target - glowRef.current.material.opacity) * Math.min(1, dt * 2);
  });

  return (
    <group position={[0, -14.5, -24]}>
      <mesh ref={glowRef} position={[0, 5.5, -1]} scale={[68, 20, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          map={horizonTex}
          transparent
          opacity={0.6}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      {/* Curved dark planetary silhouette rim */}
      <mesh position={[0, -24, 0]}>
        <sphereGeometry args={[28, 64, 32]} />
        <meshBasicMaterial color="#030306" />
      </mesh>
      <mesh position={[0, -24, -0.25]}>
        <sphereGeometry args={[28.18, 64, 32]} />
        <meshBasicMaterial
          color="#3b82f6"
          transparent
          opacity={0.14}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function CameraRig({ pointerRef, phaseRef, remainingMsRef, reducedMotion }) {
  const { camera } = useThree();

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const phase = phaseRef.current;
    const remMs = remainingMsRef.current;

    let targetZ = 14;
    if (phase === 'final' && !reducedMotion) {
      const progress = Math.min(1, Math.max(0, (10_000 - remMs) / 10_000));
      targetZ = 14 - progress * 7.2;
    } else if (phase === 'celebrating') {
      targetZ = 15.2;
    }

    const tx = reducedMotion ? 0 : pointerRef.current.x * 0.65;
    const ty = reducedMotion ? 0 : pointerRef.current.y * 0.42;

    camera.position.x += (tx - camera.position.x) * Math.min(1, dt * 2.4);
    camera.position.y += (ty - camera.position.y) * Math.min(1, dt * 2.4);
    camera.position.z += (targetZ - camera.position.z) * Math.min(1, dt * 1.8);
    camera.lookAt(0, 0, -10);
  });

  return null;
}

/**
 * Lightweight Canvas 2D deep-space fallback for non-WebGL devices.
 */
function FallbackGalaxyCanvas({ phaseRef, reducedMotion }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = window.innerWidth;
    let h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const stars = Array.from({ length: 160 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.6 + Math.random() * 1.8,
      a: 0.25 + Math.random() * 0.75,
      s: 0.08 + Math.random() * 0.25,
      c: Math.random() < 0.14 ? '#FFD700' : Math.random() < 0.3 ? '#8B5CF6' : '#F8FAFC',
    }));

    window.addEventListener('resize', resize, { passive: true });
    let raf = 0;

    const draw = (t) => {
      ctx.fillStyle = '#030305';
      ctx.fillRect(0, 0, w, h);

      const g1 = ctx.createRadialGradient(w * 0.25, h * 0.25, 0, w * 0.25, h * 0.25, w * 0.5);
      g1.addColorStop(0, 'rgba(139,92,246,0.16)');
      g1.addColorStop(1, 'rgba(3,3,5,0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, w, h);

      const g2 = ctx.createRadialGradient(w * 0.78, h * 0.72, 0, w * 0.78, h * 0.72, w * 0.45);
      g2.addColorStop(0, 'rgba(0,217,255,0.12)');
      g2.addColorStop(1, 'rgba(3,3,5,0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, w, h);

      const speed = phaseRef.current === 'final' ? 2.6 : 1;
      for (const s of stars) {
        if (!reducedMotion) {
          s.y -= s.s * speed;
          if (s.y < -4) {
            s.y = h + 4;
            s.x = Math.random() * w;
          }
        }
        const twinkle = reducedMotion ? 1 : 0.72 + Math.sin(t * 0.002 + s.x) * 0.28;
        ctx.globalAlpha = s.a * twinkle;
        ctx.fillStyle = s.c;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [phaseRef, reducedMotion]);

  return <canvas ref={canvasRef} className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true" />;
}

export default function GalaxyBackground({ phase, remainingMsRef }) {
  const [webglOk, setWebglOk] = useState(true);
  const pointerRef = useRef({ x: 0, y: 0 });
  const phaseRef = useRef(phase);
  const reducedMotion = usePrefersReducedMotion();
  const perfTier = useMemo(() => getPerfTier(), []);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    setWebglOk(detectWebGL());
  }, []);

  useEffect(() => {
    const onPointer = (e) => {
      const cx = e.clientX ?? e.touches?.[0]?.clientX ?? window.innerWidth / 2;
      const cy = e.clientY ?? e.touches?.[0]?.clientY ?? window.innerHeight / 2;
      pointerRef.current.x = (cx / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -((cy / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('touchmove', onPointer, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('touchmove', onPointer);
    };
  }, []);

  const starCount = perfTier === 'low' ? 1100 : perfTier === 'medium' ? 2000 : 3200;
  const dustCount = perfTier === 'low' ? 90 : perfTier === 'medium' ? 150 : 240;

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#030305]" aria-hidden="true">
      {webglOk ? (
        <Canvas
          dpr={perfTier === 'low' ? [1, 1.25] : [1, 1.8]}
          camera={{ position: [0, 0, 14], fov: 56, near: 0.1, far: 200 }}
          gl={{
            antialias: perfTier !== 'low',
            powerPreference: 'high-performance',
            alpha: false,
          }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              setWebglOk(false);
            });
          }}
        >
          <color attach="background" args={['#030305']} />
          <fog attach="fog" args={['#070414', 24, 115]} />
          <NebulaClouds pointerRef={pointerRef} phaseRef={phaseRef} reducedMotion={reducedMotion} />
          <StarField
            count={starCount}
            pointerRef={pointerRef}
            phaseRef={phaseRef}
            remainingMsRef={remainingMsRef}
            reducedMotion={reducedMotion}
          />
          <GoldenDust
            count={dustCount}
            pointerRef={pointerRef}
            phaseRef={phaseRef}
            remainingMsRef={remainingMsRef}
            reducedMotion={reducedMotion}
          />
          <ShootingStars reducedMotion={reducedMotion} />
          <DistantHorizon phaseRef={phaseRef} />
          <CameraRig
            pointerRef={pointerRef}
            phaseRef={phaseRef}
            remainingMsRef={remainingMsRef}
            reducedMotion={reducedMotion}
          />
        </Canvas>
      ) : (
        <FallbackGalaxyCanvas phaseRef={phaseRef} reducedMotion={reducedMotion} />
      )}

      {/* Atmospheric vignette that deepens dramatically in final 10s */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, transparent 25%, rgba(3,3,5,0.62) 78%, rgba(3,3,5,0.92) 100%)',
          opacity: phase === 'final' ? 1 : 0.72,
        }}
      />
      <div
        className="absolute inset-0 bg-[#030305] transition-opacity duration-700"
        style={{ opacity: phase === 'final' ? 0.32 : 0 }}
      />
    </div>
  );
}
