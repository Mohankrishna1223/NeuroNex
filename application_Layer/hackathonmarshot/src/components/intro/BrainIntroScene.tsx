import { Component, Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { IntroTimelineValues } from "@/components/intro/introTypes";

/**
 * Local anatomical brain GLB asset (BodyParts3D-derived via organui/brain-3d,
 * served locally from /models/brain.glb — zero runtime external requests).
 */
const BRAIN_MODEL_PATH = "/models/brain.glb";

const BRAIN_OUTLINE_VERTEX = /* glsl */ `
  varying vec3 vNormalWorld;
  varying vec3 vViewDirWorld;
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;

  void main() {
    vLocalPos = position;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xyz;
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDirWorld = normalize(cameraPosition - worldPosition.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const BRAIN_OUTLINE_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uReveal;
  uniform float uOutlineIntensity;
  uniform float uScanY;
  uniform float uScanIntensity;
  uniform float uPulseIntensity;
  uniform float uFinalBoost;
  uniform vec3 uCyanColor;
  uniform vec3 uPurpleColor;
  uniform vec3 uOrangeColor;

  varying vec3 vNormalWorld;
  varying vec3 vViewDirWorld;
  varying vec3 vLocalPos;
  varying vec3 vWorldPos;

  void main() {
    float ndv = clamp(abs(dot(normalize(vNormalWorld), normalize(vViewDirWorld))), 0.0, 1.0);
    float fresnel = pow(1.0 - ndv, 2.35);

    // Blend cyan-blue on lower/left regions to purple/violet on upper & right portions
    float gradMix = smoothstep(-0.7, 1.05, vWorldPos.y * 0.65 + vWorldPos.x * 0.55);
    vec3 rimColor = mix(uCyanColor, uPurpleColor, gradMix);

    // Subtle contour neural ripples travelling across brain surface
    float waveA = sin(vWorldPos.y * 12.0 - uTime * 2.8 + vWorldPos.x * 5.0) * 0.5 + 0.5;
    float waveB = sin(vWorldPos.z * 14.0 + uTime * 2.2 - vWorldPos.y * 6.0) * 0.5 + 0.5;
    float neuralTrace = smoothstep(0.76, 0.99, waveA * waveB) * uPulseIntensity * (0.35 + fresnel * 0.95);

    // MRI scanning beam horizontal pass
    float distScan = abs(vWorldPos.y - uScanY);
    float scanBand = exp(-distScan * distScan * 48.0) * uScanIntensity;
    float scanGlowWide = exp(-distScan * distScan * 7.5) * uScanIntensity * 0.3;

    // Warm orange core subsurface bleed near center
    float coreDist = length(vWorldPos - vec3(0.0, 0.08, 0.0));
    float coreBleed = exp(-coreDist * coreDist * 2.8) * uPulseIntensity * 0.42;

    float baseGlass = 0.08 + fresnel * 0.25;
    float alpha = (baseGlass * uReveal) + (fresnel * uOutlineIntensity * 0.85) + scanBand * 0.9 + neuralTrace * 0.55;
    alpha = clamp(alpha, 0.0, 0.95);

    vec3 color = rimColor * (0.28 * uReveal + fresnel * (1.25 + 0.45 * uFinalBoost) * uOutlineIntensity);
    color += mix(uCyanColor, vec3(0.82, 0.96, 1.0), 0.5) * (scanBand * 1.9 + scanGlowWide * 0.8);
    color += mix(uCyanColor, uPurpleColor, 0.45) * neuralTrace * 1.35;
    color += uOrangeColor * coreBleed;

    gl_FragColor = vec4(color, alpha);
  }
`;

const WAVE_VERTEX = /* glsl */ `
  uniform float uTime;
  varying float vHeight;
  varying float vUvX;

  void main() {
    vUvX = uv.x;
    vec3 pos = position;
    float w1 = sin(pos.x * 0.55 + uTime * 1.15) * 0.34;
    float w2 = cos(pos.y * 0.65 - uTime * 0.85) * 0.28;
    float w3 = sin((pos.x + pos.y) * 0.35 + uTime * 0.7) * 0.22;
    pos.z += w1 + w2 + w3;
    vHeight = pos.z;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const WAVE_FRAGMENT = /* glsl */ `
  uniform float uOpacity;
  uniform vec3 uCyan;
  uniform vec3 uPurple;
  varying float vHeight;
  varying float vUvX;

  void main() {
    float h = smoothstep(-0.7, 0.75, vHeight);
    vec3 col = mix(uCyan, uPurple, clamp(vUvX * 0.78 + h * 0.25, 0.0, 1.0));
    float edgeFade = smoothstep(0.0, 0.22, vUvX) * (1.0 - smoothstep(0.78, 1.0, vUvX));
    float alpha = (0.14 + h * 0.34) * edgeFade * uOpacity;
    gl_FragColor = vec4(col, alpha);
  }
`;

function createSoftGlowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      2,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, "rgba(255, 248, 210, 1)");
    grad.addColorStop(0.2, "rgba(251, 168, 48, 0.92)");
    grad.addColorStop(0.48, "rgba(249, 115, 22, 0.38)");
    grad.addColorStop(1, "rgba(249, 115, 22, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function AnatomicalBrain({
  valuesRef,
}: {
  valuesRef: React.MutableRefObject<IntroTimelineValues>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const { scene } = useGLTF(BRAIN_MODEL_PATH);

  const outlineMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: BRAIN_OUTLINE_VERTEX,
        fragmentShader: BRAIN_OUTLINE_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.FrontSide,
        uniforms: {
          uTime: { value: 0 },
          uReveal: { value: 0 },
          uOutlineIntensity: { value: 0 },
          uScanY: { value: 0 },
          uScanIntensity: { value: 0 },
          uPulseIntensity: { value: 0 },
          uFinalBoost: { value: 0 },
          uCyanColor: { value: new THREE.Color("#22D3EE") },
          uPurpleColor: { value: new THREE.Color("#A855F7") },
          uOrangeColor: { value: new THREE.Color("#FB923C") },
        },
      }),
    []
  );

  const glassMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#0B2A4A"),
        emissive: new THREE.Color("#1D4ED8"),
        emissiveIntensity: 0.2,
        roughness: 0.18,
        metalness: 0.1,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        clearcoat: 1.0,
        clearcoatRoughness: 0.15,
      }),
    []
  );

  const { glassClone, outlineClone, normScale, centerOffset } = useMemo(() => {
    const clonedGlass = scene.clone(true);
    const clonedOutline = scene.clone(true);

    // Compute bounds on native GLB geometry so any unit scale centers cleanly
    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const targetSize = 2.65;
    const scaleFactor = targetSize / maxDim;

    clonedGlass.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.material = glassMaterial;
        mesh.castShadow = false;
        mesh.receiveShadow = false;
      }
    });

    clonedOutline.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.material = outlineMaterial;
        mesh.castShadow = false;
        mesh.receiveShadow = false;
      }
    });

    return {
      glassClone: clonedGlass,
      outlineClone: clonedOutline,
      normScale: scaleFactor,
      centerOffset: center.multiplyScalar(-1),
    };
  }, [scene, glassMaterial, outlineMaterial]);

  useEffect(() => {
    return () => {
      outlineMaterial.dispose();
      glassMaterial.dispose();
    };
  }, [outlineMaterial, glassMaterial]);

  useFrame((state, delta) => {
    const v = valuesRef.current;
    const t = state.clock.elapsedTime;

    outlineMaterial.uniforms.uTime.value = t;
    outlineMaterial.uniforms.uReveal.value = v.brainReveal;
    outlineMaterial.uniforms.uOutlineIntensity.value = v.outlineIntensity;
    outlineMaterial.uniforms.uPulseIntensity.value = v.pulseIntensity;
    outlineMaterial.uniforms.uFinalBoost.value = v.finalBoost;

    // Sweeping vertical MRI scan plane synced to time
    outlineMaterial.uniforms.uScanY.value = Math.sin(t * 1.15) * 1.05;
    outlineMaterial.uniforms.uScanIntensity.value = v.scanBeamIntensity;

    glassMaterial.opacity = 0.24 * v.brainReveal;
    glassMaterial.emissiveIntensity = 0.16 + 0.18 * v.finalBoost;

    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.24;
      groupRef.current.position.y = 0.18 + Math.sin(t * 0.9) * 0.045;
      groupRef.current.scale.setScalar(v.brainScale);
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.18, 0]}>
      <group scale={normScale}>
        <group position={[centerOffset.x, centerOffset.y, centerOffset.z]}>
          <primitive object={glassClone} />
          <primitive object={outlineClone} scale={1.006} />
        </group>
      </group>
    </group>
  );
}

function NeuralActivationCore({
  valuesRef,
}: {
  valuesRef: React.MutableRefObject<IntroTimelineValues>;
}) {
  const coreRef = useRef<THREE.Mesh>(null);
  const spriteRef = useRef<THREE.Sprite>(null);
  const lightRef = useRef<THREE.PointLight>(null);

  const glowTexture = useMemo(() => createSoftGlowTexture(), []);

  useEffect(() => {
    return () => {
      glowTexture.dispose();
    };
  }, [glowTexture]);

  useFrame((state) => {
    const v = valuesRef.current;
    const t = state.clock.elapsedTime;
    const pulse = 0.88 + Math.sin(t * 4.2) * 0.12 + 0.14 * v.finalBoost;

    if (coreRef.current) {
      const mat = coreRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.min(1, v.coreIntensity * 0.96);
      coreRef.current.scale.setScalar(0.14 * pulse * (0.4 + 0.6 * v.coreIntensity));
    }

    if (spriteRef.current) {
      const mat = spriteRef.current.material as THREE.SpriteMaterial;
      mat.opacity = v.coreIntensity * 0.88 * (0.9 + Math.sin(t * 3.1) * 0.1);
      spriteRef.current.scale.setScalar(1.15 * pulse);
    }

    if (lightRef.current) {
      lightRef.current.intensity = v.coreIntensity * (2.6 + 1.1 * Math.sin(t * 4.2));
    }
  });

  return (
    <group position={[0.02, 0.22, 0.05]}>
      <mesh ref={coreRef}>
        <sphereGeometry args={[1, 20, 20]} />
        <meshBasicMaterial
          color="#FEF08A"
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <sprite ref={spriteRef}>
        <spriteMaterial
          map={glowTexture}
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>
      <pointLight
        ref={lightRef}
        color="#FB923C"
        intensity={0}
        distance={4.2}
        decay={2}
      />
    </group>
  );
}

interface PathwayItem {
  curve: THREE.CatmullRomCurve3;
  geometry: THREE.BufferGeometry;
  color: string;
  speed: number;
  offset: number;
}

function NeuralPathways({
  valuesRef,
}: {
  valuesRef: React.MutableRefObject<IntroTimelineValues>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const pulseRefs = useRef<Array<THREE.Mesh | null>>([]);

  const pathways = useMemo<PathwayItem[]>(() => {
    const items: PathwayItem[] = [];
    const count = 24;
    const origin = new THREE.Vector3(0.02, 0.22, 0.05);

    for (let i = 0; i < count; i++) {
      // Deterministic spherical distribution within cerebral cortex silhouette
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;

      const rx = 0.88 + (i % 3) * 0.14;
      const ry = 0.72 + ((i + 1) % 3) * 0.12;
      const rz = 0.96 + (i % 2) * 0.15;

      const end = new THREE.Vector3(
        rx * Math.sin(phi) * Math.cos(theta),
        0.18 + ry * Math.cos(phi),
        rz * Math.sin(phi) * Math.sin(theta)
      );

      const mid = origin
        .clone()
        .lerp(end, 0.52)
        .add(
          new THREE.Vector3(
            Math.sin(i * 2.1) * 0.22,
            Math.cos(i * 1.7) * 0.18,
            Math.sin(i * 3.3) * 0.2
          )
        );

      const curve = new THREE.CatmullRomCurve3([origin, mid, end]);
      const pts = curve.getPoints(24);
      const geometry = new THREE.BufferGeometry().setFromPoints(pts);

      items.push({
        curve,
        geometry,
        color: end.y > 0.35 || end.x > 0.25 ? "#A855F7" : "#22D3EE",
        speed: 0.32 + (i % 5) * 0.08,
        offset: (i / count) * 1.0,
      });
    }

    return items;
  }, []);

  useEffect(() => {
    return () => {
      pathways.forEach((p) => p.geometry.dispose());
    };
  }, [pathways]);

  const tempPos = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const v = valuesRef.current;
    const t = state.clock.elapsedTime;

    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.24;
      groupRef.current.scale.setScalar(v.brainScale);
    }

    pathways.forEach((p, idx) => {
      const pulseMesh = pulseRefs.current[idx];
      if (!pulseMesh) return;
      const u = (t * p.speed + p.offset) % 1;
      p.curve.getPointAt(u, tempPos);
      pulseMesh.position.copy(tempPos);

      const mat = pulseMesh.material as THREE.MeshBasicMaterial;
      mat.opacity = Math.sin(u * Math.PI) * v.pulseIntensity * 0.95;
    });
  });

  return (
    <group ref={groupRef}>
      {pathways.map((p, idx) => (
        <group key={idx}>
          <line>
            <primitive object={p.geometry} attach="geometry" />
            <lineBasicMaterial
              color={p.color}
              transparent
              opacity={0.28}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </line>
          <mesh
            ref={(el) => {
              pulseRefs.current[idx] = el;
            }}
          >
            <sphereGeometry args={[0.026, 8, 8]} />
            <meshBasicMaterial
              color={idx % 3 === 0 ? "#FDBA74" : p.color}
              transparent
              opacity={0}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function MriScanningRing({
  valuesRef,
}: {
  valuesRef: React.MutableRefObject<IntroTimelineValues>;
}) {
  const outerRingRef = useRef<THREE.Group>(null);
  const innerArcRef = useRef<THREE.Mesh>(null);
  const beamDiscRef = useRef<THREE.Mesh>(null);
  const ringLightRef = useRef<THREE.Mesh>(null);
  const ringParticlesRef = useRef<THREE.Points>(null);

  const particleGeometry = useMemo(() => {
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const radius = 2.04 + (i % 3 === 0 ? 0.08 : -0.04);
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = (Math.sin(i * 1.7) * 0.045);
      positions[i * 3 + 2] = Math.sin(angle) * radius;
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geom;
  }, []);

  useEffect(() => {
    return () => {
      particleGeometry.dispose();
    };
  }, [particleGeometry]);

  useFrame((state, delta) => {
    const v = valuesRef.current;
    const t = state.clock.elapsedTime;

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += delta * 0.38;
      outerRingRef.current.scale.setScalar(0.6 + 0.4 * v.ringReveal);
      outerRingRef.current.rotation.x = Math.PI * 0.46 + Math.sin(t * 0.5) * 0.06;
    }

    if (innerArcRef.current) {
      const mat = innerArcRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = v.ringReveal * 0.65;
    }

    if (ringParticlesRef.current) {
      const mat = ringParticlesRef.current.material as THREE.PointsMaterial;
      mat.opacity = v.ringReveal * 0.85;
    }

    if (ringLightRef.current) {
      const angle = t * 1.9;
      ringLightRef.current.position.set(
        Math.cos(angle) * 2.04,
        Math.sin(angle) * 2.04,
        0
      );
      const mat = ringLightRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = v.ringReveal * 0.95;
    }

    if (beamDiscRef.current) {
      beamDiscRef.current.position.y = 0.18 + Math.sin(t * 1.15) * 1.05;
      const mat = beamDiscRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = v.scanBeamIntensity * 0.14;
    }
  });

  return (
    <group position={[0, 0.18, 0]}>
      <group ref={outerRingRef} rotation={[Math.PI * 0.46, 0.18, 0]}>
        {/* Main Neon Cyan MRI Ring */}
        <mesh>
          <torusGeometry args={[2.04, 0.018, 12, 96]} />
          <meshBasicMaterial
            color="#22D3EE"
            transparent
            opacity={0.78}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Secondary Violet Calibration Arc */}
        <mesh ref={innerArcRef} rotation={[0, 0, Math.PI * 0.3]}>
          <torusGeometry args={[2.22, 0.008, 8, 96, Math.PI * 1.25]} />
          <meshBasicMaterial
            color="#A855F7"
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Orbiting Scanning Light Head */}
        <mesh ref={ringLightRef}>
          <sphereGeometry args={[0.075, 14, 14]} />
          <meshBasicMaterial
            color="#E0F2FE"
            transparent
            opacity={0}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>

        {/* Particles travelling along ring */}
        <points ref={ringParticlesRef} geometry={particleGeometry} rotation={[Math.PI / 2, 0, 0]}>
          <pointsMaterial
            color="#67E8F9"
            size={0.045}
            transparent
            opacity={0}
            sizeAttenuation
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>

      {/* Horizontal Blue Scanning Beam Plane sweeping through brain */}
      <mesh ref={beamDiscRef} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.08, 1.55, 64]} />
        <meshBasicMaterial
          color="#38BDF8"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

function DigitalWavesBackground({
  valuesRef,
}: {
  valuesRef: React.MutableRefObject<IntroTimelineValues>;
}) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: WAVE_VERTEX,
        fragmentShader: WAVE_FRAGMENT,
        wireframe: true,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0 },
          uCyan: { value: new THREE.Color("#06B6D4") },
          uPurple: { value: new THREE.Color("#8B5CF6") },
        },
      }),
    []
  );

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uOpacity.value = valuesRef.current.wavesOpacity;
  });

  return (
    <mesh
      position={[0, -2.15, -1.8]}
      rotation={[-Math.PI / 2.28, 0, 0]}
      material={material}
    >
      <planeGeometry args={[20, 10, 76, 30]} />
    </mesh>
  );
}

function AmbientParticles({
  valuesRef,
}: {
  valuesRef: React.MutableRefObject<IntroTimelineValues>;
}) {
  const pointsRef = useRef<THREE.Points>(null);

  const geometry = useMemo(() => {
    const count = 210;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const cyan = new THREE.Color("#38BDF8");
    const purple = new THREE.Color("#A855F7");
    const mixed = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const r = 1.9 + ((i * 37) % 100) * 0.042;
      const theta = ((i * 137.5) * Math.PI) / 180;
      const y = (((i * 29) % 100) / 100 - 0.5) * 4.8;

      positions[i * 3] = Math.cos(theta) * r;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(theta) * r - 0.6;

      mixed.copy(cyan).lerp(purple, (i % 5) / 4);
      colors[i * 3] = mixed.r;
      colors[i * 3 + 1] = mixed.g;
      colors[i * 3 + 2] = mixed.b;
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return g;
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((_, delta) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y -= delta * 0.035;
    const mat = pointsRef.current.material as THREE.PointsMaterial;
    mat.opacity = valuesRef.current.particlesOpacity * 0.8;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        size={0.048}
        vertexColors
        transparent
        opacity={0}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

class CanvasErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function ResponsiveCamera() {
  const { camera, size } = useThree();

  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    if (aspect < 0.72) {
      // Portrait phone: pull back so full MRI ring & brain fit cleanly
      camera.position.set(0, 0.55, 8.6);
    } else if (aspect < 1.05) {
      // Tablet portrait
      camera.position.set(0, 0.5, 6.8);
    } else {
      // Desktop / landscape
      camera.position.set(0, 0.45, 5.4);
    }
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  return null;
}

interface BrainIntroSceneProps {
  valuesRef: React.MutableRefObject<IntroTimelineValues>;
  fallback: React.ReactNode;
}

export function BrainIntroScene({ valuesRef, fallback }: BrainIntroSceneProps) {
  return (
    <CanvasErrorBoundary fallback={fallback}>
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.45, 5.4], fov: 40, near: 0.1, far: 50 }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
        }}
        className="h-full w-full"
      >
        <color attach="background" args={["#040A18"]} />
        <fog attach="fog" args={["#040A18", 6.5, 19]} />
        <ResponsiveCamera />

        {/* Atmospheric Medical Lighting */}
        <ambientLight intensity={0.28} color="#93C5FD" />
        <directionalLight
          position={[-4, 2, 4]}
          intensity={1.15}
          color="#22D3EE"
        />
        <pointLight
          position={[3.6, 2.8, 2.5]}
          intensity={3.2}
          distance={12}
          decay={2}
          color="#9333EA"
        />
        <pointLight
          position={[0, -2.5, 2]}
          intensity={1.4}
          distance={8}
          decay={2}
          color="#2563EB"
        />

        <Suspense fallback={null}>
          <AnatomicalBrain valuesRef={valuesRef} />
        </Suspense>

        <NeuralActivationCore valuesRef={valuesRef} />
        <NeuralPathways valuesRef={valuesRef} />
        <MriScanningRing valuesRef={valuesRef} />
        <DigitalWavesBackground valuesRef={valuesRef} />
        <AmbientParticles valuesRef={valuesRef} />
      </Canvas>
    </CanvasErrorBoundary>
  );
}

useGLTF.preload(BRAIN_MODEL_PATH);
