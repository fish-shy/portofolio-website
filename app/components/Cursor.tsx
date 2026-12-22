"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

/**
 * A soft ring that trails the mouse and swells over anything clickable. Only on devices
 * with a fine pointer that can hover; the system cursor stays visible underneath.
 */
export default function Cursor() {
  const reduce = useReducedMotion();
  const [on, setOn] = useState(false);
  const [hot, setHot] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.4 });

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    setOn(true);
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const t = e.target as Element | null;
      setHot(!!t?.closest?.("a, button, input, textarea, [role=button]"));
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [x, y]);

  if (!on || reduce) return null;
  return (
    <motion.div
      aria-hidden="true"
      style={{ x: sx, y: sy }}
      className="pointer-events-none fixed left-0 top-0 z-[70] mix-blend-difference"
    >
      <motion.div
        animate={{ scale: hot ? 2.2 : 1, opacity: hot ? 0.9 : 0.6 }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
        className="-ml-4 -mt-4 h-8 w-8 rounded-full border border-white"
      />
    </motion.div>
  );
}
