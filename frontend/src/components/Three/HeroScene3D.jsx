import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useApp } from '../../context/AppContext';
import WebGLErrorBoundary from './WebGLErrorBoundary';

const SKILL_NODES = [
  {
    id: 'dsa',
    label: 'DSA Sheets',
    detail: 'Striver & Patterns',
    radius: 2.35,
    speed: 0.42,
    phase: 0,
    tiltX: 0.38,
    tiltZ: -0.22,
    shape: 'octahedron'
  },
  {
    id: 'sm2',
    label: 'SM-2 Loop',
    detail: 'Spaced Repetition',
    radius: 2.55,
    speed: 0.34,
    phase: Math.PI * 0.5,
    tiltX: -0.45,
    tiltZ: 0.3,
    shape: 'icosahedron'
  },
  {
    id: 'csCore',
    label: 'CS Core',
    detail: 'OS, DBMS & CN',
    radius: 2.4,
    speed: 0.38,
    phase: Math.PI,
    tiltX: 0.25,
    tiltZ: 0.48,
    shape: 'dodecahedron'
  },
  {
    id: 'mocks',
    label: 'Peer Mocks',
    detail: '1:1 Live Sessions',
    radius: 2.6,
    speed: 0.3,
    phase: Math.PI * 1.5,
    tiltX: -0.3,
    tiltZ: -0.42,
    shape: 'box'
  }
];

function getThemePalette(isDark) {
  if (isDark) {
    return {
      knotColor: '#68C49A',
      knotEmissive: '#174A36',
      wireColor: '#8EAFE4',
      ringColor: '#3A5349',
      particleColor: '#68C49A',
      ambientIntensity: 0.65,
      keyLightColor: '#E8FFF5',
      rimLightColor: '#E7B653',
      fillLightColor: '#8EAFE4',
      pillBg: 'rgba(27, 37, 33, 0.92)',
      pillBorder: '#34433C',
      pillText: '#F1F5F2',
      pillSubtext: '#AAB8B0',
      nodeColors: {
        dsa: '#68C49A',
        sm2: '#E7B653',
        csCore: '#C5A0F5',
        mocks: '#8EAFE4'
      }
    };
  }

  return {
    knotColor: '#2F6F5E',
    knotEmissive: '#13332A',
    wireColor: '#3C5A8A',
    ringColor: '#B8C9C1',
    particleColor: '#2F6F5E',
    ambientIntensity: 0.85,
    keyLightColor: '#FFFFFF',
    rimLightColor: '#C98A1F',
    fillLightColor: '#3C5A8A',
    pillBg: 'rgba(255, 255, 255, 0.94)',
    pillBorder: '#DCE1DB',
    pillText: '#16211D',
    pillSubtext: '#4B5750',
    nodeColors: {
      dsa: '#2F6F5E',
      sm2: '#C98A1F',
      csCore: '#6D4AFF',
      mocks: '#3C5A8A'
    }
  };
}

function SceneLoader({ color }) {
  const meshRef = useRef();

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (meshRef.current) {
      meshRef.current.rotation.y += dt * 0.8;
    }
  });

  return (
    <mesh ref={meshRef}>
      <torusKnotGeometry args={[0.9, 0.25, 48, 12, 2, 3]} />
      <meshBasicMaterial color={color} wireframe transparent opacity={0.45} />
    </mesh>
  );
}

