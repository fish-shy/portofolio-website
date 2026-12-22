"use client";

import { useEffect, useMemo, useRef } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * A slowly turning globe of tools. Each name sits on a point of a sphere and is projected
 * every frame, so names in front are large and sharp and names behind are small and faint.
 * Dragging spins it; scrolling nudges it. Reduced motion shows it still.
 */
export default function SkillGlobe({ core, rest }: { core: string[]; rest: string[] }) {
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const nodes = useRef<(HTMLLIElement | null)[]>([]);
  const items = useMemo(() => [...core.map((t) => ({ t, core: true })), ...rest.map((t) => ({ t, core: false }))], [core, rest]);

  // Even spread over the sphere (Fibonacci lattice).
  const points = useMemo(() => {
    const n = items.length;
    const golden = Math.PI * (3 - Math.sqrt(5));
    return items.map((_, i) => {
      const y = 1 - (i / (n - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const a = golden * i;
      return [Math.cos(a) * r, y, Math.sin(a) * r] as const;
    });
  }, [items]);

  useEffect(() => {
    let rotY = 0.4;
    let rotX = -0.25;
    let velY = reduce ? 0 : 0.0035;
    let velX = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let lastScroll = window.scrollY;
    let raf = 0;

    const draw = () => {
      const el = box.current;
      if (!el) return;
      const R = Math.min(el.clientWidth, el.clientHeight) * 0.42;
      const cy = Math.cos(rotY), sy = Math.sin(rotY), cx = Math.cos(rotX), sx = Math.sin(rotX);
      points.forEach(([x, y, z], i) => {
        const node = nodes.current[i];
        if (!node) return;
        const x1 = x * cy + z * sy;
        const z1 = -x * sy + z * cy;
        const y2 = y * cx - z1 * sx;
        const z2 = y * sx + z1 * cx;
        const depth = (z2 + 1) / 2; // 0 back, 1 front
        const scale = 0.5 + depth * 0.6;
        node.style.transform = `translate(-50%, -50%) translate3d(${x1 * R}px, ${y2 * R}px, 0) scale(${scale})`;
        node.style.opacity = String(0.18 + depth * 0.82);
        node.style.zIndex = String(Math.round(depth * 100));
        node.style.filter = depth < 0.35 ? `blur(${(0.35 - depth) * 4}px)` : "none";
      });
    };

    const tick = () => {
      if (!dragging) {
        const ds = window.scrollY - lastScroll;
        lastScroll = window.scrollY;
        if (!reduce) velY += ds * 0.00004;
        velY += ((reduce ? 0 : 0.0035) - velY) * 0.03;
        velX *= 0.95;
      }
      rotY += velY;
      rotX = Math.max(-1.1, Math.min(1.1, rotX + velX));
      draw();
      raf = requestAnimationFrame(tick);
    };

    const el = box.current!;
    const down = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      velY = (e.clientX - lastX) * 0.006;
      velX = (e.clientY - lastY) * -0.004;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const up = () => (dragging = false);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);

    draw();
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [points, reduce]);

  return (
    <div
      ref={box}
      className="relative mx-auto aspect-square w-full max-w-[560px] cursor-grab touch-pan-y select-none active:cursor-grabbing"
      aria-label="Tools I use, shown as a turning globe"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[12%] rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--accent)_20%,transparent),transparent)]"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-[8%] rounded-full border border-line opacity-60" />
      <ul className="absolute inset-0">
        {items.map((it, i) => (
          <li
            key={it.t}
            ref={(n) => {
              nodes.current[i] = n;
            }}
            className={`absolute left-1/2 top-1/2 whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] will-change-transform sm:px-3.5 sm:py-1.5 sm:text-[14px] md:text-[15px] ${
              it.core ? "bg-ink font-semibold text-paper" : "border border-line bg-surface text-ink"
            }`}
          >
            {it.t}
          </li>
        ))}
      </ul>
    </div>
  );
}
