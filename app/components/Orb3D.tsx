"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useTheme } from "./ThemeProvider";
import { Glass, Glow, useGlowTexture, usePrefersReducedMotion } from "./Hero3D";

/* A glass knot for the closing slide. It turns slowly, follows the pointer, and spins
   faster as the visitor scrolls through Contact. */
function Knot({ still, dark }: { still: boolean; dark: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  const group = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const lastY = useRef(0);
  const spin = useRef(0);
  const page = useMemo(() => new THREE.Color(dark ? "#000000" : "#fbfbfd"), [dark]);
  const glow = useGlowTexture();

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove);
    lastY.current = window.scrollY;
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((_, delta) => {
    if (still || !ref.current || !group.current) return;
    const dy = window.scrollY - lastY.current;
    lastY.current = window.scrollY;
    spin.current = THREE.MathUtils.damp(spin.current, dy * 0.02, 4, delta);
    ref.current.rotation.x += delta * 0.15 + spin.current * 0.1;
    ref.current.rotation.y += delta * 0.22 + spin.current * 0.15;
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, pointer.current.x * 0.5, 3, delta);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, pointer.current.y * 0.3, 3, delta);
  });

  return (
    <>
      <ambientLight intensity={dark ? 0.4 : 0.8} />
      <directionalLight position={[3, 5, 5]} intensity={1.5} />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3} position={[0, 5, 2]} scale={[10, 2, 1]} />
        <Lightformer form="circle" intensity={2} position={[5, -1, 3]} rotation-y={-Math.PI / 2} scale={3} />
        <Lightformer form="rect" intensity={1.5} position={[-5, 1, 3]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} />
      </Environment>
      <Glow texture={glow} color="#2997ff" position={[-0.8, 0.3, -2.2]} size={4} still={still} speed={0.4} />
      <Glow texture={glow} color="#64d2ff" position={[1, -0.5, -2.4]} size={3.2} still={still} speed={0.3} />
      <Glow texture={glow} color="#a78bfa" position={[0.4, 1.1, -2.6]} size={2.2} still={still} speed={0.5} />
      <group ref={group}>
        <Float enabled={!still} speed={1.2} rotationIntensity={0.4} floatIntensity={0.8}>
          <mesh ref={ref}>
            <torusKnotGeometry args={[1, 0.32, 220, 40]} />
            <Glass thickness={0.7} page={page} />
          </mesh>
        </Float>
      </group>
    </>
  );
}

export default function Orb3D() {
  const { theme } = useTheme();
  const still = usePrefersReducedMotion();
  const wrapper = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!wrapper.current) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "200px" });
    io.observe(wrapper.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrapper} className="absolute inset-0">
      <Canvas
        camera={{ position: [0, 0, 7.6], fov: 40 }}
        dpr={[1, 1.75]}
        frameloop={still ? "demand" : visible ? "always" : "never"}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
        style={{ pointerEvents: "none" }}
      >
        <Suspense fallback={null}>
          <Knot still={still} dark={theme === "dark"} />
        </Suspense>
      </Canvas>
    </div>
  );
}
