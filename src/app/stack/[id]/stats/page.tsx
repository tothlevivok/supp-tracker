"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter, useParams } from "next/navigation";
import { apiFetch } from "@/lib/fetcher";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import { motion } from "framer-motion";
import AnimatedCounter from "@/components/AnimatedCounter";

interface DayStat {
  date: string;
  taken: number;
  total: number;
  pct: number;
}

interface StatsData {
  days: DayStat[];
  streak: number;
}

function dayLabel(dateStr: string) {
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function barColor(pct: number) {
  if (pct >= 80) return "from-emerald-500 to-emerald-400";
  if (pct >= 50) return "from-amber-500 to-amber-400";
  if (pct > 0) return "from-red-500 to-red-400";
  return "from-gray-700 to-gray-600";
}

const barVariants = {
  hidden: { height: 0, opacity: 0 },
  visible: (i: number) => ({
    height: "var(--bar-h)",
    opacity: 1,
    transition: {
      delay: 0.3 + i * 0.1,
      type: "spring" as const,
      stiffness: 120,
      damping: 14,
    },
  }),
};

export default function StatsPage() {
  const { loggedIn, loading } = useAuth();
  const router = useRouter();
  const params = useParams();
  const stackId = params.id as string;

  const [stats, setStats] = useState<StatsData | null>(null);
  const [stackName, setStackName] = useState("");
  const [fetching, setFetching] = useState(true);

  const loadStats = useCallback(async () => {
    setFetching(true);
    try {
      const [statsData, stack] = await Promise.all([
        apiFetch<StatsData>(`/api/stacks/${stackId}/stats`),
        apiFetch<{ name: string }>(`/api/stacks/${stackId}`),
      ]);
      setStats(statsData);
      setStackName(stack.name);
    } catch {
      router.push("/dashboard");
    } finally {
      setFetching(false);
    }
  }, [stackId, router]);

  useEffect(() => {
    if (!loading && !loggedIn) router.push("/");
  }, [loading, loggedIn, router]);

  useEffect(() => {
    if (loggedIn && stackId) loadStats();
  }, [loggedIn, stackId, loadStats]);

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
        ) : !stats ? (
          <p className="text-gray-500 text-center py-12">No data</p>
        ) : (
          <>
            <motion.div
              className="flex items-center justify-between mb-6"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h1 className="text-2xl font-bold">
                {stackName} &mdash; Weekly Stats
              </h1>
            </motion.div>

            {/* Streak card */}
            <motion.div
              className="bg-gray-900 border border-gray-800 rounded-xl p-6 mb-6 text-center relative overflow-hidden"
              initial={{ opacity: 0, scale: 0.85, rotateX: 60 }}
              animate={{ opacity: 1, scale: 1, rotateX: 0 }}
              transition={{
                delay: 0.15,
                type: "spring",
                stiffness: 180,
                damping: 18,
              }}
            >
              <motion.div
                className="absolute inset-0 bg-emerald-500/5 rounded-xl"
                animate={{
                  opacity: stats.streak > 0 ? [0.05, 0.15, 0.05] : 0,
                }}
                transition={{ repeat: Infinity, duration: 3 }}
              />
              <motion.div className="relative">
                <p className="text-5xl font-bold text-emerald-400">
                  <AnimatedCounter value={stats.streak} />
                </p>
                <p className="text-sm text-gray-500 mt-2">
                  consecutive days with &ge;80% completion
                </p>
                {stats.streak >= 7 && (
                  <motion.p
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.8, type: "spring" }}
                    className="text-amber-400 text-sm font-medium mt-2"
                  >
                    Incredible streak! Keep it up!
                  </motion.p>
                )}
              </motion.div>
            </motion.div>

            {/* Bar chart */}
            <motion.div
              className="bg-gray-900 border border-gray-800 rounded-xl p-5"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
            >
              <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-6">
                Last 7 Days
              </h2>
              <div className="flex items-end justify-between gap-3 h-56">
                {stats.days.map((day, i) => (
                  <motion.div
                    key={day.date}
                    className="flex-1 flex flex-col items-center justify-end h-full"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + i * 0.06 }}
                  >
                    <motion.p
                      className="text-sm font-bold text-gray-200 mb-2"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.6 + i * 0.1 }}
                    >
                      {day.pct}%
                    </motion.p>
                    <div className="w-full bg-gray-800 rounded-lg relative flex-1 flex items-end overflow-hidden">
                      <motion.div
                        custom={i}
                        variants={barVariants}
                        initial="hidden"
                        animate="visible"
                        className={`w-full rounded-lg bg-gradient-to-t ${barColor(day.pct)}`}
                        style={
                          {
                            "--bar-h": `${Math.max(day.pct, 3)}%`,
                          } as React.CSSProperties
                        }
                      />
                      {/* Shine overlay on high bars */}
                      {day.pct >= 80 && (
                        <motion.div
                          className="absolute inset-0 bg-gradient-to-t from-transparent via-white/5 to-white/10 rounded-lg"
                          animate={{ opacity: [0, 0.3, 0] }}
                          transition={{
                            repeat: Infinity,
                            duration: 3,
                            delay: i * 0.3,
                          }}
                        />
                      )}
                    </div>
                    <p className="text-xs text-gray-400 mt-2 font-medium">
                      {dayLabel(day.date).split(",")[0]}
                    </p>
                    <p className="text-xs text-gray-600">
                      {day.taken}/{day.total}
                    </p>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              className="mt-6 text-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
            >
              <Link href={`/stack/${stackId}/track`}>
                <motion.span
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-6 py-2.5 rounded-lg inline-block"
                  whileHover={{
                    scale: 1.05,
                    boxShadow: "0 0 25px rgba(99, 102, 241, 0.5)",
                  }}
                  whileTap={{ scale: 0.95 }}
                >
                  Track Today
                </motion.span>
              </Link>
            </motion.div>
          </>
        )}
      </main>
    </>
  );
}
