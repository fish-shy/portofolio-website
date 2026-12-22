"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import type { MotionValue } from "framer-motion";
import * as THREE from "three";

/*
 * Light 3D devices built from simple shapes, with a live screen drawn to a 2D canvas.
 * Plain standard materials only: no transmission or post-processing, so it stays smooth
 * on laptops and phones. Each canvas stops rendering when it is off screen.
 */

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

type Token = [string, string];

// The code the laptop types out, as [text, colour] pieces per line.
const C = { kw: "#ff7ab2", fn: "#6bdfff", str: "#fc6a5d", ty: "#d0a8ff", tx: "#e6e6e6", cm: "#7f8c98", num: "#d9c97c" };
const CODE: Token[][] = [
  [["// hafiz.dev — from the schema to the screen", C.cm]],
  [["import", C.kw], [" { prisma } ", C.tx], ["from", C.kw], [' "./db"', C.str]],
  [],
  [["export async function", C.kw], [" getProjects", C.fn], ["() {", C.tx]],
  [["  const", C.kw], [" projects = ", C.tx], ["await", C.kw], [" prisma.project.", C.tx], ["findMany", C.fn], ["({", C.tx]],
  [["    where", C.tx], [": { shipped: ", C.tx], ["true", C.kw], [" },", C.tx]],
  [["    orderBy", C.tx], [": { year: ", C.tx], ['"desc"', C.str], [" },", C.tx]],
  [["  });", C.tx]],
  [["  return", C.kw], [" projects.", C.tx], ["map", C.fn], ["(toCard);", C.tx]],
  [["}", C.tx]],
  [],
  [["type", C.kw], [" Stack", C.ty], [" = [", C.tx], ['"Next.js"', C.str], [", ", C.tx], ['"Flutter"', C.str], [", ", C.tx], ['"Node"', C.str], ["];", C.tx]],
  [],
  [["const", C.kw], [" hafiz", C.tx], [" = {", C.tx]],
  [["  role", C.tx], [": ", C.tx], ['"Software Engineer"', C.str], [",", C.tx]],
  [["  based", C.tx], [": ", C.tx], ['"Banjarmasin, ID"', C.str], [",", C.tx]],
  [["  gpa", C.tx], [": ", C.tx], ["3.71", C.num], [",", C.tx]],
  [["  available", C.tx], [": ", C.tx], ["true", C.kw], [",", C.tx]],
  [["};", C.tx]],
];