function AmbientParticles({ count = 42, color, reducedMotion }) {
  const meshRef = useRef();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const elapsedRef = useRef(0);

  const particles = useMemo(() => {
    const items = [];
    for (let i = 0; i < count; i++) {
      // Deterministic golden-angle spherical distribution for clean, jitter-free spread
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const radius = 2.9 + (i % 5) * 0.28;
      items.push({
        baseX: radius * Math.sin(phi) * Math.cos(theta),
        baseY: radius * Math.cos(phi) * 0.72,
        baseZ: radius * Math.sin(phi) * Math.sin(theta),
        speed: 0.3 + (i % 7) * 0.08,
        phase: i * 0.65,
        scale: 0.55 + (i % 4) * 0.22
      });
    }
    return items;
  }, [count]);

  useEffect(() => {
    if (!meshRef.current) return;
    particles.forEach((p, i) => {
      dummy.position.set(p.baseX, p.baseY, p.baseZ);
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [dummy, particles]);

  useFrame((_, delta) => {
    if (!meshRef.current || reducedMotion) return;
    elapsedRef.current += Math.min(delta, 0.05);
    const t = elapsedRef.current;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const offset = Math.sin(t * p.speed + p.phase) * 0.14;
      dummy.position.set(p.baseX, p.baseY + offset, p.baseZ);
      dummy.scale.setScalar(p.scale * (0.85 + Math.sin(t * 1.2 + p.phase) * 0.15));
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[null, null, count]}>
      <octahedronGeometry args={[0.035, 0]} />
      <meshBasicMaterial color={color} transparent opacity={0.65} />
    </instancedMesh>
  );
}

function NodeGeometry({ shape }) {
  switch (shape) {
    case 'octahedron':
      return <octahedronGeometry args={[0.24, 0]} />;
    case 'icosahedron':
      return <icosahedronGeometry args={[0.23, 0]} />;
    case 'dodecahedron':
      return <dodecahedronGeometry args={[0.22, 0]} />;
    case 'box':
    default:
      return <boxGeometry args={[0.32, 0.32, 0.32]} />;
  }
}

function SkillNode({
  node,
  color,
  palette,
  isSelected,
  onSelect,
  onHoverChange,
  reducedMotion
}) {
  const orbitRef = useRef();
  const nodeMeshRef = useRef();
  const haloRef = useRef();
  const elapsedRef = useRef(0);
  const [hovered, setHovered] = useState(false);

  const isHighlighted = hovered || isSelected;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!reducedMotion) {
      elapsedRef.current += dt;
    }
    const t = elapsedRef.current;
    const angle = reducedMotion ? node.phase : node.phase + t * node.speed;

    if (orbitRef.current) {
      orbitRef.current.position.set(
        Math.cos(angle) * node.radius,
        Math.sin(angle * 2) * 0.16,
        Math.sin(angle) * node.radius
      );
    }

    if (nodeMeshRef.current) {
      if (!reducedMotion) {
        nodeMeshRef.current.rotation.x += dt * 0.65;
        nodeMeshRef.current.rotation.y += dt * 0.9;
      }
      const targetScale = isHighlighted ? 1.32 : 1;
      const nextScale = THREE.MathUtils.lerp(
        nodeMeshRef.current.scale.x,
        targetScale,
        Math.min(1, dt * 10)
      );
      nodeMeshRef.current.scale.setScalar(nextScale);
    }

    if (haloRef.current) {
      if (!reducedMotion) {
        haloRef.current.rotation.z -= dt * 0.8;
      }
      const haloScale = isHighlighted ? 1.38 : 1;
      const nextHaloScale = THREE.MathUtils.lerp(
        haloRef.current.scale.x,
        haloScale,
        Math.min(1, dt * 10)
      );
      haloRef.current.scale.setScalar(nextHaloScale);
    }
  });

  return (
    <group rotation={[node.tiltX, 0, node.tiltZ]}>
      {/* Subtle orbital track */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[node.radius, 0.008, 8, 96]} />
        <meshBasicMaterial
          color={isHighlighted ? color : palette.ringColor}
          transparent
          opacity={isHighlighted ? 0.65 : 0.28}
        />
      </mesh>

      {/* Orbiting skill node */}
      <group ref={orbitRef}>
        {/* Generous transparent hit target for comfortable clicking in compact emblem */}
        <mesh
          onClick={(e) => {
            e.stopPropagation();
            onSelect(node.id);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHovered(true);
            onHoverChange(true);
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            setHovered(false);
            onHoverChange(false);
          }}
        >
          <sphereGeometry args={[0.42, 12, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        <mesh ref={nodeMeshRef}>
          <NodeGeometry shape={node.shape} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={isHighlighted ? 0.45 : 0.14}
            roughness={0.28}
            metalness={0.45}
          />
        </mesh>

        <mesh ref={haloRef} rotation={[Math.PI / 2.4, 0.3, 0]}>
          <torusGeometry args={[0.34, 0.014, 10, 40]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={isHighlighted ? 0.85 : 0.38}
          />
        </mesh>

        {isHighlighted && (
          <Html
            position={[0, 0.46, 0]}
            center
            style={{ pointerEvents: 'none', userSelect: 'none' }}
          >
            <div
              style={{
                padding: '3px 8px',
                borderRadius: '999px',
                border: `1px solid ${palette.pillBorder}`,
                background: palette.pillBg,
                color: palette.pillText,
                fontSize: '10px',
                fontWeight: 600,
                whiteSpace: 'nowrap',
                boxShadow: '0 6px 16px rgba(0, 0, 0, 0.2)',
                backdropFilter: 'blur(6px)'
              }}
            >
              <span>{node.label}</span>
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}

function PrepLoopCore({ palette, onCorePulse, onHoverChange, reducedMotion }) {
  const groupRef = useRef();
  const knotRef = useRef();
  const wireRef = useRef();
  const elapsedRef = useRef(0);
  const [hovered, setHovered] = useState(false);
  const pulseRef = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!reducedMotion) {
      elapsedRef.current += dt;
    }
    const t = elapsedRef.current;

    if (pulseRef.current > 0.001) {
      pulseRef.current = THREE.MathUtils.lerp(pulseRef.current, 0, Math.min(1, dt * 5));
    }

    if (groupRef.current) {
      const targetScale = (hovered ? 1.05 : 1) + pulseRef.current * 0.12;
      const nextScale = THREE.MathUtils.lerp(
        groupRef.current.scale.x,
        targetScale,
        Math.min(1, dt * 8)
      );
      groupRef.current.scale.setScalar(nextScale);

      if (!reducedMotion) {
        groupRef.current.position.y = Math.sin(t * 1.1) * 0.08;
      }
    }

    if (!reducedMotion) {
      if (knotRef.current) {
        knotRef.current.rotation.x += dt * 0.16;
        knotRef.current.rotation.y += dt * 0.28 + pulseRef.current * dt * 2.2;
      }
      if (wireRef.current) {
        wireRef.current.rotation.x = knotRef.current ? knotRef.current.rotation.x : 0;
        wireRef.current.rotation.y = knotRef.current ? knotRef.current.rotation.y : 0;
      }
    }
  });

  return (
    <group ref={groupRef}>
      {/* Primary geometric Prep Loop torus-knot */}
      <mesh
        ref={knotRef}
        onClick={(e) => {
          e.stopPropagation();
          pulseRef.current = 1;
          onCorePulse();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          onHoverChange(true);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHovered(false);
          onHoverChange(false);
        }}
      >
        <torusKnotGeometry args={[1.0, 0.3, 160, 28, 2, 3]} />
        <meshStandardMaterial
          color={palette.knotColor}
          emissive={palette.knotEmissive}
          emissiveIntensity={hovered ? 0.55 : 0.28}
          roughness={0.22}
          metalness={0.58}
        />
      </mesh>

      {/* Subtle architectural wireframe overlay */}
      <mesh ref={wireRef} scale={1.015}>
        <torusKnotGeometry args={[1.0, 0.305, 84, 14, 2, 3]} />
        <meshBasicMaterial
          color={palette.wireColor}
          wireframe
          transparent
          opacity={hovered ? 0.24 : 0.14}
        />
      </mesh>
    </group>
  );
}

function TouchSafeOrbitControls() {
  const gl = useThree((state) => state.gl);

  useEffect(() => {
    const domElement = gl?.domElement;
    if (!domElement) return undefined;

    // Allow vertical touch page scrolling while preserving pointer drag-to-orbit
    domElement.style.touchAction = 'pan-y';
    return () => {
      domElement.style.touchAction = '';
    };
  }, [gl]);

  return (
    <OrbitControls
      makeDefault
      enableZoom={false}
      enablePan={false}
      enableDamping
      dampingFactor={0.05}
      rotateSpeed={0.65}
    />
  );
}

function SceneDemandInvalidator({ selectedSkillId, isDark, frameloop }) {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    if (frameloop !== 'never') {
      invalidate();
    }
  }, [selectedSkillId, isDark, frameloop, invalidate]);

  return null;
}

function RenderTelemetry({ frameloop, isInView, isTabVisible, onRenderTick }) {
  useFrame(() => {
    onRenderTick();
  });

  useEffect(() => {
    if (typeof window !== 'undefined' && window.__prepLoopHero3DStats) {
      window.__prepLoopHero3DStats.frameloop = frameloop;
      window.__prepLoopHero3DStats.isInView = isInView;
      window.__prepLoopHero3DStats.isTabVisible = isTabVisible;
      window.__prepLoopHero3DStats.paused = frameloop === 'never';
    }
  }, [frameloop, isInView, isTabVisible]);

  return null;
}

function PrepLoopSceneContent({
  palette,
  selectedSkillId,
  onSelectSkill,
  onHoverChange,
  reducedMotion,
  isDark,
  frameloop,
  isInView,
  isTabVisible,
  onRenderTick
}) {
  return (
    <>
      <ambientLight intensity={palette.ambientIntensity} />
      <hemisphereLight
        args={[palette.keyLightColor, palette.knotEmissive, 0.45]}
      />
      <directionalLight
        position={[5, 6, 5]}
        intensity={1.35}
        color={palette.keyLightColor}
      />
      <pointLight
        position={[-4.5, -2.5, 3.5]}
        intensity={1.1}
        color={palette.rimLightColor}
      />
      <pointLight
        position={[3.5, -3, -4]}
        intensity={0.85}
        color={palette.fillLightColor}
      />

      <group scale={0.86}>
        <PrepLoopCore
          palette={palette}
          onCorePulse={() => onSelectSkill(null)}
          onHoverChange={onHoverChange}
          reducedMotion={reducedMotion}
        />

        {SKILL_NODES.map((node) => (
          <SkillNode
            key={node.id}
            node={node}
            color={palette.nodeColors[node.id]}
            palette={palette}
            isSelected={selectedSkillId === node.id}
            onSelect={onSelectSkill}
            onHoverChange={onHoverChange}
            reducedMotion={reducedMotion}
          />
        ))}

        <AmbientParticles color={palette.particleColor} reducedMotion={reducedMotion} />
      </group>

      <TouchSafeOrbitControls />
      <SceneDemandInvalidator
        selectedSkillId={selectedSkillId}
        isDark={isDark}
        frameloop={frameloop}
      />
      <RenderTelemetry
        frameloop={frameloop}
        isInView={isInView}
        isTabVisible={isTabVisible}
        onRenderTick={onRenderTick}
      />
    </>
  );
}

function WebGLFallback({ isDark, loading = false, activeSkill = null, palette }) {
  const bg = isDark ? 'var(--surface, #1B2521)' : 'var(--surface, #ffffff)';
  const border = activeSkill
    ? palette?.nodeColors?.[activeSkill.id] || 'var(--teal, #68C49A)'
    : isDark
      ? 'var(--line, #34433C)'
      : 'var(--line, #DCE1DB)';
  const ink = isDark ? 'var(--ink, #F1F5F2)' : 'var(--ink, #16211D)';
  const inkSoft = isDark ? 'var(--ink-soft, #AAB8B0)' : 'var(--ink-soft, #4B5750)';
  const tealSoft = isDark ? 'var(--teal-soft, #1E4033)' : 'var(--teal-soft, #DCEAE4)';
  const accentColor = activeSkill
    ? palette?.nodeColors?.[activeSkill.id] || 'var(--teal, #68C49A)'
    : isDark
      ? 'var(--teal, #68C49A)'
      : 'var(--teal, #2F6F5E)';

  return (
    <div
      className="hero-3d-fallback"
      role="region"
      aria-label={loading ? 'Loading 3D Prep Loop scene' : '3D Prep Loop static fallback'}
      style={{
        width: '100%',
        height: '100%',
        minHeight: 0,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        padding: '14px 12px',
        textAlign: 'center',
        borderRadius: '16px',
        border: `1px solid ${border}`,
        background: bg,
        color: inkSoft
      }}
    >
      <div
        aria-hidden="true"
        style={{
          width: '44px',
          height: '44px',
          borderRadius: '14px',
          background: tealSoft,
          color: accentColor,
          display: 'grid',
          placeItems: 'center',
          fontWeight: 700,
          fontSize: '18px',
          border: `1px solid ${accentColor}`
        }}
      >
        ∞
      </div>
      <div style={{ display: 'grid', gap: '3px' }}>
        <strong style={{ color: ink, fontSize: '12.5px', lineHeight: 1.25 }}>
          {loading
            ? 'Loading Prep Loop 3D...'
            : activeSkill
              ? activeSkill.label
              : 'Prep Loop Emblem'}
        </strong>
        <span style={{ fontSize: '11px', maxWidth: '184px', lineHeight: 1.35 }}>
          {loading
            ? 'Preparing WebGL loop...'
            : activeSkill
              ? activeSkill.detail
              : 'WebGL preview unavailable · Use pills'}
        </span>
      </div>
    </div>
  );
}

function detectWebGLSupport() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') ||
          canvas.getContext('webgl') ||
          canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

/**
 * Interactive 3D "Prep Loop" hero scene featuring a geometric torus-knot
 * and orbiting skill nodes, synced with LandingPage selection and theme.
 */
export default function HeroScene3D({
  className = '',
  style,
  selectedSkillId: controlledSkillId,
  onSkillSelect
}) {
  const { theme } = useApp();
  const isDark = theme === 'dark';
  const palette = useMemo(() => getThemePalette(isDark), [isDark]);

  const isControlled = controlledSkillId !== undefined;
  const [uncontrolledSkillId, setUncontrolledSkillId] = useState(null);
  const currentSkillId = isControlled ? controlledSkillId : uncontrolledSkillId;

  const rootRef = useRef(null);
  const renderStatsRef = useRef({
    renderCount: 0,
    lastFrameAt: 0
  });

  const [reducedMotion, setReducedMotion] = useState(false);
  const [webglAvailable, setWebglAvailable] = useState(() => detectWebGLSupport());
  const [isInView, setIsInView] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(() =>
    typeof document === 'undefined' ? true : !document.hidden
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mediaQuery.matches);

    const handleChange = (event) => setReducedMotion(event.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Pause rendering when hero canvas leaves viewport and resume when it returns
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsInView(entry.isIntersecting);
        }
      },
      { threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Pause rendering when browser tab is hidden
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const handleVisibility = () => {
      setIsTabVisible(!document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  const frameloop = !webglAvailable || !isInView || !isTabVisible
    ? 'never'
    : reducedMotion
      ? 'demand'
      : 'always';

  const handleRenderTick = useMemo(
    () => () => {
      renderStatsRef.current.renderCount += 1;
      renderStatsRef.current.lastFrameAt = performance.now();
      if (typeof window !== 'undefined') {
        window.__prepLoopHero3DStats = {
          ...(window.__prepLoopHero3DStats || {}),
          renderCount: renderStatsRef.current.renderCount,
          lastFrameAt: renderStatsRef.current.lastFrameAt,
          frameloop,
          isInView,
          isTabVisible,
          paused: frameloop === 'never'
        };
      }
      if (rootRef.current) {
        rootRef.current.dataset.renderCount = String(renderStatsRef.current.renderCount);
      }
    },
    [frameloop, isInView, isTabVisible]
  );

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.__prepLoopHero3DStats = {
        ...(window.__prepLoopHero3DStats || {}),
        renderCount: renderStatsRef.current.renderCount,
        lastFrameAt: renderStatsRef.current.lastFrameAt,
        frameloop,
        isInView,
        isTabVisible,
        paused: frameloop === 'never'
      };
    }
  }, [frameloop, isInView, isTabVisible]);

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  const handleHoverChange = (isHovering) => {
    document.body.style.cursor = isHovering ? 'pointer' : 'auto';
  };

  const handleSelectSkill = (idOrNull) => {
    const nextId =
      idOrNull === null
        ? null
        : currentSkillId === idOrNull
          ? null
          : idOrNull;

    if (!isControlled) {
      setUncontrolledSkillId(nextId);
    }
    if (onSkillSelect) {
      onSkillSelect(nextId);
    }
  };

  const activeSkill = useMemo(
    () => SKILL_NODES.find((item) => item.id === currentSkillId) || null,
    [currentSkillId]
  );

  const fallbackElement = (
    <WebGLFallback isDark={isDark} activeSkill={activeSkill} palette={palette} />
  );

  const renderState =
    frameloop === 'never' ? 'paused' : frameloop === 'demand' ? 'demand' : 'active';

  return (
    <div
      ref={rootRef}
      data-render-state={renderState}
      data-in-view={String(isInView)}
      className={`hero-3d-scene-root ${className}`.trim()}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 0,
        overflow: 'hidden',
        borderRadius: '16px',
        ...style
      }}
      aria-label="Interactive 3D Prep Loop scene. Drag to rotate or click an orbiting skill node."
    >
      {webglAvailable ? (
        <WebGLErrorBoundary fallback={fallbackElement}>
          <Suspense
            fallback={
              <WebGLFallback
                isDark={isDark}
                loading
                activeSkill={activeSkill}
                palette={palette}
              />
            }
          >
            <Canvas
              frameloop={frameloop}
              dpr={[1, 1.5]}
              camera={{ position: [0, 0.28, 7.0], fov: 44 }}
              gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
              fallback={fallbackElement}
              onCreated={({ gl }) => {
                if (!gl?.getContext()) {
                  setWebglAvailable(false);
                }
              }}
              onPointerMissed={() => handleSelectSkill(null)}
              style={{ width: '100%', height: '100%', display: 'block', touchAction: 'pan-y' }}
            >
              <Suspense fallback={<SceneLoader color={palette.knotColor} />}>
                <PrepLoopSceneContent
                  palette={palette}
                  selectedSkillId={currentSkillId}
                  onSelectSkill={handleSelectSkill}
                  onHoverChange={handleHoverChange}
                  reducedMotion={reducedMotion}
                  isDark={isDark}
                  frameloop={frameloop}
                  isInView={isInView}
                  isTabVisible={isTabVisible}
                  onRenderTick={handleRenderTick}
                />
              </Suspense>
            </Canvas>
          </Suspense>

          {/* Accessible DOM readout for keyboard/non-canvas visibility */}
          <div
            className="hero-3d-readout"
            style={{
              position: 'absolute',
              left: '8px',
              right: '8px',
              bottom: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              padding: '4px 8px',
              borderRadius: '999px',
              border: `1px solid ${palette.pillBorder}`,
              background: palette.pillBg,
              color: palette.pillText,
              fontSize: '10.5px',
              lineHeight: 1.2,
              pointerEvents: 'none',
              backdropFilter: 'blur(6px)'
            }}
          >
            <span
              aria-hidden="true"
              style={{
                width: '7px',
                height: '7px',
                flexShrink: 0,
                borderRadius: '50%',
                background: activeSkill
                  ? palette.nodeColors[activeSkill.id]
                  : palette.knotColor
              }}
            />
            <span
              style={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}
            >
              {activeSkill
                ? `${activeSkill.label} · ${activeSkill.detail}`
                : 'Drag to orbit · Click node'}
            </span>
          </div>
        </WebGLErrorBoundary>
      ) : (
        fallbackElement
      )}
    </div>
  );
}
