import { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useMotionPreference } from '../../hooks/useMotionPreference';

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
    // Realistic atmospheric scintillation (fluctuating brightness)
    float twinkle = 0.55 + 0.45 * sin(uTime * aSpeed + aPhase);
    float microShimmer = 0.85 + 0.15 * cos(uTime * (aSpeed * 2.3) + aPhase * 1.7);
    vAlpha = twinkle * microShimmer;

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = aScale * uPixelRatio * (180.0 / -mvPosition.z) * (0.85 + 0.25 * twinkle);
  }
`;

const STAR_FRAGMENT_SHADER = `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    // Crisp pinpoint core + soft exponential halo
    float core = exp(-d * 14.0);
    float halo = exp(-d * 5.0) * 0.45;
    float intensity = core + halo;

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
      const brightness = 0.55 + Math.random() * 0.45;
      col[i3] = c.r * brightness;
      col[i3 + 1] = c.g * brightness;
      col[i3 + 2] = c.b * brightness;

      scl[i] = 0.7 + Math.random() * 1.9;
      phs[i] = Math.random() * Math.PI * 2;
      spd[i] = 0.8 + Math.random() * 2.6;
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
      pointsRef.current.rotation.y = t * 0.007;
      pointsRef.current.rotation.x = Math.sin(t * 0.004) * 0.02;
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

function ShootingStars({ prefersReducedMotion }) {
  const groupRef = useRef();
  const meteors = useMemo(
    () => [
      { delay: 0.4, duration: 1.0, start: [-24, 15, -26], dir: [30, -15, 0], rot: -0.46 },
      { delay: 2.1, duration: 0.9, start: [22, 14, -30], dir: [-28, -14, 0], rot: 0.46 },
      { delay: 3.7, duration: 1.1, start: [-12, 19, -28], dir: [26, -17, 0], rot: -0.58 },
      { delay: 5.2, duration: 0.95, start: [24, 10, -24], dir: [-30, -12, 0], rot: 0.38 },
      { delay: 6.9, duration: 1.05, start: [-18, 8, -32], dir: [28, -14, 0], rot: -0.46 },
      { delay: 8.5, duration: 0.9, start: [15, 18, -28], dir: [-24, -15, 0], rot: 0.55 },
      { delay: 10.1, duration: 1.0, start: [-26, 6, -26], dir: [32, -13, 0], rot: -0.39 },
      { delay: 11.8, duration: 0.95, start: [20, 4, -30], dir: [-26, -11, 0], rot: 0.4 },
      { delay: 13.2, duration: 1.05, start: [-8, 17, -25], dir: [25, -16, 0], rot: -0.56 },
      { delay: 14.7, duration: 0.9, start: [10, 19, -32], dir: [-22, -14, 0], rot: 0.56 },
    ],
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
        mesh.material.opacity = Math.sin(progress * Math.PI) * 0.36;
      } else {
        mesh.visible = false;
      }
    });
  });

  return (
    <group ref={groupRef}>
      {meteors.map((m, idx) => (
        <mesh key={idx} rotation={[0, 0, m.rot]} visible={false}>
          <planeGeometry args={[3.0, 0.018]} />
          <meshBasicMaterial
            color="#DCE8FF"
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

function RealisticSatellites({ prefersReducedMotion }) {
  const sat1Ref = useRef();
  const sat2Ref = useRef();

  useFrame((state) => {
    if (prefersReducedMotion) return;
    const t = state.clock.getElapsedTime();

    if (sat1Ref.current) {
      const p1 = ((t * 0.028) % 1) * 44 - 22;
      sat1Ref.current.position.set(p1, 5.5 + Math.sin(t * 0.3) * 0.6, -14);
      sat1Ref.current.rotation.y = t * 0.25;
      sat1Ref.current.rotation.z = 0.22;
    }

    if (sat2Ref.current) {
      const p2 = 22 - ((t * 0.022 + 0.5) % 1) * 44;
      sat2Ref.current.position.set(p2, -4.5 + Math.cos(t * 0.25) * 0.5, -18);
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

function CameraParallax({ mouse, prefersReducedMotion }) {
  useFrame((state) => {
    if (prefersReducedMotion) return;
    const targetX = mouse.current.x * 0.9;
    const targetY = mouse.current.y * 0.55;
    state.camera.position.x += (targetX - state.camera.position.x) * 0.03;
    state.camera.position.y += (targetY - state.camera.position.y) * 0.03;
    state.camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function LiveSpaceBackground() {
  const mouse = useRef({ x: 0, y: 0 });
  const { prefersReducedMotion, isLowPowerDevice } = useMotionPreference();
  const starCount = isLowPowerDevice ? 1400 : 3200;

  useEffect(() => {
    const handleMouseMove = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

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
        <TwinklingStarfield
          count={starCount}
          prefersReducedMotion={prefersReducedMotion}
        />
        <ShootingStars prefersReducedMotion={prefersReducedMotion} />
        <RealisticSatellites prefersReducedMotion={prefersReducedMotion} />
        <CameraParallax mouse={mouse} prefersReducedMotion={prefersReducedMotion} />
      </Canvas>
    </div>
  );
}
