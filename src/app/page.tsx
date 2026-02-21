"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const { loggedIn, loading, login, register } = useAuth();
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && loggedIn) router.push("/dashboard");
  }, [loading, loggedIn, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setSubmitting(true);
    try {
      if (isLogin) await login(email, password);
      else await register(email, password);
    } catch (ex: unknown) {
      setErr(ex instanceof Error ? ex.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <motion.div
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="text-gray-400"
        >
          Loading...
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen px-4 overflow-hidden">
      {/* Floating background blobs */}
      <motion.div
        className="absolute w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl"
        animate={{
          x: [0, 60, -40, 0],
          y: [0, -50, 30, 0],
          scale: [1, 1.2, 0.9, 1],
        }}
        transition={{ repeat: Infinity, duration: 12, ease: "easeInOut" }}
        style={{ top: "10%", left: "20%" }}
      />
      <motion.div
        className="absolute w-72 h-72 bg-purple-600/10 rounded-full blur-3xl"
        animate={{
          x: [0, -50, 40, 0],
          y: [0, 40, -30, 0],
          scale: [1, 0.8, 1.15, 1],
        }}
        transition={{ repeat: Infinity, duration: 15, ease: "easeInOut" }}
        style={{ bottom: "15%", right: "15%" }}
      />

      <motion.div
        initial={{ y: 40, opacity: 0, scale: 0.95 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className="w-full max-w-sm relative z-10"
      >
        <motion.div
          className="text-center mb-8"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.15, duration: 0.5 }}
        >
          <motion.h1
            className="text-4xl font-bold tracking-tight text-white"
            initial={{ letterSpacing: "0.2em", opacity: 0 }}
            animate={{ letterSpacing: "-0.025em", opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.8, ease: "easeOut" }}
          >
            StackTrack
          </motion.h1>
          <motion.p
            className="text-gray-400 mt-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            Supplement habit tracker
          </motion.p>
        </motion.div>

        <motion.div
          className="bg-gray-900 rounded-2xl p-6 shadow-2xl border border-gray-800"
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, type: "spring", stiffness: 200, damping: 22 }}
        >
          {/* Tab switcher */}
          <div className="flex mb-6 bg-gray-800 rounded-lg p-1 relative">
            <motion.div
              className="absolute top-1 bottom-1 w-[calc(50%-4px)] bg-indigo-600 rounded-md"
              animate={{ x: isLogin ? 0 : "calc(100% + 4px)" }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
            />
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-2 rounded-md text-sm font-medium relative z-10 transition-colors ${
                isLogin ? "text-white" : "text-gray-400 hover:text-white"
              }`}
            >
              Log In
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-2 rounded-md text-sm font-medium relative z-10 transition-colors ${
                !isLogin ? "text-white" : "text-gray-400 hover:text-white"
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <motion.div layout transition={{ duration: 0.2 }}>
              <label className="block text-sm text-gray-400 mb-1">Email</label>
              <motion.input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow"
                whileFocus={{ scale: 1.02 }}
              />
            </motion.div>
            <motion.div layout transition={{ duration: 0.2 }}>
              <label className="block text-sm text-gray-400 mb-1">
                Password
              </label>
              <motion.input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow"
                whileFocus={{ scale: 1.02 }}
              />
            </motion.div>

            <AnimatePresence mode="wait">
              {err && (
                <motion.p
                  key="error"
                  initial={{ opacity: 0, y: -10, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: "auto" }}
                  exit={{ opacity: 0, y: -10, height: 0 }}
                  className="text-red-400 text-sm text-center"
                >
                  {err}
                </motion.p>
              )}
            </AnimatePresence>

            <motion.button
              type="submit"
              disabled={submitting}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg"
              whileHover={{ scale: 1.02, boxShadow: "0 0 20px rgba(99, 102, 241, 0.4)" }}
              whileTap={{ scale: 0.97 }}
            >
              <AnimatePresence mode="wait">
                <motion.span
                  key={submitting ? "loading" : isLogin ? "login" : "register"}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                >
                  {submitting ? "..." : isLogin ? "Log In" : "Create Account"}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </form>
        </motion.div>
      </motion.div>
    </div>
  );
}