/** A code editor drawn onto a canvas, typing itself out line by line and looping. */
function useCodeScreen(still: boolean) {
  const { canvas, texture } = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 660;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return { canvas, texture };
  }, []);

  const typed = useRef(still ? Infinity : 120);
  const last = useRef(0);

  const draw = (chars: number, cursorOn: boolean) => {
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#1e1f24";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Title bar with the three window dots and a tab.
    ctx.fillStyle = "#2a2b31";
    ctx.fillRect(0, 0, canvas.width, 48);
    ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(28 + i * 26, 24, 8, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = "#1e1f24";
    ctx.fillRect(120, 8, 190, 40);
    ctx.fillStyle = "#cfd3da";
    ctx.font = "500 18px ui-monospace, Menlo, Consolas, monospace";
    ctx.fillText("projects.ts", 142, 34);

    ctx.font = "24px ui-monospace, Menlo, Consolas, monospace";
    let left = chars;
    let cx = 0;
    let cy = 0;
    CODE.forEach((line, i) => {
      const y = 92 + i * 30;
      ctx.fillStyle = "#4b5059";
      ctx.fillText(String(i + 1).padStart(2, " "), 20, y);
      let x = 72;
      for (const [text, color] of line) {
        if (left <= 0) break;
        const part = text.slice(0, left);
        left -= part.length;
        ctx.fillStyle = color;
        ctx.fillText(part, x, y);
        x += ctx.measureText(part).width;
      }
      if (left > 0 || (left === 0 && cx === 0)) {
        cx = x;
        cy = y;
      }
      left -= 1; // the line break
    });
    if (cursorOn) {
      ctx.fillStyle = "#6bdfff";
      ctx.fillRect(cx + 2, cy - 20, 11, 26);
    }
    texture.needsUpdate = true;
  };

  const total = CODE.reduce((n, l) => n + l.reduce((m, [t]) => m + t.length, 0) + 1, 0);

  useEffect(() => {
    draw(still ? total : 0, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still]);

  // Redraw at about 25 frames a second; typing pauses at the end before it starts over.
  const tick = (t: number) => {
    if (still || t - last.current < 0.04) return;
    last.current = t;
    typed.current += 2;
    if (typed.current > total + 120) typed.current = 40;
    draw(Math.min(typed.current, total), Math.floor(t * 2) % 2 === 0);
  };

  return { texture, tick };
}

/** A chat screen for the phone: a client's message to Hafiz types itself and is answered. */
function usePhoneScreen(still: boolean) {
  const { canvas, texture } = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 480;
    canvas.height = 1000;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return { canvas, texture };
  }, []);
  const step = useRef(still ? 999 : 0);
  const last = useRef(0);

  const bubbles: { me: boolean; text: string[] }[] = [
    { me: false, text: ["Hi Hafiz! We need a web", "app and a mobile app."] },
    { me: true, text: ["Sounds great. What's", "the timeline?"] },
    { me: false, text: ["Launch in 8 weeks.", "Can you build both?"] },
    { me: true, text: ["Yes. Schema to screen.", "Let's talk this week."] },
  ];

  const draw = (shown: number) => {
    const ctx = canvas.getContext("2d")!;
    const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
    g.addColorStop(0, "#f5f7fb");
    g.addColorStop(1, "#e9eef7");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#1d1d1f";
    ctx.font = "600 26px system-ui, sans-serif";
    ctx.fillText("9:41", 40, 64);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 96, canvas.width, 96);
    ctx.fillStyle = "#0066cc";
    ctx.beginPath();
    ctx.arc(70, 144, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "700 26px system-ui, sans-serif";
    ctx.fillText("h", 61, 153);
    ctx.fillStyle = "#1d1d1f";
    ctx.font = "600 26px system-ui, sans-serif";
    ctx.fillText("Hafiz", 112, 140);
    ctx.fillStyle = "#28a745";
    ctx.font = "20px system-ui, sans-serif";
    ctx.fillText("● online", 112, 168);

    let y = 240;
    bubbles.slice(0, shown).forEach((b) => {
      const h = 40 + b.text.length * 34;
      const w = 330;
      const x = b.me ? canvas.width - w - 28 : 28;
      ctx.fillStyle = b.me ? "#0066cc" : "#ffffff";
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 26);
      ctx.fill();
      ctx.fillStyle = b.me ? "#ffffff" : "#1d1d1f";
      ctx.font = "26px system-ui, sans-serif";
      b.text.forEach((line, i) => ctx.fillText(line, x + 24, y + 44 + i * 34));
      y += h + 22;
    });
    if (shown < bubbles.length) {
      // Typing dots for the next message.
      const me = bubbles[shown].me;
      const x = me ? canvas.width - 120 : 28;
      ctx.fillStyle = me ? "#0066cc" : "#ffffff";
      ctx.beginPath();
      ctx.roundRect(x, y, 92, 56, 28);
      ctx.fill();
      ctx.fillStyle = me ? "#ffffff" : "#8e8e93";
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(x + 26 + i * 20, y + 28, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, canvas.height - 110, canvas.width, 110);
    ctx.strokeStyle = "#d2d2d7";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(28, canvas.height - 88, canvas.width - 56, 60, 30);
    ctx.stroke();
    ctx.fillStyle = "#8e8e93";
    ctx.font = "24px system-ui, sans-serif";
    ctx.fillText("Message", 56, canvas.height - 49);
    texture.needsUpdate = true;
  };

  useEffect(() => {
    draw(still ? bubbles.length : 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still]);

  const tick = (t: number) => {
    if (still || t - last.current < 1.3) return;
    last.current = t;
    step.current = (step.current + 1) % (bubbles.length + 3);
    draw(Math.min(step.current, bubbles.length));
  };
  return { texture, tick };
}

