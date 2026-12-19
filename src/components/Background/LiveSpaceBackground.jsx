import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createMeteorTailTexture, createStarTexture } from '../../utils/spaceTextures';
import { useMotionPreference } from '../../hooks/useMotionPreference';

const MILKY_WAY_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const MILKY_WAY_FRAGMENT_SHADER = `
  varying vec2 vUv;
  uniform float uTime;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p *= 2.03;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 centered = vUv - 0.5;
    float angle = -0.58;
    mat2 rot = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
    vec2 p = rot * centered;

    float band = exp(-abs(p.y) * 5.0);

    vec2 drift = vec2(uTime * 0.002, -uTime * 0.001);
    float cloud = fbm(p * vec2(3.2, 5.5) + drift);
    float fineCloud = fbm(p * vec2(7.0, 11.0) - drift * 1.4);

    // Dark dust lanes (Great Rift)
    float dust = fbm(p * vec2(4.5, 9.0) + vec2(2.3, 1.1) + drift * 0.6);
    float dustLane = smoothstep(0.36, 0.7, dust) * exp(-abs(p.y) * 8.5);

    float intensity = band * (0.48 * cloud + 0.36 * fineCloud);
    intensity = max(0.0, intensity - dustLane * 0.44);

    vec3 deepBlue = vec3(0.07, 0.15, 0.34);
    vec3 nebulaViolet = vec3(0.22, 0.16, 0.42);
    vec3 warmCore = vec3(0.32, 0.25, 0.22);

    vec3 col = mix(deepBlue, nebulaViolet, smoothstep(0.25, 0.75, fineCloud));
    float coreGlow = exp(-length(p * vec2(1.4, 3.8)) * 2.5);
    col = mix(col, warmCore, coreGlow * 0.32);

    float alpha = clamp(intensity * 0.44, 0.0, 0.38);
    gl_FragColor = vec4(col, alpha);
  }
`;

