"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  angle: number;
  velocity: number;
}

const COLORS = [
  "#818cf8", "#6366f1", "#a78bfa", "#34d399", "#fbbf24",
  "#f472b6", "#22d3ee", "#fb923c", "#a3e635",
];

export default function Confetti({ trigger }: { trigger: boolean }) {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (!trigger) return;
    const newParticles: Particle[] = Array.from({ length: 60 }, (_, i) => ({
      id: Date.now() + i,
      x: 50 + (Math.random() - 0.5) * 20,
      y: 40,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      size: 4 + Math.random() * 8,
      angle: Math.random() * 360,
      velocity: 200 + Math.random() * 400,
    }));
    setParticles(newParticles);
    const timer = setTimeout(() => setParticles([]), 2500);
    return () => clearTimeout(timer);
  }, [trigger]);

  return (
    <AnimatePresence>
      {particles.map((p) => {
        const rad = (p.angle * Math.PI) / 180;
        const dx = Math.cos(rad) * p.velocity;
        const dy = Math.sin(rad) * p.velocity - 200;
        return (
          <motion.div
            key={p.id}
            initial={{
              position: "fixed",
              left: `${p.x}%`,
              top: `${p.y}%`,
              opacity: 1,
              scale: 1,
            }}
            animate={{
              x: dx,
              y: dy,
              opacity: 0,
              scale: 0,
              rotate: Math.random() * 720 - 360,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5 + Math.random(), ease: "easeOut" }}
            style={{
              width: p.size,
              height: p.size,
              backgroundColor: p.color,
              borderRadius: Math.random() > 0.5 ? "50%" : "2px",
              pointerEvents: "none",
              zIndex: 9999,
            }}
          />
        );
      })}
    </AnimatePresence>
  );
}
