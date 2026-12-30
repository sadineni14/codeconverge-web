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
  CalendarDays,
  Zap,
  Bell,
  Award,
  FolderGit2,
  GraduationCap,
  ChevronDown,
  ShieldCheck,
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
              stroke="#059669"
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
              stroke="#d97706"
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
              stroke="#e11d48"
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
        <p className="text-xl font-bold tracking-tight leading-none text-slate-900 dark:text-white">
          {total}
        </p>
        <p className="text-[10px] font-medium uppercase tracking-wider text-slate-500 mt-1">
          Solved
        </p>
      </div>
    </div>
  );
}

export default function Dashboard({ user, setUser }) {
  const [codingOpen, setCodingOpen] = useState(false);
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

  const heatmapDays = useMemo(() => {
    const map = {};
    if (Array.isArray(user?.dailyStudy)) {
      user.dailyStudy.forEach((entry) => {
        const rawDate = entry?.date || entry?.day;
        if (rawDate) {
          const key = new Date(rawDate).toISOString().slice(0, 10);
          map[key] = entry.count ?? entry.solved ?? (entry.seconds ? 1 : 0);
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
    if (count >= 4) return 'bg-emerald-600';
    if (count >= 2) return 'bg-emerald-500/75';
    if (count === 1) return 'bg-emerald-500/35';
    return 'bg-slate-200 dark:bg-slate-800';
  };

  const handleSync = async (e) => {
    e.preventDefault();
    const handle = lcInput.trim().replace(/^@/, '');
    if (!handle) return;

    setSyncing(true);
    setMessage('');
    setError('');
    try {
      const { data } = await api.post('/profile/sync-leetcode', {
        leetcodeUsername: handle,
        username: handle,
      });

      const nextUser = data?.user ?? data;
      if (nextUser && typeof nextUser === 'object') {
        setUser((prev) => ({
          ...prev,
          ...nextUser,
          leetcodeStats: nextUser.leetcodeStats ?? prev?.leetcodeStats,
          streak: nextUser.streak ?? prev?.streak,
          dailyStudy: nextUser.dailyStudy ?? prev?.dailyStudy,
        }));
      } else {
        const { data: me } = await api.get('/profile/me');
        setUser(me?.user ?? me);
      }

      setLcInput(nextUser?.leetcodeUsername || handle);
      const count = data?.syncSummary?.matchedProblems;
      setMessage(
        typeof count === 'number'
          ? `LeetCode stats synced (${count} matched problems).`
          : 'LeetCode stats synced successfully.'
      );
    } catch (err) {
      console.error('LeetCode sync failed:', err);
      const serverMsg = err.response?.data?.error || err.response?.data?.message;
      setError(
        serverMsg ||
          (err.response
            ? `Sync failed (HTTP ${err.response.status}).`
            : 'Network error while syncing LeetCode stats.')
      );
    } finally {
      setSyncing(false);
    }
  };

  const summaryCards = [
    {
      label: 'Department & Batch',
      value: user?.batch || 'CSBS',
      sub: user?.rollNumber ? `Roll: ${user.rollNumber}` : '2027 Cohort',
      badge: 'Active',
      badgeClass: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800',
      icon: ShieldCheck,
      iconClass: 'text-blue-700 bg-blue-50 dark:bg-blue-950/60 dark:text-blue-300',
    },
    {
      label: 'Placement Spotlight',
      value: '5 Placed',
      sub: '1 TCS · 1 CTS · 3 uLearn',
      badge: 'Updated',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
      icon: Award,
      iconClass: 'text-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-300',
    },
    {
      label: 'Coding Consistency',
      value: `${currentStreak} days`,
      sub: `Best streak: ${longestStreak} days`,
      badge: 'Habit',
      badgeClass: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
      icon: Flame,
      iconClass: 'text-amber-700 bg-amber-50 dark:bg-amber-950/60 dark:text-amber-300',
    },
    {
      label: 'Problems Solved',
      value: totalSolved,
      sub: user?.leetcodeUsername ? `@${user.leetcodeUsername} · ${weightedScore} pts` : 'Link in Coding hub',
      badge: 'Synced',
      badgeClass: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800',
      icon: CheckCircle2,
      iconClass: 'text-sky-700 bg-sky-50 dark:bg-sky-950/60 dark:text-sky-300',
    },
  ];

  const departmentSections = [
    {
      to: '/notices',
      title: 'Department Notices',
      desc: 'Exam schedules, circulars, and important parent updates.',
      icon: Bell,
      tone: 'text-blue-700 bg-blue-50 border-blue-100 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-900',
    },
    {
      to: '/placements',
      title: 'Placements & Advice',
      desc: 'Placed student stories, campus drives, and preparation notes.',
      icon: Award,
      tone: 'text-emerald-700 bg-emerald-50 border-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900',
    },
    {
      to: '/projects',
      title: 'Student Projects',
      desc: 'Browse verified builds, tech stacks, and repositories.',
      icon: FolderGit2,
      tone: 'text-indigo-700 bg-indigo-50 border-indigo-100 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-900',
    },
    {
      to: '/courses',
      title: 'Courses & Outcomes',
      desc: 'Core subjects, NPTEL/Cisco tracks, and academic milestones.',
      icon: GraduationCap,
      tone: 'text-amber-700 bg-amber-50 border-amber-100 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900',
    },
  ];

  const codingLinks = [
    { to: '/sheets', title: 'DSA Sheets', desc: 'Topic-wise placement tracks', icon: Layers },
    { to: '/problems', title: 'Problems', desc: 'Filterable practice bank', icon: Code2 },
    { to: '/leaderboard', title: 'Leaderboard', desc: 'Batch rank & score view', icon: Trophy },
  ];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
          <PageHeader
            icon={LayoutDashboard}
            badge="CSBS & IoT · Parent & Student Portal"
            title={`Welcome, ${user?.name || 'Student'}`}
            subtitle="Clear academic updates, placement milestones, and projects at a glance."
            action={
              <button
                type="button"
                onClick={() => setCodingOpen((prev) => !prev)}
                aria-expanded={codingOpen}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-sm font-semibold transition shadow-sm"
              >
                <Code2 className="w-4 h-4" />
                <span>Coding</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${codingOpen ? 'rotate-180' : ''}`}
                />
              </button>
            }
          />
        </div>

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {summaryCards.map((c, idx) => (
            <motion.div
              key={c.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.04 }}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c.iconClass}`}>
                  <c.icon className="w-5 h-5" />
                </div>
                <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${c.badgeClass}`}>
                  {c.badge}
                </span>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{c.label}</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5 tracking-tight">
                  {c.value}
                </p>
                <p className="text-xs text-slate-500 mt-1 truncate">{c.sub}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Primary Department Sections */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Department Overview
            </h2>
            <span className="text-xs text-slate-500">Updated for parents &amp; students</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {departmentSections.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="group rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-md transition flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className={`w-11 h-11 rounded-xl border flex items-center justify-center ${item.tone}`}>
                    <item.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white group-hover:text-blue-800 dark:group-hover:text-blue-300 transition">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-800 dark:text-blue-300">
                  Open section
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Collapsible Coding Hub (all coding tools & stats inside one button) */}
        <AnimatePresence initial={false}>
          {codingOpen && (
            <motion.section
              key="coding-hub"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <div className="rounded-2xl bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-900/70 p-6 shadow-sm space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Code2 className="w-4 h-4 text-blue-800 dark:text-blue-300" />
                      Coding Workspace
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      LeetCode breakdown, sync controls, practice sheets, and leaderboard.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {codingLinks.map((link) => (
                      <Link
                        key={link.to}
                        to={link.to}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-blue-50 hover:text-blue-800 transition"
                      >
                        <link.icon className="w-3.5 h-3.5" />
                        {link.title}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="grid lg:grid-cols-5 gap-5">
                  <div className="lg:col-span-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-5 flex flex-col sm:flex-row items-center gap-6">
                    <DifficultyDonut easy={easy} medium={medium} hard={hard} />

                    <div className="flex-1 w-full space-y-3.5">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
                          Difficulty Breakdown
                        </h3>
                        <span className="text-xs font-semibold text-blue-800 dark:text-blue-300 flex items-center gap-1">
                          <Zap className="w-3.5 h-3.5" />
                          {weightedScore} pts
                        </span>
                      </div>

                      {[
                        { label: 'Easy', count: easy, bar: 'bg-emerald-600' },
                        { label: 'Medium', count: medium, bar: 'bg-amber-500' },
                        { label: 'Hard', count: hard, bar: 'bg-rose-600' },
                      ].map((item) => (
                        <div key={item.label} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-700 dark:text-slate-300">
                              {item.label}
                            </span>
                            <span className="font-semibold text-slate-900 dark:text-slate-200">
                              {item.count} ({pct(item.count)}%)
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${pct(item.count)}%` }}
                              transition={{ duration: 0.6, ease: 'easeOut' }}
                              className={`h-full rounded-full ${item.bar}`}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-2 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-5 flex flex-col justify-between gap-4">
                    <div className="space-y-1">
                      <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
                        LeetCode Sync
                      </h3>
                      <p className="text-xs text-slate-500">
                        Refresh solved counts and weighted score for the leaderboard.
                      </p>
                    </div>

                    <form onSubmit={handleSync} className="space-y-3">
                      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 focus-within:border-blue-700 transition">
                        <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          LeetCode Username
                        </label>
                        <input
                          value={lcInput}
                          onChange={(e) => setLcInput(e.target.value)}
                          placeholder="e.g. tourist"
                          className="w-full bg-transparent text-sm pt-0.5 focus:outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={syncing || !lcInput.trim()}
                        className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-900 text-white font-semibold text-sm hover:bg-blue-800 transition disabled:opacity-50"
                      >
                        <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
                        {syncing ? 'Syncing Stats...' : 'Sync LeetCode Stats'}
                      </button>
                    </form>

                    {message && <p className="text-xs text-emerald-700 font-medium">{message}</p>}
                    {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold text-xs uppercase tracking-wider text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                      <CalendarDays className="w-4 h-4 text-emerald-600" />
                      12-Week Study Consistency
                    </h3>
                    <div className="flex items-center gap-1 text-[10px] text-slate-500">
                      <span>Less</span>
                      <span className="w-2.5 h-2.5 rounded-sm bg-slate-200 dark:bg-slate-800" />
                      <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500/35" />
                      <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500/75" />
                      <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600" />
                      <span>More</span>
                    </div>
                  </div>

                  <div className="grid grid-flow-col grid-rows-7 gap-1.5 w-fit max-w-full overflow-x-auto pb-1">
                    {heatmapDays.map((d) => (
                      <div
                        key={d.key}
                        title={`${d.key}: ${d.count} solved`}
                        className={`w-3.5 h-3.5 rounded-[4px] ${cellColor(d.count)}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}