function MilkyWayBand({ prefersReducedMotion }) {
  const matRef = useRef();
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  useFrame((state) => {
    if (matRef.current && !prefersReducedMotion) {
      matRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
    }
  });

  return (
    <mesh position={[0, 0, -78]}>
      <planeGeometry args={[210, 130]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={MILKY_WAY_VERTEX_SHADER}
        fragmentShader={MILKY_WAY_FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

const STAR_VERTEX_SHADER = `
  attribute float aScale;
  attribute float aPhase;
  attribute float aSpeed;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vAlpha;
  uniform float uTime;
  uniform float uPixelRatio;

  void main() {
    vColor = aColor;
    float twinkle = 0.52 + 0.48 * sin(uTime * aSpeed + aPhase);
    float microShimmer = 0.84 + 0.16 * cos(uTime * (aSpeed * 2.2) + aPhase * 1.7);
    vAlpha = twinkle * microShimmer;

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = aScale * uPixelRatio * (185.0 / -mvPosition.z) * (0.85 + 0.25 * twinkle);
  }
`;

const STAR_FRAGMENT_SHADER = `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float core = exp(-d * 14.0);
    float halo = exp(-d * 5.2) * 0.32;
    float intensity = (core + halo) * 0.55;

    gl_FragColor = vec4(vColor, intensity * vAlpha);
  }
`;

function TwinklingStarfield({ count, prefersReducedMotion }) {
  const pointsRef = useRef();
  const materialRef = useRef();

  const { positions, colors, scales, phases, speeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const scl = new Float32Array(count);
    const phs = new Float32Array(count);
    const spd = new Float32Array(count);

    const palette = [
      new THREE.Color('#FFFFFF'),
      new THREE.Color('#DCE8FF'),
      new THREE.Color('#FFF4E0'),
      new THREE.Color('#B5CCFF'),
      new THREE.Color('#FFE0B2'),
    ];

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const radius = 24 + Math.random() * 80;
      const theta = 2 * Math.PI * Math.random();
      const phi = Math.acos(2 * Math.random() - 1);

      pos[i3] = radius * Math.sin(phi) * Math.cos(theta);
      pos[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      pos[i3 + 2] = radius * Math.cos(phi);

      const c = palette[Math.floor(Math.random() * palette.length)];
      const brightness = 0.28 + Math.random() * 0.38;
      col[i3] = c.r * brightness;
      col[i3 + 1] = c.g * brightness;
      col[i3 + 2] = c.b * brightness;

      scl[i] = 0.65 + Math.random() * 1.95;
      phs[i] = Math.random() * Math.PI * 2;
      spd[i] = 0.8 + Math.random() * 2.5;
    }
    return { positions: pos, colors: col, scales: scl, phases: phs, speeds: spd };
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
    }),
    []
  );

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (materialRef.current && !prefersReducedMotion) {
      materialRef.current.uniforms.uTime.value = t;
    }
    if (pointsRef.current && !prefersReducedMotion) {
      pointsRef.current.rotation.y = t * 0.004;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-aColor" count={count} array={colors} itemSize={3} />
        <bufferAttribute attach="attributes-aScale" count={count} array={scales} itemSize={1} />
        <bufferAttribute attach="attributes-aPhase" count={count} array={phases} itemSize={1} />
        <bufferAttribute attach="attributes-aSpeed" count={count} array={speeds} itemSize={1} />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        vertexShader={STAR_VERTEX_SHADER}
        fragmentShader={STAR_FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// Bright distant foreground stars for real celestial depth
function BrightHeroStars({ prefersReducedMotion }) {
  const groupRef = useRef();
  const starTexture = useMemo(() => createStarTexture(), []);

  const heroStars = useMemo(() => {
    const colors = ['#DCE8FF', '#FFF4E0', '#B5CCFF', '#FFD9A8', '#FFFFFF'];
    return Array.from({ length: 28 }, (_, i) => ({
      pos: [
        ((i * 73.1) % 44) - 22,
        ((i * 41.7) % 24) - 12,
        -22 - (i % 6) * 4,
      ],
      scale: 0.45 + (i % 4) * 0.16,
      color: colors[i % colors.length],
      phase: i * 0.9,
    }));
  }, []);

  useFrame((state) => {
    if (!groupRef.current || prefersReducedMotion) return;
    const t = state.clock.getElapsedTime();
    groupRef.current.children.forEach((sprite, idx) => {
      const s = heroStars[idx];
      sprite.material.opacity = 0.2 + 0.16 * Math.sin(t * 1.4 + s.phase);
    });
  });

  return (
    <group ref={groupRef}>
      {heroStars.map((s, idx) => (
        <sprite key={idx} position={s.pos} scale={[s.scale, s.scale, 1]}>
          <spriteMaterial
            map={starTexture}
            color={s.color}
            transparent
            opacity={0.75}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      ))}
    </group>
  );
}

// Realistic tapered falling meteors
function ShootingStars({ prefersReducedMotion }) {
  const groupRef = useRef();
  const tailTexture = useMemo(() => createMeteorTailTexture(), []);

  const meteors = useMemo(
    () => [
      { delay: 0.4, duration: 0.95, start: [-24, 15, -26], dir: [30, -15, 0] },
      { delay: 2.0, duration: 0.85, start: [22, 14, -30], dir: [-28, -14, 0] },
      { delay: 3.6, duration: 1.05, start: [-12, 19, -28], dir: [26, -17, 0] },
      { delay: 5.1, duration: 0.9, start: [24, 10, -24], dir: [-30, -12, 0] },
      { delay: 6.8, duration: 1.0, start: [-18, 8, -32], dir: [28, -14, 0] },
      { delay: 8.4, duration: 0.85, start: [15, 18, -28], dir: [-24, -15, 0] },
      { delay: 10.0, duration: 0.95, start: [-26, 6, -26], dir: [32, -13, 0] },
      { delay: 11.7, duration: 0.9, start: [20, 4, -30], dir: [-26, -11, 0] },
      { delay: 13.1, duration: 1.0, start: [-8, 17, -25], dir: [25, -16, 0] },
      { delay: 14.6, duration: 0.85, start: [10, 19, -32], dir: [-22, -14, 0] },
    ].map((m) => ({
      ...m,
      angle: Math.atan2(m.dir[1], m.dir[0]),
    })),
    []
  );

  useFrame((state) => {
    if (!groupRef.current || prefersReducedMotion) return;
    const t = state.clock.getElapsedTime();

    groupRef.current.children.forEach((mesh, idx) => {
      const m = meteors[idx];
      const cycle = 16;
      const localT = (t + m.delay) % cycle;

      if (localT < m.duration) {
        const progress = localT / m.duration;
        mesh.visible = true;
        mesh.position.set(
          m.start[0] + m.dir[0] * progress,
          m.start[1] + m.dir[1] * progress,
          m.start[2]
        );
        mesh.material.opacity = Math.sin(progress * Math.PI) * 0.65;
      } else {
        mesh.visible = false;
      }
    });
  });

  return (
    <group ref={groupRef}>
      {meteors.map((m, idx) => (
        <mesh key={idx} rotation={[0, 0, m.angle]} visible={false}>
          <planeGeometry args={[3.4, 0.14]} />
          <meshBasicMaterial
            map={tailTexture}
            color="#E8F0FF"
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

// Slow drifting distant comets with glowing coma + tapered ion tail
function DistantComets({ prefersReducedMotion }) {
  const groupRef = useRef();
  const tailTexture = useMemo(() => createMeteorTailTexture(), []);
  const starTexture = useMemo(() => createStarTexture(), []);

  const comets = useMemo(
    () => [
      { delay: 2, cycle: 38, duration: 24, start: [-26, 12, -34], dir: [52, -16, 0], color: '#A6D4FF' },
      { delay: 19, cycle: 42, duration: 26, start: [26, 10, -38], dir: [-52, -14, 0], color: '#D4E6FF' },
    ].map((c) => ({
      ...c,
      angle: Math.atan2(c.dir[1], c.dir[0]),
    })),
    []
  );

  useFrame((state) => {
    if (!groupRef.current || prefersReducedMotion) return;
    const t = state.clock.getElapsedTime();

    groupRef.current.children.forEach((cometGroup, idx) => {
      const c = comets[idx];
      const localT = (t + c.delay) % c.cycle;
      if (localT < c.duration) {
        const p = localT / c.duration;
        cometGroup.visible = true;
        cometGroup.position.set(
          c.start[0] + c.dir[0] * p,
          c.start[1] + c.dir[1] * p,
          c.start[2]
        );
        const fade = Math.sin(p * Math.PI);
        cometGroup.children[0].material.opacity = fade * 0.42;
        cometGroup.children[1].material.opacity = fade * 0.85;
      } else {
        cometGroup.visible = false;
      }
    });
  });

  return (
    <group ref={groupRef}>
      {comets.map((c, idx) => (
        <group key={idx} rotation={[0, 0, c.angle]} visible={false}>
          {/* Tapered ion/dust tail */}
          <mesh position={[-1.4, 0, 0]}>
            <planeGeometry args={[3.2, 0.32]} />
            <meshBasicMaterial
              map={tailTexture}
              color={c.color}
              transparent
              opacity={0}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          {/* Bright icy coma head */}
          <sprite position={[0.15, 0, 0]} scale={[0.7, 0.7, 1]}>
            <spriteMaterial
              map={starTexture}
              color="#FFFFFF"
              transparent
              opacity={0}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </sprite>
        </group>
      ))}
    </group>
  );
}

function RealisticSatellites({ prefersReducedMotion }) {
  const sat1Ref = useRef();
  const sat2Ref = useRef();

  useFrame((state) => {
    if (prefersReducedMotion) return;
    const t = state.clock.getElapsedTime();

    if (sat1Ref.current) {
      const p1 = ((t * 0.025) % 1) * 44 - 22;
      sat1Ref.current.position.set(p1, 5.5 + Math.sin(t * 0.3) * 0.6, -15);
      sat1Ref.current.rotation.y = t * 0.25;
      sat1Ref.current.rotation.z = 0.22;
    }

    if (sat2Ref.current) {
      const p2 = 22 - ((t * 0.02 + 0.5) % 1) * 44;
      sat2Ref.current.position.set(p2, -4.5 + Math.cos(t * 0.25) * 0.5, -19);
      sat2Ref.current.rotation.y = -t * 0.2;
      sat2Ref.current.rotation.z = -0.18;
    }
  });

  const SatelliteModel = ({ refObj }) => (
    <group ref={refObj} scale={0.34}>
      <mesh>
        <boxGeometry args={[0.7, 0.5, 0.9]} />
        <meshStandardMaterial color="#D8E0F0" metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[-1.4, 0, 0]}>
        <boxGeometry args={[1.8, 0.04, 0.65]} />
        <meshStandardMaterial
          color="#3A66B8"
          emissive="#1C3A75"
          emissiveIntensity={0.45}
          metalness={0.6}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[1.4, 0, 0]}>
        <boxGeometry args={[1.8, 0.04, 0.65]} />
        <meshStandardMaterial
          color="#3A66B8"
          emissive="#1C3A75"
          emissiveIntensity={0.45}
          metalness={0.6}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[0, 0.35, 0]}>
        <sphereGeometry args={[0.14, 16, 16]} />
        <meshBasicMaterial color="#E9C878" />
      </mesh>
    </group>
  );

  return (
    <group>
      <SatelliteModel refObj={sat1Ref} />
      <SatelliteModel refObj={sat2Ref} />
    </group>
  );
}

export default function LiveSpaceBackground() {
  const { prefersReducedMotion, isLowPowerDevice } = useMotionPreference();
  const starCount = isLowPowerDevice ? 1400 : 3200;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        background: 'radial-gradient(ellipse at 50% 35%, #070e24 0%, #02040d 76%)',
      }}
      aria-hidden="true"
    >
      <Canvas
        camera={{ position: [0, 0, 12], fov: 55 }}
        dpr={isLowPowerDevice ? [1, 1.25] : [1, 2]}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.45} />
        <directionalLight position={[-10, 8, 8]} intensity={1.4} color="#F1F2FF" />
        <MilkyWayBand prefersReducedMotion={prefersReducedMotion} />
        <TwinklingStarfield
          count={starCount}
          prefersReducedMotion={prefersReducedMotion}
        />
        <BrightHeroStars prefersReducedMotion={prefersReducedMotion} />
        <ShootingStars prefersReducedMotion={prefersReducedMotion} />
        <DistantComets prefersReducedMotion={prefersReducedMotion} />
        <RealisticSatellites prefersReducedMotion={prefersReducedMotion} />
      </Canvas>
    </div>
  );
}
