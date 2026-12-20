import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Layers,
  Search,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  BookOpen,
  Flame,
  Binary,
  SlidersHorizontal,
  GitBranch,
  Cpu,
  Zap,
  Trophy,
  Play,
} from 'lucide-react';
import api from '../api';
import PageHeader from '../components/PageHeader';

const DIFFICULTY_FILTERS = ['All', 'Easy', 'Medium', 'Hard'];

const TOPIC_THEMES = {
  arrays: {
    icon: Layers,
    bar: 'from-indigo-500 via-sky-500 to-cyan-400',
    chip: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20',
    glow: 'hover:border-indigo-500/50 hover:shadow-indigo-500/10',
  },
  'binary search': {
    icon: Binary,
    bar: 'from-violet-500 via-purple-500 to-fuchsia-400',
    chip: 'bg-violet-500/10 text-violet-500 border-violet-500/20',
    glow: 'hover:border-violet-500/50 hover:shadow-violet-500/10',
  },
  'sliding window': {
    icon: SlidersHorizontal,
    bar: 'from-amber-400 via-orange-500 to-rose-400',
    chip: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    glow: 'hover:border-amber-500/50 hover:shadow-amber-500/10',
  },
  greedy: {
    icon: Zap,
    bar: 'from-emerald-400 via-teal-500 to-cyan-500',
    chip: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
    glow: 'hover:border-emerald-500/50 hover:shadow-emerald-500/10',
  },
  heaps: {
    icon: Cpu,
    bar: 'from-sky-400 via-blue-500 to-indigo-500',
    chip: 'bg-sky-500/10 text-sky-500 border-sky-500/20',
    glow: 'hover:border-sky-500/50 hover:shadow-sky-500/10',
  },
  backtracking: {
    icon: GitBranch,
    bar: 'from-rose-400 via-pink-500 to-purple-500',
    chip: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
    glow: 'hover:border-rose-500/50 hover:shadow-rose-500/10',
  },
};

const DEFAULT_THEME = {
  icon: Sparkles,
  bar: 'from-indigo-500 via-sky-500 to-emerald-400',
  chip: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20',
  glow: 'hover:border-indigo-500/50 hover:shadow-indigo-500/10',
};

function getTheme(title) {
  const key = String(title || '').trim().toLowerCase();
  return TOPIC_THEMES[key] || DEFAULT_THEME;
}

function buildSheetsFromProblems(problems) {
  const map = new Map();
  for (const p of problems) {
    const names =
      Array.isArray(p.sheets) && p.sheets.length > 0
        ? p.sheets
        : [p.topic || 'Core DSA'];

    for (const raw of names) {
      const key = String(raw || '').trim();
      if (!key) continue;
      if (!map.has(key)) {
        map.set(key, {
          id: key,
          title: key,
          category: Array.isArray(p.sheets) && p.sheets.length ? 'Sheet' : 'Topic',
          difficulty: p.difficulty || 'Medium',
          description: `Master ${key} patterns with curated interview-grade problems.`,
          problems: [],
        });
      }
      map.get(key).problems.push(p);
    }
  }
  return Array.from(map.values());
}

function ProgressRing({ percent }) {
  const r = 24;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - percent / 100);

  return (
    <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
      <svg className="w-16 h-16 -rotate-90" viewBox="0 0 60 60">
        <circle
          cx="30"
          cy="30"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          className="text-slate-200 dark:text-slate-800"
        />
        <motion.circle
          cx="30"
          cy="30"
          r={r}
          fill="none"
          stroke="url(#ringGrad)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.75, ease: 'easeOut' }}
        />
        <defs>
          <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>
        </defs>
      </svg>
      <span className="absolute text-xs font-mono font-black">{percent}%</span>
    </div>
  );
}

