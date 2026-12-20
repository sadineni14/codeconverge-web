import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Flame,
  Trophy,
  Layers,
  Code2,
  RefreshCw,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  CalendarDays,
  Zap,
} from 'lucide-react';
import api from '../api';
import PageHeader from '../components/PageHeader';

function DifficultyDonut({ easy, medium, hard }) {
  const total = easy + medium + hard;
  const r = 42;
  const c = 2 * Math.PI * r;

  const easyLen = total > 0 ? (easy / total) * c : 0;
  const medLen = total > 0 ? (medium / total) * c : 0;
  const hardLen = total > 0 ? (hard / total) * c : 0;

  return (
    <div className="relative w-32 h-32 flex items-center justify-center shrink-0">
      <svg className="w-32 h-32 -rotate-90" viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="9"
          className="text-slate-200 dark:text-slate-800"
        />
        {total > 0 && (
          <>
            <motion.circle
              cx="50"
              cy="50"
              r={r}
              fill="none"
              stroke="#10b981"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={`${easyLen} ${c}`}
              initial={{ strokeDashoffset: c }}
              animate={{ strokeDashoffset: 0 }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
            />
            <motion.circle
              cx="50"
              cy="50"
              r={r}
              fill="none"
              stroke="#f59e0b"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={`${medLen} ${c}`}
              initial={{ strokeDashoffset: c }}
              animate={{ strokeDashoffset: -easyLen }}
              transition={{ duration: 0.8, delay: 0.1, ease: 'easeOut' }}
            />
            <motion.circle
              cx="50"
              cy="50"
              r={r}
              fill="none"
              stroke="#f43f5e"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={`${hardLen} ${c}`}
              initial={{ strokeDashoffset: c }}
              animate={{ strokeDashoffset: -(easyLen + medLen) }}
              transition={{ duration: 0.9, delay: 0.2, ease: 'easeOut' }}
            />
          </>
        )}
      </svg>
      <div className="absolute text-center">
        <p className="text-xl font-black tracking-tight leading-none">{total}</p>
        <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mt-1">
          Solved
        </p>
      </div>
    </div>
  );
}

export default function Dashboard({ user, setUser }) {
  const [lcInput, setLcInput] = useState(user?.leetcodeUsername || '');
  const [syncing, setSyncing] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const stats = user?.leetcodeStats || {};
  const easy = stats.easy ?? 0;
  const medium = stats.medium ?? 0;
  const hard = stats.hard ?? 0;
  const totalSolved = stats.totalSolved ?? easy + medium + hard;
  const currentStreak = user?.streak?.current ?? 0;
  const longestStreak = user?.streak?.longest ?? 0;
  const weightedScore = easy + medium * 3 + hard * 5;

  const pct = (val) => (totalSolved > 0 ? Math.min(100, Math.round((val / totalSolved) * 100)) : 0);

  // Build 12-week (84-day) activity strip from user.dailyStudy if available
  const heatmapDays = useMemo(() => {
    const map = {};
    if (Array.isArray(user?.dailyStudy)) {
      user.dailyStudy.forEach((entry) => {
        if (entry?.date) {
          const key = new Date(entry.date).toISOString().slice(0, 10);
          map[key] = entry.count ?? entry.solved ?? 1;
        }
      });
    } else if (user?.dailyStudy && typeof user.dailyStudy === 'object') {
      Object.entries(user.dailyStudy).forEach(([k, v]) => {
        map[k.slice(0, 10)] = Number(v) || 0;
      });
    }

    const days = [];
    const today = new Date();
    for (let i = 83; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      days.push({ key, count: map[key] || 0 });
    }
    return days;
  }, [user?.dailyStudy]);

  const cellColor = (count) => {
    if (count >= 4) return 'bg-emerald-500';
    if (count >= 2) return 'bg-emerald-500/70';
    if (count === 1) return 'bg-emerald-500/35';
    return 'bg-slate-200/80 dark:bg-slate-800/80';
  };

  const handleSync = async (e) => {
    e.preventDefault();
    setSyncing(true);
    setMessage('');
    setError('');
    try {
      const { data } = await api.post('/api/profile/sync-leetcode', {
        leetcodeUsername: lcInput.trim(),
      });
      if (data?.user) {
        setUser(data.user);
      } else {
        const { data: me } = await api.get('/api/profile/me');
        setUser(me);
      }
      setMessage('LeetCode stats synced successfully.');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not sync LeetCode stats. Check username.');
    } finally {
      setSyncing(false);
    }
  };

  const cards = [
    {
      label: 'Total Solved',
      value: totalSolved,
      sub: stats.lastSynced
        ? `Synced ${new Date(stats.lastSynced).toLocaleDateString()}`
        : 'Link LeetCode to sync',
      icon: CheckCircle2,
      color: 'text-indigo-500 bg-indigo-500/10',
    },
    {
      label: 'Weighted Score',
      value: weightedScore,
      sub: 'E(1) · M(3) · H(5)',
      icon: Zap,
      color: 'text-sky-500 bg-sky-500/10',
    },
    {
      label: 'Current Streak',
      value: `${currentStreak}d`,
      sub: `Best: ${longestStreak} days`,
      icon: Flame,
      color: 'text-amber-500 bg-amber-500/10',
    },
    {
      label: 'Batch & Handle',
      value: user?.batch || 'CSBS',
      sub: user?.leetcodeUsername ? `@${user.leetcodeUsername}` : user?.rollNumber || 'No roll set',
      icon: Code2,
      color: 'text-emerald-500 bg-emerald-500/10',
    },
  ];

  const quickLinks = [
    {
      to: '/sheets',
      title: 'Practice Sheets',
      desc: 'Structured placement & DSA tracks.',
      icon: Layers,
      accent: 'text-indigo-500 bg-indigo-500/10',
      cursor: 'Sheets',
    },
    {
      to: '/problems',
      title: 'Problem Bank',
      desc: 'Filter by topic, difficulty, and status.',
      icon: Code2,
      accent: 'text-sky-500 bg-sky-500/10',
      cursor: 'Solve',
    },
    {
      to: '/leaderboard',
      title: 'Class Leaderboard',
      desc: 'Compare rank across CSBS peers.',
      icon: Trophy,
      accent: 'text-amber-500 bg-amber-500/10',
      cursor: 'Ranks',
    },
  ];

  return (
    <div className="relative min-h-[calc(100vh-3.5rem)] bg-code-grid overflow-hidden">
      {/* Subtle ambient glow */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[48rem] h-[20rem] rounded-full bg-indigo-500/15 blur-3xl animate-aurora" />

      <div className="relative max-w-6xl mx-auto px-4 py-8 space-y-6">
        <PageHeader
          icon={LayoutDashboard}
          badge="CodeConverge · Student Workspace"
          title={`Welcome back, ${user?.name || 'Coder'}`}
          subtitle="Monitor your LeetCode breakdown, consistency streak, and weighted score in one view."
          action={
            <Link
              to="/problems"
              data-cursor="Start"
              className="btn-shimmer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-950 text-white dark:bg-white dark:text-slate-950 text-xs font-semibold hover:opacity-90 transition shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Practice Now
            </Link>
          }
        />

        {/* Top 4 KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((c, idx) => (
            <motion.div
              key={c.label}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: idx * 0.05 }}
              whileHover={{ y: -3 }}
              className="stat-card flex items-start justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
                  {c.label}
                </p>
                <p className="text-2xl sm:text-3xl font-black mt-1.5 tracking-tight truncate">
                  {c.value}
                </p>
                <p className="text-[11px] text-slate-500 mt-1 truncate">{c.sub}</p>
              </div>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${c.color}`}>
                <c.icon className="w-5 h-5" />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Main Split: Donut + Difficulty Bars | LeetCode Sync */}
        <div className="grid lg:grid-cols-5 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: 0.1 }}
            className="glass-panel p-6 lg:col-span-3 flex flex-col sm:flex-row items-center gap-6"
          >
            <DifficultyDonut easy={easy} medium={medium} hard={hard} />

            <div className="flex-1 w-full space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-base">Difficulty Breakdown</h2>
                <span className="text-[11px] font-mono text-slate-400">
                  {weightedScore} pts
                </span>
              </div>

              {[
                { label: 'Easy', count: easy, bar: 'bg-emerald-500', badge: 'badge-easy' },
                { label: 'Medium', count: medium, bar: 'bg-amber-500', badge: 'badge-medium' },
                { label: 'Hard', count: hard, bar: 'bg-rose-500', badge: 'badge-hard' },
              ].map((item) => (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className={item.badge}>{item.label}</span>
                    <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                      {item.count}{' '}
                      <span className="text-slate-400 font-normal">({pct(item.count)}%)</span>
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct(item.count)}%` }}
                      transition={{ duration: 0.65, ease: 'easeOut' }}
                      className={`h-full rounded-full ${item.bar}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* LeetCode Sync Panel */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: 0.16 }}
            className="glass-panel p-6 lg:col-span-2 flex flex-col justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-base">LeetCode Sync</h2>
                <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-emerald-500">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Live
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Enter your LeetCode handle to refresh solved counts and leaderboard score.
              </p>
            </div>

            <form onSubmit={handleSync} className="space-y-3">
              <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-100/75 dark:bg-slate-900/75 px-3.5 pt-2 pb-2.5 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 transition">
                <label className="block text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  LeetCode Username
                </label>
                <input
                  value={lcInput}
                  onChange={(e) => setLcInput(e.target.value)}
                  placeholder="e.g. tourist"
                  className="w-full bg-transparent font-mono text-sm pt-0.5 focus:outline-none"
                />
              </div>

              <motion.button
                whileTap={{ scale: 0.98 }}
                data-cursor="Sync"
                type="submit"
                disabled={syncing || !lcInput.trim()}
                className="btn-shimmer w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-2xl bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-500 transition shadow-lg shadow-indigo-600/20 disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
                {syncing ? 'Syncing Stats...' : 'Sync LeetCode Stats'}
              </motion.button>
            </form>

            <AnimatePresence>
              {message && (
                <motion.p
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-xs text-emerald-500 font-medium"
                >
                  {message}
                </motion.p>
              )}
              {error && (
                <motion.p
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-xs text-rose-500 font-medium"
                >
                  {error}
                </motion.p>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* 12-Week Study Consistency Strip */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.34, delay: 0.2 }}
          className="glass-panel p-6 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-bold text-sm flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-emerald-500" />
              12-Week Consistency
            </h2>
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400">
              <span>Less</span>
              <span className="w-2.5 h-2.5 rounded-sm bg-slate-200 dark:bg-slate-800" />
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500/35" />
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500/70" />
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
              <span>More</span>
            </div>
          </div>

          <div className="grid grid-flow-col grid-rows-7 gap-1.5 w-fit max-w-full overflow-x-auto pb-1">
            {heatmapDays.map((d) => (
              <div
                key={d.key}
                title={`${d.key}: ${d.count} solved`}
                className={`w-3.5 h-3.5 rounded-[4px] transition-transform hover:scale-125 ${cellColor(d.count)}`}
              />
            ))}
          </div>
        </motion.div>

        {/* Quick Launchpad */}
        <div className="grid sm:grid-cols-3 gap-4">
          {quickLinks.map((q, idx) => (
            <motion.div
              key={q.to}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.24 + idx * 0.05 }}
              whileHover={{ y: -3 }}
            >
              <Link
                to={q.to}
                data-cursor={q.cursor}
                className="stat-card group flex items-center justify-between gap-3 h-full"
              >
                <div className="flex items-center gap-3.5">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${q.accent}`}>
                    <q.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm">{q.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{q.desc}</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 group-hover:translate-x-1 transition shrink-0" />
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
