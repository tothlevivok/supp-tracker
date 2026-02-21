"use client";

import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { motion } from "framer-motion";

export default function Navbar() {
  const { logout } = useAuth();

  return (
    <motion.nav
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="border-b border-gray-800 bg-gray-900/80 backdrop-blur sticky top-0 z-50"
    >
      <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/dashboard">
          <motion.span
            className="text-lg font-bold tracking-tight text-white"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
          >
            StackTrack
          </motion.span>
        </Link>
        <motion.button
          onClick={logout}
          className="text-sm text-gray-400 hover:text-white transition-colors"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Log out
        </motion.button>
      </div>
    </motion.nav>
  );
}
