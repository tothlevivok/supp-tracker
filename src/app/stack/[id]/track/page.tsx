"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter, useParams } from "next/navigation";
import { apiFetch } from "@/lib/fetcher";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import CheckboxBurst from "@/components/CheckboxBurst";
import AnimatedCounter from "@/components/AnimatedCounter";
import Confetti from "@/components/Confetti";

interface SlotStatus {
  slot: string;
  taken: boolean;
  logId: number | null;
}

interface TrackingItem {
  id: number;
  name: string;
  doseAmount: number;
  doseUnit: string;
  timesPerDay: number;
  notes: string | null;
  slots: SlotStatus[];
}

interface TrackingData {
  date: string;
  items: TrackingItem[];
  completionPct: number;
  takenCount: number;
  totalSlots: number;
}

interface StatsData {
  streak: number;
}

const SLOT_LABELS: Record<string, string> = {
  morning: "Morning",
  midday: "Midday",
  evening: "Evening",
};

const itemVariants = {
  hidden: { opacity: 0, y: 25, scale: 0.96 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      delay: 0.1 + i * 0.07,
      type: "spring" as const,
      stiffness: 280,
      damping: 22,
    },
  }),
};

export default function TrackPage() {
  const { loggedIn, loading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const stackId = params.id as string;

  const [data, setData] = useState<TrackingData | null>(null);
  const [streak, setStreak] = useState(0);
  const [stackName, setStackName] = useState("");
  const [fetching, setFetching] = useState(true);
  const [confetti, setConfetti] = useState(false);
  const prevPct = useRef(0);

  const today = new Date().toISOString().slice(0, 10);

  const loadData = useCallback(async () => {
    try {
      const [tracking, stack, stats] = await Promise.all([
        apiFetch<TrackingData>(`/api/stacks/${stackId}/tracking?date=${today}`),
        apiFetch<{ name: string }>(`/api/stacks/${stackId}`),
        apiFetch<StatsData>(`/api/stacks/${stackId}/stats`),
      ]);
      setData(tracking);
      setStackName(stack.name);
      setStreak(stats.streak);

      if (tracking.completionPct === 100 && prevPct.current < 100) {
        setConfetti(true);
        setTimeout(() => setConfetti(false), 100);
      }
      prevPct.current = tracking.completionPct;
    } catch {
      router.push("/dashboard");
    } finally {
      setFetching(false);
    }
  }, [stackId, today, router]);

  useEffect(() => {
    if (!loading && !loggedIn) router.push("/");
  }, [loading, loggedIn, router]);

  useEffect(() => {
    if (loggedIn && stackId) {
      setFetching(true);
      loadData();
    }
  }, [loggedIn, stackId, loadData]);

  async function toggleSlot(supplementId: number, slot: string, currentlyTaken: boolean) {
    try {
      await apiFetch("/api/intake", {
        method: "POST",
        body: JSON.stringify({
          supplementId,
          date: today,
          timeSlot: slot,
          taken: !currentlyTaken,
        }),
      });
      await loadData();
    } catch {
      /* ignore */
    }
  }

  if (loading || !loggedIn) return null;

  return (
    <>
      <Navbar />
      <Confetti trigger={confetti} />

      <main className="max-w-4xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, x: -15 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Link
            href={`/stack/${stackId}`}
            className="text-sm text-gray-500 hover:text-gray-300 mb-4 inline-block"
          >
            &larr; Back to {stackName || "stack"}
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
        ) : !data ? (
          <p className="text-gray-500 text-center py-12">No data</p>
        ) : (
          <>
            <motion.div
              className="flex items-center justify-between mb-6"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05, duration: 0.4 }}
            >
              <div>
                <h1 className="text-2xl font-bold">{stackName}</h1>
                <motion.p
                  className="text-gray-400 text-sm mt-1"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  {data.date}
                </motion.p>
              </div>
              <Link href={`/stack/${stackId}/stats`}>
                <motion.span
                  className="bg-gray-800 hover:bg-gray-700 text-white text-sm font-medium px-4 py-2 rounded-lg inline-block"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Weekly Stats
                </motion.span>
              </Link>
            </motion.div>

            {/* Summary cards */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              <motion.div
                className="bg-gray-900 border border-gray-800 rounded-xl p-5 text-center relative overflow-hidden"
                initial={{ opacity: 0, scale: 0.8, rotateY: 90 }}
                animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                transition={{ delay: 0.15, type: "spring", stiffness: 200, damping: 20 }}
              >
                {/* Glow behind number */}
                <motion.div
                  className="absolute inset-0 bg-indigo-500/10 rounded-xl"
                  animate={{
                    opacity: data.completionPct === 100 ? [0.1, 0.3, 0.1] : 0.05,
                  }}
                  transition={{ repeat: Infinity, duration: 2 }}
                />
                <p className="text-3xl font-bold text-indigo-400 relative">
                  <AnimatedCounter value={data.completionPct} suffix="%" />
                </p>
                <p className="text-sm text-gray-500 mt-1 relative">Today&apos;s Completion</p>
              </motion.div>

              <motion.div
                className="bg-gray-900 border border-gray-800 rounded-xl p-5 text-center relative overflow-hidden"
                initial={{ opacity: 0, scale: 0.8, rotateY: -90 }}
                animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                transition={{ delay: 0.25, type: "spring", stiffness: 200, damping: 20 }}
              >
                <motion.div
                  className="absolute inset-0 bg-emerald-500/10 rounded-xl"
                  animate={{
                    opacity: streak > 0 ? [0.05, 0.2, 0.05] : 0,
                  }}
                  transition={{ repeat: Infinity, duration: 2.5 }}
                />
                <p className="text-3xl font-bold text-emerald-400 relative">
                  <AnimatedCounter value={streak} />
                </p>
                <p className="text-sm text-gray-500 mt-1 relative">
                  Day Streak (&ge;80%)
                </p>
              </motion.div>
            </div>

            {/* Tracking list */}
            {data.items.length === 0 ? (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-gray-500 text-center py-8"
              >
                No supplements in this stack.{" "}
                <Link
                  href={`/stack/${stackId}`}
                  className="text-indigo-400 hover:text-indigo-300"
                >
                  Add some
                </Link>
              </motion.p>
            ) : (
              <div className="space-y-3">
                <AnimatePresence>
                  {data.items.map((item, i) => (
                    <motion.div
                      key={item.id}
                      custom={i}
                      variants={itemVariants}
                      initial="hidden"
                      animate="visible"
                      layout
                      className="bg-gray-900 border border-gray-800 rounded-xl p-4"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <motion.p
                            className="font-medium text-white"
                            layout
                          >
                            {item.name}
                          </motion.p>
                          <p className="text-sm text-gray-500">
                            {item.doseAmount} {item.doseUnit}
                            {item.notes && (
                              <span className="text-gray-600">
                                {" "}
                                &middot; {item.notes}
                              </span>
                            )}
                          </p>
                        </div>
                        {item.slots.every((s) => s.taken) && (
                          <motion.span
                            initial={{ scale: 0, rotate: -180 }}
                            animate={{ scale: 1, rotate: 0 }}
                            className="text-emerald-400 text-lg"
                          >
                            ✓
                          </motion.span>
                        )}
                      </div>
                      <div className="flex gap-2">
                        {item.slots.map((s) => (
                          <CheckboxBurst
                            key={s.slot}
                            checked={s.taken}
                            onToggle={() => toggleSlot(item.id, s.slot, s.taken)}
                            label={SLOT_LABELS[s.slot] || s.slot}
                          />
                        ))}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}

            {/* Progress bar */}
            <motion.div
              className="mt-8 bg-gray-900 border border-gray-800 rounded-xl p-5"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-400">Progress</span>
                <span className="text-gray-300">
                  {data.takenCount} / {data.totalSlots} doses
                </span>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-4 overflow-hidden">
                <motion.div
                  className={`h-4 rounded-full ${
                    data.completionPct === 100
                      ? "bg-gradient-to-r from-emerald-500 to-emerald-400"
                      : "bg-gradient-to-r from-indigo-600 to-indigo-400"
                  }`}
                  initial={{ width: 0 }}
                  animate={{ width: `${data.completionPct}%` }}
                  transition={{
                    type: "spring",
                    stiffness: 60,
                    damping: 15,
                    delay: 0.5,
                  }}
                />
              </div>

              {/* 100% celebration message */}
              <AnimatePresence>
                {data.completionPct === 100 && (
                  <motion.p
                    initial={{ opacity: 0, y: 10, scale: 0.8 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className="text-center text-emerald-400 font-medium mt-3 text-sm"
                  >
                    All done for today! Keep the streak going!
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>
          </>
        )}
      </main>
    </>
  );
}