export default function Sheets() {
  const [sheets, setSheets] = useState([]);
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    api
      .get('/api/problems')
      .then(({ data }) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : data?.problems || [];
        setSheets(buildSheetsFromProblems(list));
      })
      .catch((err) => {
        if (!active) return;
        const status = err.response?.status;
        setError(
          err.response?.data?.error ||
            (status
              ? `Failed to load practice sheets (HTTP ${status}).`
              : 'Failed to load practice sheets.')
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const enrichedSheets = useMemo(() => {
    return sheets.map((s) => {
      let easy = 0;
      let medium = 0;
      let hard = 0;
      let solved = 0;

      s.problems.forEach((p) => {
        const d = String(p.difficulty || '').toLowerCase();
        if (d === 'easy') easy += 1;
        else if (d === 'hard') hard += 1;
        else medium += 1;
        if (p.solved) solved += 1;
      });

      const total = s.problems.length;
      const percent = total > 0 ? Math.min(100, Math.round((solved / total) * 100)) : 0;
      const completed = total > 0 && solved === total;

      return { ...s, easy, medium, hard, solved, total, percent, completed };
    });
  }, [sheets]);

  const filteredSheets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedSheets.filter((sheet) => {
      const title = (sheet.title || '').toLowerCase();
      const desc = (sheet.description || '').toLowerCase();
      const matchesSearch = !q || title.includes(q) || desc.includes(q);
      const matchesDiff =
        difficulty === 'All' ||
        (difficulty === 'Easy' && sheet.easy > 0) ||
        (difficulty === 'Medium' && sheet.medium > 0) ||
        (difficulty === 'Hard' && sheet.hard > 0);
      return matchesSearch && matchesDiff;
    });
  }, [enrichedSheets, search, difficulty]);

  const featuredSheet = useMemo(() => {
    const unfinished = enrichedSheets.filter((s) => !s.completed && s.total > 0);
    if (!unfinished.length) return enrichedSheets[0] || null;
    // Prefer the track closest to completion, otherwise the largest track
    return [...unfinished].sort((a, b) => b.percent - a.percent || b.total - a.total)[0];
  }, [enrichedSheets]);

  const summary = useMemo(() => {
    let totalProblems = 0;
    let solvedCount = 0;
    const seen = new Set();
    enrichedSheets.forEach((s) => {
      s.problems.forEach((p) => {
        const id = String(p._id || p.id || p.title);
        if (seen.has(id)) return;
        seen.add(id);
        totalProblems += 1;
        if (p.solved) solvedCount += 1;
      });
    });
    const clearedTracks = enrichedSheets.filter((s) => s.completed).length;
    return {
      tracks: enrichedSheets.length,
      totalProblems,
      solvedCount,
      clearedTracks,
      overallPct: totalProblems > 0 ? Math.round((solvedCount / totalProblems) * 100) : 0,
    };
  }, [enrichedSheets]);

  return (
    <div className="relative min-h-[calc(100vh-3.5rem)] bg-code-grid overflow-hidden">
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[50rem] h-[22rem] rounded-full bg-indigo-500/15 blur-3xl animate-aurora" />

      <div className="relative max-w-6xl mx-auto px-4 py-8 space-y-6">
        <PageHeader
          icon={Layers}
          badge="CodeConverge · Curated Tracks"
          title="Practice Sheets"
          subtitle="Pick a track, crush every pattern, and watch your completion ring fill up."
          action={
            <Link
              to="/problems"
              data-cursor="Bank"
              className="btn-shimmer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-950 text-white dark:bg-white dark:text-slate-950 text-xs font-semibold hover:opacity-90 transition shadow-sm"
            >
              <Sparkles className="w-3.5 h-3.5" />
              All Problems
            </Link>
          }
        />

        {/* Hero Spotlight: Recommended Next Track */}
        {!loading && featuredSheet && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="relative rounded-3xl border border-indigo-500/25 bg-gradient-to-br from-indigo-500/10 via-white/90 to-emerald-500/10 dark:from-indigo-500/15 dark:via-slate-900/90 dark:to-emerald-500/10 backdrop-blur-xl p-6 sm:p-7 overflow-hidden shadow-lg"
          >
            <div className="flex flex-wrap items-center justify-between gap-6">
              <div className="space-y-2.5 max-w-xl">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono uppercase tracking-wider bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-500/30">
                  <Flame className="w-3.5 h-3.5" />
                  {featuredSheet.completed ? 'All Tracks Cleared' : 'Recommended Next'}
                </span>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                  {featuredSheet.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  {featuredSheet.description} · {featuredSheet.solved} of {featuredSheet.total} solved
                </p>
              </div>

              <div className="flex items-center gap-5">
                <ProgressRing percent={featuredSheet.percent} />
                <Link
                  to={`/problems?sheet=${encodeURIComponent(featuredSheet.id)}`}
                  data-cursor="Resume"
                  className="btn-shimmer inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-500 transition shadow-lg shadow-indigo-600/25"
                >
                  <Play className="w-4 h-4 fill-current" />
                  {featuredSheet.solved > 0 ? 'Resume' : 'Start Track'}
                </Link>
              </div>
            </div>
          </motion.div>
        )}

        {/* Stats Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="stat-card py-4 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Tracks</p>
              <p className="text-2xl font-black mt-1">{summary.tracks}</p>
            </div>
            <Layers className="w-5 h-5 text-indigo-500 opacity-75" />
          </div>
          <div className="stat-card py-4 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Problems</p>
              <p className="text-2xl font-black mt-1">{summary.totalProblems}</p>
            </div>
            <BookOpen className="w-5 h-5 text-sky-500 opacity-75" />
          </div>
          <div className="stat-card py-4 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Solved</p>
              <p className="text-2xl font-black mt-1 text-emerald-500">{summary.solvedCount}</p>
            </div>
            <CheckCircle2 className="w-5 h-5 text-emerald-500 opacity-75" />
          </div>
          <div className="stat-card py-4 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Cleared</p>
              <p className="text-2xl font-black mt-1 text-amber-500">
                {summary.clearedTracks}/{summary.tracks}
              </p>
            </div>
            <Trophy className="w-5 h-5 text-amber-500 opacity-75" />
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="glass-panel p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex-1 min-w-56 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-100/75 dark:bg-slate-900/75 px-3.5 py-2 flex items-center gap-2.5 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 transition">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tracks (e.g. Arrays, Greedy, Binary Search)..."
              className="w-full bg-transparent text-sm focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80">
            {DIFFICULTY_FILTERS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDifficulty(d)}
                className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  difficulty === d
                    ? 'text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {difficulty === d && (
                  <motion.span
                    layoutId="sheetDiffPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-indigo-600"
                  />
                )}
                <span className="relative z-10">{d}</span>
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-500">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="glass-panel p-6 h-56 animate-pulse bg-slate-200/40 dark:bg-slate-800/40"
              />
            ))}
          </div>
        ) : filteredSheets.length === 0 ? (
          <div className="glass-panel p-12 text-center space-y-2">
            <BookOpen className="w-8 h-8 mx-auto text-slate-400" />
            <p className="font-bold text-sm">No matching tracks found</p>
            <p className="text-xs text-slate-500">
              Try clearing your search or selecting "All" difficulties.
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <AnimatePresence mode="popLayout">
              {filteredSheets.map((sheet, idx) => {
                const theme = getTheme(sheet.title);
                const Icon = theme.icon;

                return (
                  <motion.div
                    key={sheet.id}
                    layout
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.28, delay: Math.min(idx * 0.04, 0.24) }}
                    whileHover={{ y: -5 }}
                  >
                    <Link
                      to={`/problems?sheet=${encodeURIComponent(sheet.id)}`}
                      data-cursor={sheet.completed ? 'Review' : 'Open'}
                      className={`group relative flex flex-col justify-between gap-5 h-full rounded-2xl border border-slate-200/80 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden ${theme.glow}`}
                    >
                      {/* Top gradient accent bar */}
                      <div className={`h-1.5 w-full bg-gradient-to-r ${theme.bar}`} />

                      <div className="px-5 pb-5 flex flex-col justify-between gap-5 flex-1">
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <div
                              className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110 ${theme.chip}`}
                            >
                              <Icon className="w-5 h-5" />
                            </div>

                            {sheet.completed ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-500 border border-emerald-500/30">
                                <CheckCircle2 className="w-3 h-3" />
                                Cleared
                              </span>
                            ) : (
                              <span className="text-[11px] font-mono text-slate-400">
                                {sheet.total} Qs
                              </span>
                            )}
                          </div>

                          <div>
                            <h3 className="font-extrabold text-lg tracking-tight group-hover:text-indigo-500 transition-colors">
                              {sheet.title}
                            </h3>
                            <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                              {sheet.description}
                            </p>
                          </div>

                          {/* Difficulty breakdown pills */}
                          <div className="flex flex-wrap gap-1.5">
                            {sheet.easy > 0 && (
                              <span className="badge-easy">{sheet.easy} Easy</span>
                            )}
                            {sheet.medium > 0 && (
                              <span className="badge-medium">{sheet.medium} Med</span>
                            )}
                            {sheet.hard > 0 && (
                              <span className="badge-hard">{sheet.hard} Hard</span>
                            )}
                          </div>
                        </div>

                        <div className="space-y-2.5 pt-3 border-t border-slate-200/70 dark:border-slate-800/70">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-500">
                              {sheet.solved}/{sheet.total} solved
                            </span>
                            <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                              {sheet.percent}%
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${sheet.percent}%` }}
                              transition={{ duration: 0.65, ease: 'easeOut' }}
                              className={`h-full rounded-full bg-gradient-to-r ${theme.bar}`}
                            />
                          </div>
                          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 group-hover:text-indigo-500 transition">
                            <span>{sheet.solved > 0 ? 'Continue track' : 'Start solving'}</span>
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
