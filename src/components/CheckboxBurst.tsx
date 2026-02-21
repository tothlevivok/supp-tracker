"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";

const RING_COLORS = ["#818cf8", "#34d399", "#fbbf24", "#f472b6"];

export default function CheckboxBurst({
  checked,
  onToggle,
  label,
}: {
  checked: boolean;
  onToggle: () => void;
  label: string;
}) {
  const [burst, setBurst] = useState(false);

  useEffect(() => {
    if (checked) {
      setBurst(true);
      const t = setTimeout(() => setBurst(false), 600);
      return () => clearTimeout(t);
    }
  }, [checked]);

  return (
    <button
      onClick={onToggle}
      className={`relative flex-1 py-2.5 rounded-lg text-sm font-medium transition-all border overflow-hidden ${
        checked
          ? "bg-emerald-600/20 border-emerald-500 text-emerald-400"
          : "bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500 hover:bg-gray-750"
      }`}
    >
      <motion.div
        initial={false}
        animate={checked ? { scale: 1 } : { scale: 0.95 }}
        transition={{ type: "spring", stiffness: 500, damping: 25 }}
        className="relative z-10"
      >
        {checked && (
          <motion.span
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 15 }}
          >
            {"✓ "}
          </motion.span>
        )}
        {label}
      </motion.div>

      <AnimatePresence>
        {burst && (
          <>
            <motion.div
              initial={{ scale: 0, opacity: 0.6 }}
              animate={{ scale: 3, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="absolute inset-0 m-auto w-8 h-8 rounded-full bg-emerald-400"
              style={{ zIndex: 0 }}
            />
            {RING_COLORS.map((color, i) => (
              <motion.div
                key={i}
                initial={{ scale: 0, opacity: 1 }}
                animate={{
                  scale: 2 + i * 0.5,
                  opacity: 0,
                  x: [0, (i % 2 ? 1 : -1) * 20][0],
                  y: [0, -15][0],
                }}
                transition={{ duration: 0.4 + i * 0.08, delay: i * 0.04 }}
                className="absolute inset-0 m-auto rounded-full"
                style={{
                  width: 6,
                  height: 6,
                  backgroundColor: color,
                  zIndex: 0,
                }}
              />
            ))}
          </>
        )}
      </AnimatePresence>
    </button>
  );
}
