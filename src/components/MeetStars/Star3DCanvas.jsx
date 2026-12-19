import { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { createStarTexture } from '../../utils/spaceTextures';

const PLASMA_VERTEX_SHADER = `
  varying vec3 vNormal;
  varying vec3 vPos;
  varying vec3 vViewDir;

  void main() {
    vPos = position;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const PLASMA_FRAGMENT_SHADER = `
  varying vec3 vNormal;
  varying vec3 vPos;
  varying vec3 vViewDir;

  uniform float uTime;
  uniform vec3 uBaseColor;
  uniform vec3 uGlowColor;

  // 3D value noise (seam-free on sphere)
  float hash3(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);

    return mix(
      mix(
        mix(hash3(i + vec3(0, 0, 0)), hash3(i + vec3(1, 0, 0)), f.x),
        mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x),
        f.y
      ),
      mix(
        mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x),
        mix(hash3(i + vec3(0, 1, 1)), hash3(i + vec3(1, 1, 1)), f.x),
        f.y
      ),
      f.z
    );
  }

  float fbm3(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise3(p);
      p = p * 2.05 + vec3(0.31, 0.17, 0.23);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 p = normalize(vPos) * 3.4;

    // Animated boiling convection & solar flares
    float n1 = fbm3(p + vec3(uTime * 0.12, -uTime * 0.09, uTime * 0.07));
    float n2 = fbm3(p * 1.9 - vec3(uTime * 0.18, uTime * 0.14, -uTime * 0.11) + n1 * 1.4);
    float plasma = clamp(0.55 * n1 + 0.45 * n2, 0.0, 1.0);

    // Hot white-gold filaments vs cooler convective cells
    vec3 coolTone = uBaseColor * 0.62;
    vec3 midTone = uBaseColor * 1.08;
    vec3 hotCore = mix(uBaseColor, vec3(1.0, 0.99, 0.95), 0.72);

    vec3 surfaceCol = mix(coolTone, midTone, smoothstep(0.25, 0.6, plasma));
    surfaceCol = mix(surfaceCol, hotCore, smoothstep(0.62, 0.9, plasma));

    // Realistic stellar limb darkening + subtle chromospheric Fresnel rim
    float ndotv = clamp(dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
    float limbDarkening = pow(ndotv, 0.42);
    float fresnelRim = pow(1.0 - ndotv, 3.2);

    vec3 finalCol = surfaceCol * (0.48 + 0.62 * limbDarkening) + uGlowColor * fresnelRim * 0.55;
    gl_FragColor = vec4(finalCol, 1.0);
  }
`;

function StarMesh({ colorHex, glowHex, prefersReducedMotion }) {
  const meshRef = useRef();
  const matRef = useRef();
  const spriteRef = useRef();
  const haloTexture = useMemo(() => createStarTexture(), []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uBaseColor: { value: new THREE.Color(colorHex) },
      uGlowColor: { value: new THREE.Color(glowHex) },
    }),
    []
  );

  useEffect(() => {
    if (matRef.current) {
      matRef.current.uniforms.uBaseColor.value.set(colorHex);
      matRef.current.uniforms.uGlowColor.value.set(glowHex);
    }
  }, [colorHex, glowHex]);

  useFrame((state) => {
    if (prefersReducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = t;
    }
    if (meshRef.current) {
      meshRef.current.rotation.y = t * 0.12;
      meshRef.current.rotation.x = Math.sin(t * 0.18) * 0.04;
    }
    if (spriteRef.current) {
      const s = 4.2 + Math.sin(t * 1.4) * 0.12;
      spriteRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <group>
      {/* Real-time 3D GLSL boiling plasma photosphere */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[1.18, 64, 64]} />
        <shaderMaterial
          ref={matRef}
          vertexShader={PLASMA_VERTEX_SHADER}
          fragmentShader={PLASMA_FRAGMENT_SHADER}
          uniforms={uniforms}
        />
      </mesh>

      {/* Soft exponential corona glow */}
      <sprite ref={spriteRef} scale={[4.2, 4.2, 1]}>
        <spriteMaterial
          map={haloTexture}
          color={glowHex}
          transparent
          opacity={0.45}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>
    </group>
  );
}

export default function Star3DCanvas({ star, prefersReducedMotion }) {
  return (
    <Canvas camera={{ position: [0, 0, 5.8], fov: 44 }} dpr={[1, 2]} gl={{ alpha: true }}>
      <StarMesh
        colorHex={star.colorHex}
        glowHex={star.glowHex}
        prefersReducedMotion={prefersReducedMotion}
      />
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        rotateSpeed={0.65}
        autoRotate={!prefersReducedMotion}
        autoRotateSpeed={0.4}
      />
    </Canvas>
  );
}
