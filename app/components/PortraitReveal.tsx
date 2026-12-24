"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

/** The portrait opens from a narrow window to its full frame as it scrolls in, while the photo inside settles back. */
export default function PortraitReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const inset = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : 18, 0]);
  const clipPath = useTransform(inset, (v) => `inset(${v}% ${v}% ${v}% ${v}% round 28px)`);
  const imgScale = useTransform(scrollYProgress, [0, 1], [reduce ? 1 : 1.25, 1]);

  return (
    <div ref={ref} className="relative mx-auto aspect-[4/5] w-full max-w-sm">
      <motion.div style={{ clipPath }} className="absolute inset-0 overflow-hidden rounded-[28px] bg-tile">
        <motion.div style={{ scale: imgScale }} className="absolute inset-0">
          <Image
            src="/assets/images/hafiz.jpg"
            alt="Portrait of Hafiz Nazwa Nugraha"
            fill
            sizes="(max-width: 768px) 24rem, 28rem"
            className="object-cover object-top"
          />
        </motion.div>
      </motion.div>
    </div>
  );
}
