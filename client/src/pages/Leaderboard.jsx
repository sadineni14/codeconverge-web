import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Trophy,
  Search,
  Download,
  Flame,
  Medal,
  Users,
  Sparkles,
  CheckCircle2,
  Swords,
  Crown,
  GraduationCap,
  Cpu,
} from 'lucide-react';
import api from '../api';
import PageHeader from '../components/PageHeader';

function ordinal(n) {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  const mod10 = n % 10;
  if (mod10 === 1) return `${n}st`;
  if (mod10 === 2) return `${n}nd`;
  if (mod10 === 3) return `${n}rd`;
  return `${n}th`;
}

function getScore(row) {
  if (typeof row?.weightedScore === 'number') return row.weightedScore;
  const stats = row?.leetcodeStats || {};
  const roadmapSolved = Number(row?.roadmapSolved || 0);
  return (
    Number(stats.easy || 0) * 1 +
    Number(stats.medium || 0) * 3 +
    Number(stats.hard || 0) * 5 +
    roadmapSolved * 2
  );
}

function getSolvedCount(row) {
  const stats = row?.leetcodeStats || {};
  if (typeof stats.totalSolved === 'number') return stats.totalSolved;
  return (
    Number(stats.easy || 0) +
    Number(stats.medium || 0) +
    Number(stats.hard || 0)
  );
}

function getDept(row) {
  const raw = String(row?.dept || row?.department || row?.track || '').toUpperCase();
  if (raw.includes('IOT') || raw.includes('IOE')) return 'IOT';
  return 'CSBS';
}