/** A soft dark shadow under the device, drawn once. */
function useShadowTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(0,0,0,0.55)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
}

function Lights() {
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 6, 4]} intensity={1.6} />
      <directionalLight position={[-4, 2, -2]} intensity={0.6} color="#9cc8ff" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.5} position={[0, 5, 3]} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[-5, 1, 2]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[5, 1, 2]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} />
      </Environment>
    </>
  );
}

const shell = { color: "#dfe2e7", metalness: 0.55, roughness: 0.35 };

/** Keyboard keys drawn once onto a canvas, so the deck reads as a real laptop. */
function useKeysTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 384;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#c4c8ce";
    ctx.fillRect(0, 0, c.width, c.height);
    const rows = [14, 14, 13, 12, 9];
    rows.forEach((n, r) => {
      const gap = 8;
      const w = (c.width - gap * (n + 1)) / n;
      for (let i = 0; i < n; i++) {
        const isSpace = r === 4 && i === 4;
        if (r === 4 && i > 4 && i < 7) continue;
        const kw = isSpace ? w * 3 + gap * 2 : w;
        ctx.fillStyle = "#1c1d21";
        ctx.beginPath();
        ctx.roundRect(gap + i * (w + gap), 10 + r * 74, kw, 62, 8);
        ctx.fill();
      }
    });
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
}

