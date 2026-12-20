import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Code2,
  Search,
  ExternalLink,
  CheckCircle2,
  Circle,
  Bookmark,
  FileCode2,
  X,
  Layers,
  Sparkles,
  Shuffle,
  Zap,
  Flame,
  Trophy,
} from 'lucide-react';
import api from '../api';
import PageHeader from '../components/PageHeader';

const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'];
const STATUSES = ['All', 'Unsolved', 'Solved', 'Revision'];

function difficultyBadge(diff) {
  const d = String(diff || '').toLowerCase();
  if (d === 'easy') return 'badge-easy';
  if (d === 'hard') return 'badge-hard';
  return 'badge-medium';
}

function problemXp(diff) {
  const d = String(diff || '').toLowerCase();
  if (d === 'easy') return 10;
  if (d === 'hard') return 50;
  return 25;
}

export default function Problems() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSheet = searchParams.get('sheet') || '';

  const [problems, setProblems] = useState([]);
  const [search, setSearch] = useState('');
  const [topic, setTopic] = useState('All');
  const [sheetFilter, setSheetFilter] = useState(initialSheet);
  const [difficulty, setDifficulty] = useState('All');
  const [status, setStatus] = useState('All');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const [spotlightId, setSpotlightId] = useState('');

  const [activeNoteProblem, setActiveNoteProblem] = useState(null);
  const [noteText, setNoteText] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  useEffect(() => {
    setSheetFilter(searchParams.get('sheet') || '');
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    api
      .get('/api/problems')
      .then(({ data }) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : data?.problems || [];
        setProblems(list);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.error || 'Failed to load problems.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const topics = useMemo(() => {
    const set = new Set(problems.map((p) => p.topic).filter(Boolean));
    return ['All', ...Array.from(set)];
  }, [problems]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return problems.filter((p) => {
      const matchesTopic = topic === 'All' || p.topic === topic;
      const sheetList = Array.isArray(p.sheets) && p.sheets.length ? p.sheets : [p.topic];
      const matchesSheet =
        !sheetFilter ||
        sheetList.some((s) => String(s || '').toLowerCase() === sheetFilter.toLowerCase());
      const matchesDiff =
        difficulty === 'All' ||
        String(p.difficulty || '').toLowerCase() === difficulty.toLowerCase();
      const matchesStatus =
        status === 'All' ||
        (status === 'Solved' && Boolean(p.solved)) ||
        (status === 'Unsolved' && !p.solved) ||
        (status === 'Revision' && Boolean(p.revision));
      const matchesSearch =
        !q ||
        String(p.title || '').toLowerCase().includes(q) ||
        String(p.topic || '').toLowerCase().includes(q);
      return matchesTopic && matchesSheet && matchesDiff && matchesStatus && matchesSearch;
    });
  }, [problems, search, topic, sheetFilter, difficulty, status]);

  const summary = useMemo(() => {
    const total = problems.length;
    const solved = problems.filter((p) => Boolean(p.solved)).length;
    const revisionCount = problems.filter((p) => Boolean(p.revision)).length;
    const earnedXp = problems.reduce((acc, p) => acc + (p.solved ? problemXp(p.difficulty) : 0), 0);
    const totalXp = problems.reduce((acc, p) => acc + problemXp(p.difficulty), 0);
    const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
    return { total, solved, revisionCount, earnedXp, totalXp, pct };
  }, [problems]);

  const pickRandomUnsolved = () => {
    const pool = filtered.filter((p) => !p.solved);
    if (!pool.length) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const id = pick._id || pick.id;
    setSpotlightId(id);
    const el = document.getElementById(`prob-${id}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const toggleSolved = async (problem) => {
    const id = problem._id || problem.id;
    if (!id || busyId === id) return;
    setBusyId(id);
    setError('');
    try {
      const { data } = await api.post(`/api/problems/${id}/toggle`);
      setProblems((prev) =>
        prev.map((item) =>
          (item._id || item.id) === id
            ? { ...item, solved: data?.solved ?? !item.solved }
            : item
        )
      );
      if (spotlightId === id) setSpotlightId('');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not update solve status.');
    } finally {
      setBusyId('');
    }
  };

  const toggleRevision = async (problem) => {
    const id = problem._id || problem.id;
    if (!id || busyId === id) return;
    setBusyId(id);
    setError('');
    try {
      const { data } = await api.post(`/api/problems/${id}/revision`);
      setProblems((prev) =>
        prev.map((item) =>
          (item._id || item.id) === id
            ? { ...item, revision: data?.revision ?? !item.revision }
            : item
        )
      );
    } catch (err) {
      setError(err.response?.data?.error || 'Could not update revision flag.');
    } finally {
      setBusyId('');
    }
  };

  const openSnapshot = (problem) => {
    setActiveNoteProblem(problem);
    setNoteText(problem.snapshot || problem.notes || '');
  };

  const saveSnapshot = async (e) => {
    e.preventDefault();
    if (!activeNoteProblem) return;
    const id = activeNoteProblem._id || activeNoteProblem.id;
    setSavingNote(true);
    try {
      await api.post(`/api/problems/${id}/snapshot`, { snapshot: noteText });
      setProblems((prev) =>
        prev.map((item) =>
          (item._id || item.id) === id ? { ...item, snapshot: noteText } : item
        )
      );
      setActiveNoteProblem(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save approach snapshot.');
    } finally {
      setSavingNote(false);
    }
  };

  const clearSheetFilter = () => {
    setSheetFilter('');
    const next = new URLSearchParams(searchParams);
    next.delete('sheet');
    setSearchParams(next);
  };

  return (
    <div className="relative min-h-[calc(100vh-3.5rem)] bg-code-grid overflow-hidden">
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[50rem] h-[20rem] rounded-full bg-indigo-500/15 blur-3xl animate-aurora" />

      <div className="relative max-w-6xl mx-auto px-4 py-8 space-y-6">
        <PageHeader
          icon={Code2}
          badge="CodeConverge · Problem Bank"
          title="Problems"
          subtitle="Level up your DSA XP, bookmark tricky patterns for revision, and log approach snapshots."
          action={
            <div className="flex items-center gap-2">
              <motion.button
                whileTap={{ scale: 0.96 }}
                type="button"
                data-cursor="Pick"
                onClick={pickRandomUnsolved}
                className="btn-shimmer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-500 transition shadow-md shadow-indigo-600/20"
              >
                <Shuffle className="w-3.5 h-3.5" />
                Pick Random
              </motion.button>
              <Link
                to="/sheets"
                data-cursor="Sheets"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-950 text-white dark:bg-white dark:text-slate-950 text-xs font-semibold hover:opacity-90 transition shadow-sm"
              >
                <Layers className="w-3.5 h-3.5" />
                Sheets
              </Link>
            </div>
          }
        />

        {/* XP & Progress Hero Strip */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative rounded-3xl border border-indigo-500/25 bg-gradient-to-br from-indigo-500/10 via-white/90 to-emerald-500/10 dark:from-indigo-500/15 dark:via-slate-900/90 dark:to-emerald-500/10 backdrop-blur-xl p-5 sm:p-6 space-y-4 shadow-lg"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/15 text-indigo-500 flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">XP Earned</p>
                <p className="text-xl font-black tracking-tight">
                  {summary.earnedXp} <span className="text-xs font-normal text-slate-400">/ {summary.totalXp}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Solved</p>
                <p className="text-xl font-black tracking-tight text-emerald-500">
                  {summary.solved} <span className="text-xs font-normal text-slate-400">/ {summary.total}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
                <Bookmark className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Revision</p>
                <p className="text-xl font-black tracking-tight text-amber-500">{summary.revisionCount}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-500 flex items-center justify-center shrink-0">
                <Trophy className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Completion</p>
                <p className="text-xl font-black tracking-tight text-sky-500">{summary.pct}%</p>
              </div>
            </div>
          </div>

          <div className="h-2.5 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${summary.pct}%` }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-400"
            />
          </div>
        </motion.div>

        {/* Active Sheet Chip */}
        {sheetFilter && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-2.5 text-xs">
            <span className="inline-flex items-center gap-2 font-semibold text-indigo-600 dark:text-indigo-300">
              <Sparkles className="w-3.5 h-3.5" />
              Filtered by track: <strong className="font-mono">{sheetFilter}</strong>
            </span>
            <button
              type="button"
              onClick={clearSheetFilter}
              className="inline-flex items-center gap-1 font-semibold hover:underline"
            >
              Clear <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Filter Toolbar */}
        <div className="glass-panel p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex-1 min-w-56 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-100/75 dark:bg-slate-900/75 px-3.5 py-2 flex items-center gap-2.5 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 transition">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search problem title or topic..."
                className="w-full bg-transparent text-sm focus:outline-none"
              />
            </div>

            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            >
              {topics.map((t) => (
                <option key={t} value={t}>
                  {t === 'All' ? 'All Topics' : t}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-1.5">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDifficulty(d)}
                  className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    difficulty === d
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {STATUSES.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatus(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    status === st
                      ? st === 'Revision'
                        ? 'bg-amber-400 text-slate-950 shadow-sm'
                        : 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>

        {error && (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-500">
            {error}
          </div>
        )}

        {/* Table */}
        <div className="glass-panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left table-pro">
              <thead>
                <tr>
                  <th className="w-14 text-center">Done</th>
                  <th>Problem</th>
                  <th>Topic</th>
                  <th>Difficulty</th>
                  <th className="w-20 text-center">XP</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                {loading ? (
                  [0, 1, 2, 3, 4].map((i) => (
                    <tr key={i}>
                      <td colSpan={6} className="py-4 px-4">
                        <div className="h-5 rounded bg-slate-200/60 dark:bg-slate-800/60 animate-pulse" />
                      </td>
                    </tr>
                  ))
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 px-4 text-center text-xs text-slate-500">
                      No problems match the current filters.
                    </td>
                  </tr>
                ) : (
                  filtered.map((p, idx) => {
                    const id = p._id || p.id || idx;
                    const isSolved = Boolean(p.solved);
                    const isRev = Boolean(p.revision);
                    const isSpotlight = spotlightId === id;
                    const xp = problemXp(p.difficulty);

                    return (
                      <motion.tr
                        key={id}
                        id={`prob-${id}`}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.18, delay: Math.min(idx * 0.02, 0.25) }}
                        className={`transition-colors ${
                          isSpotlight
                            ? 'bg-indigo-500/10 ring-1 ring-inset ring-indigo-500/40'
                            : isSolved
                              ? 'bg-emerald-500/[0.03]'
                              : ''
                        }`}
                      >
                        <td className="py-3.5 px-4 text-center">
                          <motion.button
                            whileTap={{ scale: 0.85 }}
                            type="button"
                            data-cursor={isSolved ? 'Undo' : 'Solve'}
                            disabled={busyId === id}
                            onClick={() => toggleSolved(p)}
                            aria-label={`Mark ${p.title} as ${isSolved ? 'unsolved' : 'solved'}`}
                            className="inline-flex items-center justify-center transition-transform hover:scale-110 disabled:opacity-50"
                          >
                            {isSolved ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                            ) : (
                              <Circle className="w-5 h-5 text-slate-400 hover:text-indigo-500" />
                            )}
                          </motion.button>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <span className={`font-semibold ${isSolved ? 'text-slate-700 dark:text-slate-200' : ''}`}>
                              {p.title}
                            </span>
                            {isSpotlight && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/15 text-indigo-500">
                                <Flame className="w-3 h-3" /> Picked
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                            {p.topic || 'General'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={difficultyBadge(p.difficulty)}>
                            {p.difficulty || 'Medium'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span
                            className={`text-xs font-mono font-bold ${
                              isSolved ? 'text-emerald-500' : 'text-slate-400'
                            }`}
                          >
                            +{xp}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-end gap-2">
                            <motion.button
                              whileTap={{ scale: 0.9 }}
                              type="button"
                              onClick={() => toggleRevision(p)}
                              title="Mark for revision"
                              className={`p-2 rounded-lg border transition ${
                                isRev
                                  ? 'border-amber-400/50 bg-amber-400/15 text-amber-500'
                                  : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-amber-500'
                              }`}
                            >
                              <Bookmark className="w-4 h-4" />
                            </motion.button>
                            <motion.button
                              whileTap={{ scale: 0.9 }}
                              type="button"
                              onClick={() => openSnapshot(p)}
                              title="Approach snapshot"
                              className={`p-2 rounded-lg border transition ${
                                p.snapshot
                                  ? 'border-indigo-500/40 bg-indigo-500/10 text-indigo-500'
                                  : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-indigo-500'
                              }`}
                            >
                              <FileCode2 className="w-4 h-4" />
                            </motion.button>
                            {p.url && (
                              <a
                                href={p.url}
                                target="_blank"
                                rel="noreferrer"
                                data-cursor="Code"
                                className="btn-shimmer inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-500 transition shadow-sm"
                              >
                                Solve
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Approach Snapshot Modal */}
      <AnimatePresence>
        {activeNoteProblem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setActiveNoteProblem(null)}
          >
            <motion.form
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={saveSnapshot}
              className="w-full max-w-lg rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-wider text-indigo-500">
                    Approach Snapshot
                  </p>
                  <h3 className="font-extrabold text-lg">{activeNoteProblem.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveNoteProblem(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <textarea
                rows={6}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Write key intuition, time/space complexity, or edge cases..."
                className="w-full rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3.5 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              />

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveNoteProblem(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingNote}
                  className="btn-shimmer px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-50"
                >
                  {savingNote ? 'Saving...' : 'Save Snapshot'}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
