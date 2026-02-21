"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useSpring, useTransform } from "framer-motion";

export default function AnimatedCounter({
  value,
  suffix = "",
  className = "",
}: {
  value: number;
  suffix?: string;
  className?: string;
}) {
  const spring = useSpring(0, { stiffness: 80, damping: 20 });
  const display = useTransform(spring, (v) => Math.round(v));
  const [rendered, setRendered] = useState(0);
  const prevValue = useRef(0);

  useEffect(() => {
    spring.set(value);
  }, [value, spring]);

  useEffect(() => {
    const unsub = display.on("change", (v) => setRendered(v));
    return unsub;
  }, [display]);

  const grew = value > prevValue.current;
  useEffect(() => {
    prevValue.current = value;
  }, [value]);

  return (
    <motion.span
      className={className}
      animate={grew ? { scale: [1, 1.3, 1] } : {}}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      {rendered}
      {suffix}
    </motion.span>
  );
}