function Laptop({ still, progress }: { still: boolean; progress?: MotionValue<number> }) {
  const { viewport } = useThree();
  const keys = useKeysTexture();
  const root = useRef<THREE.Group>(null);
  const lid = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const opened = useRef(still ? 1 : 0);
  const { texture, tick } = useCodeScreen(still);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((state, delta) => {
    tick(state.clock.elapsedTime);
    if (!root.current || !lid.current) return;
    const p = progress?.get() ?? 0;
    // The lid swings open once on load.
    opened.current = still ? 1 : THREE.MathUtils.damp(opened.current, 1, 2.2, delta);
    lid.current.rotation.x = THREE.MathUtils.lerp(Math.PI / 2 - 0.02, -0.22, opened.current);
    // Scrolling turns the laptop to face you, slides it to the centre and brings it forward.
    // Wide screens start it on the right; narrow screens start it low, under the words.
    const wide = viewport.aspect > 1.1;
    const k = Math.min(p * 1.6, 1);
    const fit = Math.min(1, (viewport.width * (wide ? 0.36 : 0.66)) / 3.4);
    const big = Math.min(1.45, (viewport.width * 0.72) / 3.4, (viewport.height * 0.62) / 3.2);
    const startX = wide ? viewport.width * 0.21 : 0;
    const startY = wide ? -0.55 : -viewport.height * 0.36;
    const targetY = THREE.MathUtils.lerp(wide ? -0.55 : -0.35, 0, k) + (still ? 0 : pointer.current.x * 0.18);
    const targetX = THREE.MathUtils.lerp(0.35, 0.1, k) + (still ? 0 : pointer.current.y * 0.08);
    root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, targetY, 4, delta);
    root.current.rotation.x = THREE.MathUtils.damp(root.current.rotation.x, targetX, 4, delta);
    root.current.scale.setScalar(THREE.MathUtils.damp(root.current.scale.x, THREE.MathUtils.lerp(fit, big, k), 4, delta));
    const bob = still ? 0 : Math.sin(state.clock.elapsedTime * 0.8) * 0.04;
    root.current.position.x = THREE.MathUtils.damp(root.current.position.x, THREE.MathUtils.lerp(startX, 0, k), 4, delta);
    root.current.position.y = THREE.MathUtils.damp(root.current.position.y, THREE.MathUtils.lerp(startY, -0.35, k) + bob, 4, delta);
  });

  return (
    <group ref={root} position={[0, -0.35, 0]} scale={0.8}>
      {/* Base */}
      <RoundedBox args={[3.2, 0.1, 2.2]} radius={0.05} smoothness={4} position={[0, 0, 0]}>
        <meshStandardMaterial {...shell} />
      </RoundedBox>
      {/* Keyboard well and trackpad */}
      <mesh position={[0, 0.052, -0.3]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.8, 1.05]} />
        <meshStandardMaterial map={keys} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.052, 0.68]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.1, 0.62]} />
        <meshStandardMaterial color="#b4b8bf" metalness={0.6} roughness={0.25} />
      </mesh>
      {/* Lid, hinged on the back edge */}
      <group ref={lid} position={[0, 0.05, -1.08]}>
        <RoundedBox args={[3.2, 2.1, 0.06]} radius={0.04} smoothness={4} position={[0, 1.05, 0]}>
          <meshStandardMaterial {...shell} />
        </RoundedBox>
        <mesh position={[0, 1.05, 0.032]}>
          <planeGeometry args={[3.12, 2.02]} />
          <meshBasicMaterial color="#0b0b0d" />
        </mesh>
        <mesh position={[0, 1.08, 0.034]}>
          <planeGeometry args={[2.96, 1.9]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

function Phone({ still }: { still: boolean }) {
  const root = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const { texture, tick } = usePhoneScreen(still);
  const shadow = useShadowTexture();

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((state, delta) => {
    tick(state.clock.elapsedTime);
    if (!root.current || still) return;
    const t = state.clock.elapsedTime;
    root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, -0.35 + pointer.current.x * 0.35, 3, delta);
    root.current.rotation.x = THREE.MathUtils.damp(root.current.rotation.x, 0.08 + pointer.current.y * 0.15, 3, delta);
    root.current.rotation.z = Math.sin(t * 0.6) * 0.04;
    root.current.position.y = Math.sin(t * 0.9) * 0.08;
  });

  return (
    <group ref={root} rotation={[0.08, -0.35, 0]}>
      <RoundedBox args={[1.5, 3.05, 0.16]} radius={0.2} smoothness={6}>
        <meshStandardMaterial color="#2b2d33" metalness={0.8} roughness={0.3} />
      </RoundedBox>
      <mesh position={[0, 0, 0.082]}>
        <planeGeometry args={[1.38, 2.93]} />
        <meshBasicMaterial color="#000" />
      </mesh>
      <mesh position={[0, 0, 0.084]}>
        <planeGeometry args={[1.3, 2.84]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      <mesh position={[0, 1.27, 0.086]}>
        <planeGeometry args={[0.38, 0.1]} />
        <meshBasicMaterial color="#000" />
      </mesh>
      <mesh position={[0, -1.9, -0.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.4, 1.2]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}

function Stage({ children, camera, still }: { children: React.ReactNode; camera: [number, number, number]; still: boolean }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!wrapper.current) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    io.observe(wrapper.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={wrapper} className="absolute inset-0">
      <Canvas
        camera={{ position: camera, fov: 35 }}
        dpr={[1, 1.5]}
        frameloop={visible ? (still ? "demand" : "always") : "never"}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl, camera }) => {
          gl.setClearColor(0x000000, 0);
          camera.lookAt(0, 0, 0);
        }}
        style={{ pointerEvents: "none" }}
      >
        <Suspense fallback={null}>
          <Lights />
          {children}
        </Suspense>
      </Canvas>
    </div>
  );
}

export function LaptopScene({ progress }: { progress?: MotionValue<number> }) {
  const still = usePrefersReducedMotion();
  return (
    <Stage camera={[0, 1.4, 8]} still={still}>
      <Laptop still={still} progress={progress} />
    </Stage>
  );
}

export function PhoneScene() {
  const still = usePrefersReducedMotion();
  return (
    <Stage camera={[0, 0, 6]} still={still}>
      <Phone still={still} />
    </Stage>
  );
}
