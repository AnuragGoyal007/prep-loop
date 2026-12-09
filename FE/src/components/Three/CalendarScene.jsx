import { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { RoundedBox, useGLTF } from '@react-three/drei';
import { CanvasTexture, SRGBColorSpace } from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { calendarBreakpoints, calendarScrollRange } from '../calendarScroll';

gsap.registerPlugin(ScrollTrigger);
const ink = '#244332';
const brass = '#cf9a43';
const pitch = 1.04;
const dayPosition = day => (day - 3) * pitch;

// Print the face directly onto the geometry so its lettering follows the paper.
function printTexture(draw, width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function printQuestion(ctx, w, h) {
  ctx.fillStyle = '#fff7df';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = ink;
  ctx.fillRect(0, 0, 18, h);
  ctx.font = 'bold 29px monospace';
  ctx.fillText('ARRAYS', 64, 67);
  ctx.textAlign = 'right';
  ctx.fillText('№ 001', w - 55, 67);
  ctx.textAlign = 'left';
  ctx.fillRect(60, 85, w - 115, 3);
  ctx.font = 'bold 122px Georgia';
  ctx.fillText('Two Sum', 55, 226);
  ctx.font = 'bold 45px monospace';
  ['2', '7', '11', '15'].forEach((number, index) => {
    const x = 62 + index * 125;
    ctx.fillStyle = index < 2 ? '#e6bf6d' : '#e8e4d3';
    ctx.fillRect(x, 277, 112, 82);
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.fillText(number, x + 56, 332);
  });
  ctx.textAlign = 'left';
  ctx.font = '36px Georgia';
  ctx.fillText('target = 9', 595, 332);
}

function printTile(ctx, day) {
  ctx.fillStyle = '#ede7d4';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.font = 'bold 35px monospace';
  ctx.fillText(day ? 'DAY' : 'TODAY', 128, 57);
  ctx.font = 'bold 126px Georgia';
  ctx.fillText(String(day).padStart(2, '0'), 128, 194);
}

function Block({ size, at, color, radius = 0.04, metalness = 0 }) {
  return (
    <RoundedBox args={size} position={at} radius={radius} smoothness={2} castShadow receiveShadow>
      <meshStandardMaterial color={color} metalness={metalness} roughness={0.65} />
    </RoundedBox>
  );
}

function CardBackLogo() {
  const { scene } = useGLTF('/prep-loop.glb');
  return <primitive object={scene} position={[0, 0, -0.20]} rotation-y={Math.PI} scale={0.62} />;
}

function CalendarModel({ day, paused, onReady }) {
  const carriage = useRef(null);
  const card = useRef(null);
  const keys = useRef([]);
  const jump = useRef(null);
  const { camera, size, invalidate, gl } = useThree();
  const [prints] = useState(() => ({
    question: printTexture(printQuestion, 928, 408),
    tiles: Array.from({ length: 7 }, (_, i) => printTexture(ctx => printTile(ctx, i), 256, 256))
  }));
  useEffect(() => () => {
    prints.question.dispose();
    prints.tiles.forEach(texture => texture.dispose());
  }, [prints]);

  useLayoutEffect(() => {
    const framing = Math.min(size.width / 10.6, size.height / 5.9);
    const rest = { angle: 0.36, elevation: 6.2, scale: 1 };
    const pose = { ...rest };
    const aim = () => {
      camera.zoom = framing * pose.scale;
      camera.updateProjectionMatrix();
      camera.position.set(11 * Math.sin(pose.angle), pose.elevation, 11 * Math.cos(pose.angle));
      camera.lookAt(0, 1.05, 0);
      invalidate();
    };
    aim();
    const mm = gsap.matchMedia();
    mm.add(calendarBreakpoints, ({ conditions }) => {
      if (!conditions.motion) return;
      const stage = gl.domElement.closest('.review-calendar-stage');
      const sweep = gsap.timeline({
        defaults: { ease: 'sine.inOut' }, onUpdate: aim,
        scrollTrigger: { ...calendarScrollRange(stage, conditions.wide), scrub: 0.35 }
      });
      sweep.to(pose, { angle: 0.04, elevation: 4.1, scale: 1.02 })
        .to(pose, { angle: -0.42, elevation: 9.5, scale: 0.98 });
      return () => { Object.assign(pose, rest); aim(); };
    });
    return () => mm.revert();
  }, [camera, size.width, size.height, gl, invalidate]);

  useLayoutEffect(() => {
    const piece = carriage.current;
    const start = piece.position.x;
    const end = dayPosition(day);
    const direction = Math.sign(end - start);
    const longJump = Math.abs(end - start) > pitch * 2;
    const paper = card.current;
    const mm = gsap.matchMedia();
    mm.add({ reduce: '(prefers-reduced-motion: reduce)', animate: '(prefers-reduced-motion: no-preference)' }, context => {
      if (context.conditions.reduce || start === end) {
        piece.position.set(end, 0, 0);
        paper.rotation.set(-0.17, 0, -0.03);
        invalidate();
        return;
      }
      const tl = gsap.timeline({ onUpdate: () => invalidate() });
      jump.current = tl;
      tl.fromTo(piece.position, { x: start }, { x: start - direction * 0.16, duration: 0.10 })
        .to(piece.position, { x: end, duration: 0.50, ease: 'power3.inOut' })
        .fromTo(piece.position, { y: 0 }, { y: longJump ? 1.25 : 0.68, duration: 0.22, ease: 'power2.out' }, 0.10)
        .to(piece.position, { y: 0, duration: 0.28, ease: 'power2.in' }, 0.32)
        .fromTo(paper.rotation, { y: 0 }, {
          y: direction * Math.PI * 2, duration: 0.50, ease: 'power2.inOut'
        }, 0.10)
        .fromTo(paper.rotation, { z: -0.03 }, { z: direction * 0.24, duration: 0.12 }, 0)
        .to(paper.rotation, { z: -direction * 0.17, duration: 0.37 }, 0.12)
        .to(paper.rotation, { z: -0.03, duration: 0.29, ease: 'back.out(2)' }, 0.49);

      // The destination key recoils first; the impact travels to its neighbours.
      keys.current.forEach((key, index) => {
        const impact = 0.60 + Math.abs(day - index) * 0.045;
        tl.fromTo(key.position, { y: 0.38 }, {
          y: index === day ? 0.29 : 0.51, duration: 0.09, ease: 'power1.out'
        }, impact).to(key.position, { y: 0.38, duration: 0.22, ease: 'back.out(2)' }, impact + 0.09);
      });
      // Context cleanup restores transforms; preserve the reached stop for the next jump.
      return () => {
        piece.position.set(end, 0, 0);
        jump.current = null;
      };
    });
    return () => mm.revert();
  }, [day, invalidate]);

  useLayoutEffect(() => {
    jump.current?.paused(paused);
  }, [day, paused]);

  return (
    <>
      <ambientLight intensity={1.7} />
      <directionalLight position={[-3, 8, 5]} intensity={2.8} castShadow shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={5} shadow-camera-bottom={-5}
        shadow-normalBias={0.018} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position-y={-0.12} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <shadowMaterial transparent opacity={0.18} />
      </mesh>
      <Block size={[7.96, 0.34, 2.48]} at={[0, 0.10, 0.04]} color={ink} radius={0.12} />
      <Block size={[7.68, 0.09, 2.23]} at={[0, 0.30, 0.04]} color="#46664c" />
      <Block size={[7.38, 0.06, 0.12]} at={[0, 0.39, -0.73]} color={brass} metalness={0.55} />
      {prints.tiles.map((texture, index) => (
        <group key={index} ref={el => { keys.current[index] = el; }} position={[dayPosition(index), 0.38, 0.48]}>
          <Block size={[0.98, 0.17, 1.13]} at={[0, 0, 0]} color="#e5dec9" />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position-y={0.087} receiveShadow>
            <planeGeometry args={[0.89, 1.03]} />
            <meshBasicMaterial map={texture} toneMapped={false} />
          </mesh>
        </group>
      ))}
      <group ref={carriage} position-x={dayPosition(0)}>
        <Block size={[0.78, 0.19, 0.72]} at={[0, 0.48, -0.61]} color={brass} metalness={0.4} />
        <Block size={[0.58, 0.06, 0.14]} at={[0, 0.51, 0.01]} color={brass} />
        <group ref={card} position={[0, 1.38, -0.64]} rotation={[-0.17, 0, -0.03]}>
          <Block size={[3.60, 1.68, 0.12]} at={[0.025, -0.025, -0.09]} color="#4d6551" />
          <Suspense fallback={null}><CardBackLogo /></Suspense>
          <Block size={[3.56, 1.6, 0.055]} at={[0, 0, 0]} color="#f3e8c9" radius={0.022} />
          <mesh position-z={0.03} onAfterRender={onReady}>
            <planeGeometry args={[3.51, 1.55]} />
            <meshBasicMaterial map={prints.question} toneMapped={false} />
          </mesh>
          <Block size={[0.45, 0.16, 0.11]} at={[1.32, 0.79, 0]} color={brass} metalness={0.65} />
        </group>
      </group>
    </>
  );
}

export default function CalendarScene({ day, paused, fallback, onReady }) {
  return (
    <Canvas orthographic shadows frameloop="demand" dpr={[1, 1.6]} fallback={fallback}
      gl={{ antialias: true, alpha: true }} camera={{ near: 0.1, far: 80 }}>
      <CalendarModel day={day} paused={paused} onReady={onReady} />
    </Canvas>
  );
}
