import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, ArrowRight, CheckCircle2 } from 'lucide-react';
import api from '../api';

const STAGE_ORDER = [
  { stage: 'Stage 1 · Foundations', topics: ['Arrays', 'Two Pointers', 'Binary Search', 'Strings', 'Matrix', 'Bit Manipulation'] },
  { stage: 'Stage 2 · Core Patterns', topics: ['Sliding Window', 'Stacks', 'Linked Lists', 'Intervals'] },
  { stage: 'Stage 3 · Non-Linear DSA', topics: ['Trees', 'Tries', 'Heaps', 'Graphs'] },
  { stage: 'Stage 4 · Placement Mastery', topics: ['Greedy', 'Backtracking', 'Dynamic Programming'] },
];

export default function Roadmap({ user }) {
  const [problems, setProblems] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/api/problems')
      .then(({ data }) => setProblems(Array.isArray(data) ? data : []))
      .catch((err) => setError(err.response?.data?.error || 'Failed to load roadmap patterns.'));
  }, [user]);

  const topicStats = useMemo(() => {
    const map = new Map();
    for (const p of problems) {
      const entry = map.get(p.topic) || { topic: p.topic, total: 0, solved: 0 };
      entry.total += 1;
      if (p.status === 'solved') entry.solved += 1;
      map.set(p.topic, entry);
    }
    return map;
  }, [problems]);

  const groupedStages = useMemo(() => {
    const used = new Set();
    const sections = STAGE_ORDER.map((s) => {
      const cards = s.topics
        .filter((t) => topicStats.has(t))
        .map((t) => {
          used.add(t);
          return topicStats.get(t);
        });
      return { stage: s.stage, cards };
    }).filter((s) => s.cards.length > 0);

    const remaining = Array.from(topicStats.values()).filter((t) => !used.has(t.topic));
    if (remaining.length > 0) {
      sections.push({ stage: 'Additional Patterns', cards: remaining });
    }
    return sections;
  }, [topicStats]);

  const totalSolved = problems.filter((p) => p.status === 'solved').length;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Compass className="w-6 h-6 text-indigo-500" />
            DSA Pattern Roadmap
          </h1>
          <p className="text-sm text-slate-500">
            {totalSolved} / {problems.length} solved · Click any pattern to practice its problems separately
          </p>
        </div>
        <Link
          to="/problems"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-500"
        >
          All Problems
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {error && <p className="text-sm text-rose-500">{error}</p>}

      <div className="space-y-8">
        {groupedStages.map((section) => (
          <section key={section.stage} className="space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              {section.stage}
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {section.cards.map((t) => {
                const pct = t.total ? Math.round((t.solved / t.total) * 100) : 0;
                const done = t.total > 0 && t.solved === t.total;
                return (
                  <Link
                    key={t.topic}
                    to={`/problems?topic=${encodeURIComponent(t.topic)}`}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-indigo-500 transition space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-base flex items-center gap-2">
                        {done && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                        {t.topic}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        {t.solved}/{t.total}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full transition-all ${done ? 'bg-emerald-500' : 'bg-indigo-600'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="text-xs text-indigo-500 font-medium">Open {t.topic} problems →</p>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
