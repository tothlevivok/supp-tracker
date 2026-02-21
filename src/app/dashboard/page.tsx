"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/fetcher";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

interface Stack {
  id: number;
  name: string;
  createdAt: string;
  _count: { supplements: number };
}

const cardVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      delay: i * 0.08,
      type: "spring" as const,
      stiffness: 260,
      damping: 20,
    },
  }),
  exit: {
    opacity: 0,
    scale: 0.8,
    y: -20,
    transition: { duration: 0.25 },
  },
};

export default function Dashboard() {
  const { loggedIn, loading } = useAuth();
  const router = useRouter();
  const [stacks, setStacks] = useState<Stack[]>([]);
  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading && !loggedIn) router.push("/");
  }, [loading, loggedIn, router]);

  useEffect(() => {
    if (loggedIn) loadStacks();
  }, [loggedIn]);

  async function loadStacks() {
    setFetching(true);
    try {
      const data = await apiFetch<Stack[]>("/api/stacks");
      setStacks(data);
    } catch {
      /* ignore */
    } finally {
      setFetching(false);
    }
  }

  async function createStack(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    try {
      await apiFetch("/api/stacks", {
        method: "POST",
        body: JSON.stringify({ name: newName.trim() }),
      });
      setNewName("");
      await loadStacks();
    } catch {
      /* ignore */
    } finally {
      setCreating(false);
    }
  }

  async function deleteStack(id: number) {
    if (!confirm("Delete this stack and all its supplements?")) return;
    await apiFetch(`/api/stacks/${id}`, { method: "DELETE" });
    await loadStacks();
  }

  if (loading || !loggedIn) return null;

  return (
    <>
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="flex items-center justify-between mb-6"
        >
          <h1 className="text-2xl font-bold">Your Stacks</h1>
        </motion.div>

        <motion.form
          onSubmit={createStack}
          className="flex gap-3 mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, type: "spring", stiffness: 200, damping: 22 }}
        >
          <motion.input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New stack name (e.g. Morning Stack)"
            className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            whileFocus={{ scale: 1.01 }}
          />
          <motion.button
            type="submit"
            disabled={creating}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-medium px-5 py-2.5 rounded-lg whitespace-nowrap"
            whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(99, 102, 241, 0.4)" }}
            whileTap={{ scale: 0.95 }}
          >
            {creating ? "..." : "+ New Stack"}
          </motion.button>
        </motion.form>

        {fetching ? (
          <motion.p
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="text-gray-500 text-center py-12"
          >
            Loading stacks...
          </motion.p>
        ) : stacks.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="text-center py-16 text-gray-500"
          >
            <motion.p
              className="text-lg mb-2"
              animate={{ y: [0, -5, 0] }}
              transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
            >
              No stacks yet
            </motion.p>
            <p className="text-sm">Create your first supplement stack above.</p>
          </motion.div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {stacks.map((s, i) => (
                <motion.div
                  key={s.id}
                  custom={i}
                  variants={cardVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  layout
                  whileHover={{
                    y: -4,
                    boxShadow: "0 8px 30px rgba(99, 102, 241, 0.15)",
                    borderColor: "rgba(99, 102, 241, 0.4)",
                  }}
                  className="bg-gray-900 border border-gray-800 rounded-xl p-5 group cursor-default"
                >
                  <div className="flex items-start justify-between mb-3">
                    <Link href={`/stack/${s.id}`}>
                      <motion.span
                        className="text-lg font-semibold text-white hover:text-indigo-400 transition-colors"
                        whileHover={{ x: 3 }}
                      >
                        {s.name}
                      </motion.span>
                    </Link>
                    <motion.button
                      onClick={() => deleteStack(s.id)}
                      className="text-gray-600 hover:text-red-400 text-sm opacity-0 group-hover:opacity-100 transition-opacity"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      Delete
                    </motion.button>
                  </div>
                  <p className="text-sm text-gray-500">
                    {s._count.supplements} supplement
                    {s._count.supplements !== 1 ? "s" : ""}
                  </p>
                  <div className="flex gap-2 mt-4">
                    {[
                      { href: `/stack/${s.id}`, label: "Manage" },
                      { href: `/stack/${s.id}/track`, label: "Track Today" },
                      { href: `/stack/${s.id}/stats`, label: "Stats" },
                    ].map((link) => (
                      <Link key={link.href} href={link.href}>
                        <motion.span
                          className="text-sm text-indigo-400 hover:text-indigo-300"
                          whileHover={{ scale: 1.08 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          {link.label}
                        </motion.span>
                      </Link>
                    ))}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>
    </>
  );
}