export default function Leaderboard({ user }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [metric, setMetric] = useState('score'); // 'score' | 'solved' | 'streak'
  const [search, setSearch] = useState('');

  const isAdmin = user?.role === 'admin' || user?.email === 'vucsbsiot@gmail.com';

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get('/leaderboard')
      .then((res) => {
        if (!active) return;
        const data = Array.isArray(res.data) ? res.data : res.data?.items || res.data?.leaderboard || [];
        setRows(data);
      })
      .catch(() => {
        if (active) setRows([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const battle = useMemo(() => {
    const csbsRows = rows.filter((r) => getDept(r) === 'CSBS');
    const iotRows = rows.filter((r) => getDept(r) === 'IOT');

    const csbsScore = csbsRows.reduce((sum, r) => sum + getScore(r), 0);
    const iotScore = iotRows.reduce((sum, r) => sum + getScore(r), 0);
    const csbsSolved = csbsRows.reduce((sum, r) => sum + getSolvedCount(r), 0);
    const iotSolved = iotRows.reduce((sum, r) => sum + getSolvedCount(r), 0);
    const csbsAvg = csbsRows.length ? Math.round(csbsScore / csbsRows.length) : 0;
    const iotAvg = iotRows.length ? Math.round(iotScore / iotRows.length) : 0;

    const totalScore = csbsScore + iotScore;
    const csbsPct = totalScore > 0 ? Math.round((csbsScore / totalScore) * 100) : 50;
    const iotPct = 100 - csbsPct;

    const leader =
      csbsScore === iotScore ? 'TIED' : csbsScore > iotScore ? 'CSBS' : 'IOT';
    const margin = Math.abs(csbsScore - iotScore);

    return {
      csbsCount: csbsRows.length,
      iotCount: iotRows.length,
      csbsScore,
      iotScore,
      csbsSolved,
      iotSolved,
      csbsAvg,
      iotAvg,
      csbsPct,
      iotPct,
      leader,
      margin,
    };
  }, [rows]);

  const ranked = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = rows.filter((r) => {
      const dept = getDept(r);
      if (deptFilter !== 'ALL' && dept !== deptFilter) return false;
      if (!q) return true;
      const hay = [r.name, r.rollNumber, r.leetcodeUsername, r.batch, dept]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });

    const sorted = [...filtered].sort((a, b) => {
      if (metric === 'solved') return getSolvedCount(b) - getSolvedCount(a);
      if (metric === 'streak') return Number(b.streak || 0) - Number(a.streak || 0);
      return getScore(b) - getScore(a);
    });

    return sorted.map((r, i) => ({
      ...r,
      rank: i + 1,
      deptNormalized: getDept(r),
      scoreVal: getScore(r),
      solvedVal: getSolvedCount(r),
      streakVal: Number(r.streak || 0),
    }));
  }, [rows, deptFilter, metric, search]);

  function exportCsv() {
    const headers = ['Rank', 'Name', 'Roll', 'Dept', 'Batch', 'LeetCode', 'Solved', 'Score', 'Streak'];
    const lines = [
      headers.join(','),
      ...ranked.map((r) =>
        [
          r.rank,
          `"${(r.name || '').replace(/"/g, '""')}"`,
          `"${(r.rollNumber || '').replace(/"/g, '""')}"`,
          r.deptNormalized,
          `"${(r.batch || '').replace(/"/g, '""')}"`,
          `"${(r.leetcodeUsername || '').replace(/"/g, '""')}"`,
          r.solvedVal,
          r.scoreVal,
          r.streakVal,
        ].join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `codeconverge-leaderboard-${deptFilter.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const topThree = ranked.slice(0, 3);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <PageHeader
        badge={isAdmin ? 'Admin Arena · Inter-Batch Rivalry' : 'Department Leaderboard'}
        title="CSBS vs IOT Coding Battle"
        subtitle="Live weighted scores, solved counts, and streaks across both cohorts."
        actions={
          <button
            onClick={exportCsv}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-sm font-semibold transition cursor-pointer"
          >
            <Download className="w-4 h-4 text-indigo-400" /> Export CSV
          </button>
        }
      />

      {/* CSBS vs IOT Head-to-Head Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/70 border border-slate-800 p-6 shadow-2xl"
      >
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-indigo-500 via-amber-400 to-cyan-400" />

        <div className="grid md:grid-cols-3 gap-5 items-center">
          {/* CSBS Side */}
          <div
            className={`p-5 rounded-2xl border transition ${
              battle.leader === 'CSBS'
                ? 'bg-indigo-500/15 border-indigo-400/50 shadow-lg shadow-indigo-600/15'
                : 'bg-slate-950/60 border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-300">
                <GraduationCap className="w-4 h-4" /> CSBS
              </span>
              {battle.leader === 'CSBS' && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                  <Crown className="w-3 h-3" /> Leading
                </span>
              )}
            </div>
            <div className="text-3xl font-extrabold text-white tabular-nums">
              {battle.csbsScore.toLocaleString()} <span className="text-xs font-medium text-slate-400">pts</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-400 tabular-nums">
              <span>{battle.csbsCount} students</span>
              <span>·</span>
              <span>{battle.csbsSolved} solved</span>
              <span>·</span>
              <span>avg {battle.csbsAvg}</span>
            </div>
          </div>

          {/* Center VS Tug-of-War */}
          <div className="text-center space-y-3 px-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950/80 border border-slate-700 text-xs font-bold uppercase tracking-widest text-amber-300">
              <Swords className="w-4 h-4" />
              {battle.leader === 'TIED' ? 'Deadlock Tie' : `${battle.leader} +${battle.margin} pts`}
            </div>

            <div className="space-y-1.5">
              <div className="h-3.5 rounded-full bg-slate-950 border border-slate-800 overflow-hidden flex">
                <div
                  className="h-full bg-gradient-to-r from-indigo-600 to-violet-500 transition-all duration-500"
                  style={{ width: `${battle.csbsPct}%` }}
                />
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 to-sky-500 transition-all duration-500"
                  style={{ width: `${battle.iotPct}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] font-mono font-semibold tabular-nums">
                <span className="text-indigo-300">CSBS {battle.csbsPct}%</span>
                <span className="text-cyan-300">IOT {battle.iotPct}%</span>
              </div>
            </div>
          </div>

          {/* IOT Side */}
          <div
            className={`p-5 rounded-2xl border transition ${
              battle.leader === 'IOT'
                ? 'bg-cyan-500/15 border-cyan-400/50 shadow-lg shadow-cyan-600/15'
                : 'bg-slate-950/60 border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
                <Cpu className="w-4 h-4" /> IOT
              </span>
              {battle.leader === 'IOT' && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                  <Crown className="w-3 h-3" /> Leading
                </span>
              )}
            </div>
            <div className="text-3xl font-extrabold text-white tabular-nums">
              {battle.iotScore.toLocaleString()} <span className="text-xs font-medium text-slate-400">pts</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-400 tabular-nums">
              <span>{battle.iotCount} students</span>
              <span>·</span>
              <span>{battle.iotSolved} solved</span>
              <span>·</span>
              <span>avg {battle.iotAvg}</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Top 3 Podium */}
      {!loading && topThree.length > 0 && (
        <div className="grid sm:grid-cols-3 gap-4">
          {topThree.map((r, idx) => {
            const medals = [
              { label: '1st Place', ring: 'border-amber-400/50 from-amber-500/15 to-slate-900', icon: 'text-amber-300' },
              { label: '2nd Place', ring: 'border-slate-400/40 from-slate-500/15 to-slate-900', icon: 'text-slate-200' },
              { label: '3rd Place', ring: 'border-orange-500/40 from-orange-500/15 to-slate-900', icon: 'text-orange-300' },
            ][idx];
            return (
              <div
                key={r._id || r.email || idx}
                className={`p-5 rounded-2xl bg-gradient-to-br ${medals.ring} border shadow-lg space-y-2`}
              >
                <div className="flex items-center justify-between">
                  <span className={`inline-flex items-center gap-1.5 text-xs font-bold ${medals.icon}`}>
                    <Medal className="w-4 h-4" /> {medals.label}
                  </span>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                      r.deptNormalized === 'IOT'
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                        : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                    }`}
                  >
                    {r.deptNormalized}
                  </span>
                </div>
                <div className="font-bold text-lg text-white truncate">{r.name}</div>
                <div className="text-xs text-slate-400 font-mono">
                  {r.rollNumber || 'No roll'} · {r.leetcodeUsername ? `@${r.leetcodeUsername}` : 'Unlinked'}
                </div>
                <div className="pt-2 flex items-center justify-between text-xs border-t border-slate-800/80 tabular-nums">
                  <span className="font-bold text-white">{r.scoreVal} pts</span>
                  <span className="text-slate-300">{r.solvedVal} solved</span>
                  <span className="inline-flex items-center gap-1 text-amber-300">
                    <Flame className="w-3.5 h-3.5" /> {r.streakVal}d
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Filter & Search Toolbar */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-wrap gap-3 items-center justify-between">
        <div className="inline-flex p-1 rounded-xl bg-slate-950 border border-slate-800 gap-1">
          {[
            ['ALL', 'All Cohorts'],
            ['CSBS', 'CSBS Only'],
            ['IOT', 'IOT Only'],
          ].map(([key, label]) => (
            <button
              key={key}
              onClick={() => setDeptFilter(key)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                deptFilter === key
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 items-center flex-1 sm:flex-initial justify-end">
          <div className="relative min-w-[210px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student or roll..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <select
            value={metric}
            onChange={(e) => setMetric(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100"
          >
            <option value="score">Sort: Weighted Score</option>
            <option value="solved">Sort: Total Solved</option>
            <option value="streak">Sort: Streak</option>
          </select>
        </div>
      </div>

      {/* Standings Table */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 overflow-x-auto shadow-lg">
        <table className="w-full text-sm text-left">
          <thead className="border-b border-slate-800 bg-slate-950/60 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-4 py-3.5">Rank</th>
              <th className="px-4 py-3.5">Student</th>
              <th className="px-4 py-3.5">Cohort</th>
              <th className="px-4 py-3.5">LeetCode</th>
              <th className="px-4 py-3.5 text-right">Solved</th>
              <th className="px-4 py-3.5 text-right">Streak</th>
              <th className="px-4 py-3.5 text-right">Score</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {loading ? (
              <tr><td colSpan={7} className="p-8 text-center text-slate-400">Loading arena standings...</td></tr>
            ) : ranked.length === 0 ? (
              <tr><td colSpan={7} className="p-8 text-center text-slate-400">No students match this filter.</td></tr>
            ) : (
              ranked.map((r) => (
                <tr key={r._id || r.email || r.rank} className="hover:bg-slate-800/40 transition">
                  <td className="px-4 py-3.5 font-mono text-xs font-bold text-slate-300">
                    {ordinal(r.rank)}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="font-semibold text-white flex items-center gap-1.5">
                      <span>{r.name}</span>
                      {r.leetcodeUsername && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                    </div>
                    <div className="text-xs text-slate-400 font-mono">{r.rollNumber || '—'}</div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-bold ${
                        r.deptNormalized === 'IOT'
                          ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/25'
                          : 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/25'
                      }`}
                    >
                      {r.deptNormalized}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-slate-300">
                    {r.leetcodeUsername ? `@${r.leetcodeUsername}` : '—'}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs text-slate-200 tabular-nums">
                    {r.solvedVal}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs text-amber-300 tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5" /> {r.streakVal}d
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-sm font-bold text-indigo-300 tabular-nums">
                    {r.scoreVal.toLocaleString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
