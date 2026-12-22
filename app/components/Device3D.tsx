"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import type { MotionValue } from "framer-motion";
import * as THREE from "three";
import { PHONE_H, PHONE_W, drawApi, drawApp, drawChat, drawSchema } from "./PhoneScreens";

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

/** A phone screen canvas that a draw function repaints every `every` seconds. */
function useScreen(draw: (ctx: CanvasRenderingContext2D, t: number) => void, every: number, still: boolean) {
  const { canvas, texture } = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = PHONE_W;
    canvas.height = PHONE_H;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return { canvas, texture };
  }, []);
  const last = useRef(-1);
  const drawRef = useRef(draw);
  drawRef.current = draw;
  const paint = (t: number) => {
    drawRef.current(canvas.getContext("2d")!, t);
    texture.needsUpdate = true;
  };
  useEffect(() => {
    paint(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const tick = (t: number, force = false) => {
    if (!force && (still || t - last.current < every)) return;
    last.current = t;
    paint(t);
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

type PhoneMode = "chat" | "app" | "steps";

/** The phone's body and screen. Where it sits is up to the caller. */
function PhoneBody({ texture }: { texture: THREE.Texture }) {
  return (
    <>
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
    </>
  );
}

function usePointer() {
  const pointer = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  return pointer;
}

/**
 * A floating phone. In "steps" mode the screen follows the scroll: data model, then API,
 * then the finished app, and the phone turns a little at each step.
 */
function Phone({ still, mode, progress }: { still: boolean; mode: PhoneMode; progress?: MotionValue<number> }) {
  const root = useRef<THREE.Group>(null);
  const pointer = usePointer();
  const shadow = useShadowTexture();
  const chatStep = useRef(still ? 4 : 0);
  const stepRef = useRef(0);

  const draw = (ctx: CanvasRenderingContext2D, t: number) => {
    if (mode === "chat") drawChat(ctx, chatStep.current);
    else if (mode === "app") drawApp(ctx, t);
    else [drawSchema, drawApi, drawApp][stepRef.current](ctx, t);
  };
  const { texture, tick } = useScreen(draw, mode === "chat" ? 1.3 : 0.06, still);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (mode === "chat" && !still && t > 0.5) {
      // Advance the chat once per redraw interval.
      const next = Math.floor(t / 1.3) % 7;
      if (next !== chatStep.current) chatStep.current = next;
    }
    let force = false;
    if (mode === "steps") {
      const p = progress?.get() ?? 0;
      const step = p < 0.36 ? 0 : p < 0.68 ? 1 : 2;
      if (step !== stepRef.current) {
        stepRef.current = step;
        force = true;
      }
    }
    tick(t, force);
    if (!root.current || still) return;
    const turn = mode === "steps" ? [-0.4, 0.35, -0.15][stepRef.current] : -0.35;
    root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, turn + pointer.current.x * 0.3, 3, delta);
    root.current.rotation.x = THREE.MathUtils.damp(root.current.rotation.x, 0.08 + pointer.current.y * 0.15, 3, delta);
    root.current.rotation.z = Math.sin(t * 0.6) * 0.04;
    root.current.position.y = Math.sin(t * 0.9) * 0.08;
  });

  return (
    <group ref={root} rotation={[0.08, -0.35, 0]}>
      <PhoneBody texture={texture} />
      <mesh position={[0, -1.9, -0.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.4, 1.2]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}

/**
 * The phone that joins the laptop in the hero. It slides in from the right once the laptop
 * has turned to face the visitor, and stands in front of the laptop's right corner.
 */
function HeroPhone({ still, progress }: { still: boolean; progress?: MotionValue<number> }) {
  const root = useRef<THREE.Group>(null);
  const { viewport } = useThree();
  const { texture, tick } = useScreen((ctx, t) => drawApp(ctx, t), 0.06, still);
  useFrame((state, delta) => {
    tick(state.clock.elapsedTime);
    if (!root.current) return;
    const p = progress?.get() ?? 0;
    const k = THREE.MathUtils.clamp((p - 0.4) / 0.35, 0, 1);
    const big = Math.min(1.45, (viewport.width * 0.72) / 3.4, (viewport.height * 0.62) / 3.2);
    const wide = viewport.aspect > 1.1;
    const endX = wide ? big * 2.05 : big * 1.1;
    const x = THREE.MathUtils.lerp(viewport.width * 0.7, endX, k);
    root.current.position.x = THREE.MathUtils.damp(root.current.position.x, x, 5, delta);
    root.current.position.y = -0.45 + (still ? 0 : Math.sin(state.clock.elapsedTime * 0.9) * 0.05);
    root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, THREE.MathUtils.lerp(-1.2, -0.45, k), 4, delta);
    root.current.scale.setScalar(big * 0.52);
    root.current.visible = k > 0.001;
  });
  return (
    <group ref={root} position={[viewport.width, -0.55, 1]} rotation={[0.05, -1.2, 0.04]}>
      <PhoneBody texture={texture} />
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
      <HeroPhone still={still} progress={progress} />
    </Stage>
  );
}

export function PhoneScene({ mode = "chat", progress }: { mode?: PhoneMode; progress?: MotionValue<number> }) {
  const still = usePrefersReducedMotion();
  return (
    <Stage camera={[0, 0, 6]} still={still}>
      <Phone still={still} mode={mode} progress={progress} />
    </Stage>
  );
}
