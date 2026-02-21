"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter, useParams } from "next/navigation";
import { apiFetch } from "@/lib/fetcher";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

interface Supplement {
  id: number;
  name: string;
  doseAmount: number;
  doseUnit: string;
  timesPerDay: number;
  notes: string | null;
}

interface Stack {
  id: number;
  name: string;
  supplements: Supplement[];
}

const listItem = {
  hidden: { opacity: 0, x: -20, scale: 0.97 },
  visible: (i: number) => ({
    opacity: 1,
    x: 0,
    scale: 1,
    transition: { delay: i * 0.06, type: "spring" as const, stiffness: 300, damping: 22 },
  }),
  exit: {
    opacity: 0,
    x: 40,
    scale: 0.9,
    transition: { duration: 0.2 },
  },
};

export default function StackDetailPage() {
  const { loggedIn, loading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const stackId = params.id as string;

  const [stack, setStack] = useState<Stack | null>(null);
  const [fetching, setFetching] = useState(true);

  const [name, setName] = useState("");
  const [doseAmount, setDoseAmount] = useState("");
  const [doseUnit, setDoseUnit] = useState("mg");
  const [timesPerDay, setTimesPerDay] = useState("1");
  const [notes, setNotes] = useState("");
  const [adding, setAdding] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (!loading && !loggedIn) router.push("/");
  }, [loading, loggedIn, router]);

  useEffect(() => {
    if (loggedIn && stackId) loadStack();
  }, [loggedIn, stackId]);

  async function loadStack() {
    setFetching(true);
    try {
      const data = await apiFetch<Stack>(`/api/stacks/${stackId}`);
      setStack(data);
    } catch {
      router.push("/dashboard");
    } finally {
      setFetching(false);
    }
  }

  async function addSupplement(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !doseAmount) return;
    setAdding(true);
    try {
      await apiFetch(`/api/stacks/${stackId}/supplements`, {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          doseAmount: parseFloat(doseAmount),
          doseUnit,
          timesPerDay: parseInt(timesPerDay),
          notes: notes.trim() || null,
        }),
      });
      setName("");
      setDoseAmount("");
      setDoseUnit("mg");
      setTimesPerDay("1");
      setNotes("");
      setShowForm(false);
      await loadStack();
    } catch {
      /* ignore */
    } finally {
      setAdding(false);
    }
  }

  async function deleteSupplement(id: number) {
    if (!confirm("Remove this supplement?")) return;
    await apiFetch(`/api/supplements/${id}`, { method: "DELETE" });
    await loadStack();
  }

  if (loading || !loggedIn) return null;

  return (
    <>
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, x: -15 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Link
            href="/dashboard"
            className="text-sm text-gray-500 hover:text-gray-300 mb-4 inline-block"
          >
            &larr; Back to dashboard
          </Link>
        </motion.div>

        {fetching ? (
          <motion.p
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="text-gray-500 text-center py-12"
          >
            Loading...
          </motion.p>
        ) : !stack ? (
          <p className="text-gray-500 text-center py-12">Stack not found</p>
        ) : (
          <>
            <motion.div
              className="flex items-center justify-between mb-6"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.4 }}
            >
              <h1 className="text-2xl font-bold">{stack.name}</h1>
              <div className="flex gap-3">
                <Link href={`/stack/${stackId}/track`}>
                  <motion.span
                    className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg inline-block"
                    whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(99, 102, 241, 0.4)" }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Track Today
                  </motion.span>
                </Link>
                <Link href={`/stack/${stackId}/stats`}>
                  <motion.span
                    className="bg-gray-800 hover:bg-gray-700 text-white text-sm font-medium px-4 py-2 rounded-lg inline-block"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    View Stats
                  </motion.span>
                </Link>
              </div>
            </motion.div>

            {/* Add supplement toggle */}
            <motion.div
              className="mb-6"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <AnimatePresence mode="wait">
                {!showForm ? (
                  <motion.button
                    key="add-btn"
                    onClick={() => setShowForm(true)}
                    className="w-full border-2 border-dashed border-gray-700 hover:border-indigo-500 rounded-xl py-4 text-gray-400 hover:text-indigo-400 transition-colors font-medium"
                    whileHover={{ scale: 1.01, borderColor: "rgba(99, 102, 241, 0.6)" }}
                    whileTap={{ scale: 0.99 }}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95, height: 0 }}
                  >
                    + Add Supplement
                  </motion.button>
                ) : (
                  <motion.div
                    key="form"
                    className="bg-gray-900 border border-gray-800 rounded-xl p-5"
                    initial={{ opacity: 0, y: -10, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: "auto" }}
                    exit={{ opacity: 0, y: -10, height: 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 25 }}
                  >
                    <div className="flex justify-between items-center mb-4">
                      <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">
                        Add Supplement
                      </h2>
                      <motion.button
                        onClick={() => setShowForm(false)}
                        className="text-gray-500 hover:text-gray-300 text-sm"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                      >
                        Cancel
                      </motion.button>
                    </div>
                    <form
                      onSubmit={addSupplement}
                      className="grid gap-3 sm:grid-cols-2"
                    >
                      <motion.input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Supplement name"
                        required
                        className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        whileFocus={{ scale: 1.02 }}
                      />
                      <div className="flex gap-2">
                        <input
                          type="number"
                          step="any"
                          value={doseAmount}
                          onChange={(e) => setDoseAmount(e.target.value)}
                          placeholder="Dose"
                          required
                          className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <select
                          value={doseUnit}
                          onChange={(e) => setDoseUnit(e.target.value)}
                          className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                          <option value="mg">mg</option>
                          <option value="g">g</option>
                          <option value="mcg">mcg</option>
                          <option value="IU">IU</option>
                          <option value="ml">ml</option>
                          <option value="capsule">capsule</option>
                        </select>
                      </div>
                      <select
                        value={timesPerDay}
                        onChange={(e) => setTimesPerDay(e.target.value)}
                        className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="1">1x / day (morning)</option>
                        <option value="2">2x / day (morning + evening)</option>
                        <option value="3">3x / day (morning + midday + evening)</option>
                      </select>
                      <input
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Notes (optional)"
                        className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      <motion.button
                        type="submit"
                        disabled={adding}
                        className="sm:col-span-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg"
                        whileHover={{ scale: 1.02, boxShadow: "0 0 20px rgba(99, 102, 241, 0.3)" }}
                        whileTap={{ scale: 0.97 }}
                      >
                        {adding ? "Adding..." : "Add to Stack"}
                      </motion.button>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Supplements list */}
            {stack.supplements.length === 0 ? (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-gray-500 text-center py-8"
              >
                No supplements yet. Add one above.
              </motion.p>
            ) : (
              <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {stack.supplements.map((s, i) => (
                    <motion.div
                      key={s.id}
                      custom={i}
                      variants={listItem}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      layout
                      whileHover={{
                        x: 4,
                        boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
                      }}
                      className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex items-center justify-between group"
                    >
                      <div>
                        <motion.p className="font-medium text-white">
                          {s.name}
                        </motion.p>
                        <p className="text-sm text-gray-400">
                          {s.doseAmount} {s.doseUnit} &middot; {s.timesPerDay}x/day
                          {s.notes && (
                            <span className="text-gray-600">
                              {" "}
                              &middot; {s.notes}
                            </span>
                          )}
                        </p>
                      </div>
                      <motion.button
                        onClick={() => deleteSupplement(s.id)}
                        className="text-gray-600 hover:text-red-400 text-sm opacity-0 group-hover:opacity-100 transition-opacity"
                        whileHover={{ scale: 1.15, rotate: 5 }}
                        whileTap={{ scale: 0.85 }}
                      >
                        Remove
                      </motion.button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </>
        )}
      </main>
    </>
  );
}
