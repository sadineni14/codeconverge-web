import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Code2, Flame, Layers } from 'lucide-react';

const SNIPPETS = [
  {
    title: 'Two Sum · CSBS Weekly Sprint',
    status: 'Accepted',
    complexity: 'Runtime: O(n) · Space: O(n)',
    code: `def solve(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        diff = target - n
        if diff in seen:
            return [seen[diff], i]
        seen[n] = i`,
  },
  {
    title: 'IOT Telemetry Window · Placement Prep',
    status: 'Accepted',
    complexity: 'Runtime: O(n) · Space: O(k)',
    code: `def solve(readings, k):
    window, out = deque(), []
    for i, val in enumerate(readings):
        while window and readings[window[-1]] <= val:
            window.pop()
        window.append(i)
        if i >= k - 1:
            out.append(readings[window[0]])`,
  },
];

export default function Landing() {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIdx((prev) => (prev + 1) % SNIPPETS.length);
    }, 3600);
    return () => clearInterval(timer);
  }, []);

  const current = SNIPPETS[idx];

  return (
    <div className="relative min-h-[calc(100vh-3.5rem)] bg-code-grid overflow-hidden">
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[48rem] h-[20rem] rounded-full bg-indigo-500/12 blur-3xl" />

      <div className="relative max-w-6xl mx-auto px-4 py-14 lg:py-20 space-y-12">
        <section className="grid lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="lg:col-span-6 space-y-6"
          >
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-indigo-500/25 bg-indigo-500/10 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
              <Code2 className="w-3.5 h-3.5" />
              Department of CSBS&amp;IOT
            </span>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.06]">
              CodeConverge for <span className="text-indigo-500">CSBS&amp;IOT</span>.
            </h1>

            <p className="text-base text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
              DSA practice sheets, LeetCode sync, and cohort readiness for CSBS and IOT students.
            </p>

            <div className="pt-1">
              <Link
                to="/auth"
                data-cursor="Enter"
                className="btn-shimmer inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-500 transition shadow-md shadow-indigo-600/20"
              >
                Login
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.06 }}
            className="lg:col-span-6"
          >
            <div className="rounded-2xl border border-slate-800 bg-slate-950 text-slate-100 shadow-2xl overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 bg-slate-900/90 text-xs font-mono">
                <span className="text-slate-300">{current.title}</span>
                <span className="text-emerald-400 font-semibold">Status: {current.status}</span>
              </div>

              <pre className="p-5 text-xs sm:text-sm font-mono leading-relaxed text-indigo-200 overflow-x-auto">
                <code>{current.code}</code>
              </pre>

              <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-800/80 bg-slate-900/60 text-[11px] font-mono text-slate-400">
                <span>{current.complexity}</span>
                <div className="flex gap-1.5">
                  {SNIPPETS.map((item, i) => (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => setIdx(i)}
                      className={`px-2 py-0.5 rounded ${
                        i === idx ? 'bg-indigo-500/25 text-indigo-300' : 'text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      0{i + 1}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        <section className="grid md:grid-cols-2 gap-4">
          <div className="glass-panel p-5 space-y-2">
            <Layers className="w-5 h-5 text-indigo-500" />
            <h2 className="font-bold text-sm">Curated Placement Sheets</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Blind 75, TCS NQT, CSBS Weekly Sprint, and Product-based tracks organized in one place.
            </p>
          </div>

          <div className="glass-panel p-5 space-y-2">
            <Flame className="w-5 h-5 text-amber-500" />
            <h2 className="font-bold text-sm">Daily Streaks &amp; LeetCode Sync</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Sync your LeetCode profile automatically and keep your coding streak alive every day.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
