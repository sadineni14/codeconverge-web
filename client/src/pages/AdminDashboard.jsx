import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Upload, GitCompare, Download, ShieldAlert, CheckCircle2 } from 'lucide-react';
import api from '../api';

function parseBulkProblems(rawText = '') {
  const trimmed = rawText.trim();
  if (!trimmed) return [];

  if (trimmed.startsWith('[')) {
    const parsed = JSON.parse(trimmed);
    if (!Array.isArray(parsed)) throw new Error('JSON input must be an array.');
    return parsed
      .filter((p) => p?.title && p?.topic && p?.url)
      .map((p, idx) => ({
        title: String(p.title).trim(),
        topic: String(p.topic).trim(),
        difficulty: ['Easy', 'Medium', 'Hard'].includes(p.difficulty) ? p.difficulty : 'Easy',
        url: String(p.url).trim(),
        order: Number.isFinite(Number(p.order)) ? Number(p.order) : idx + 1,
      }));
  }

  return trimmed
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, idx) => {
      const parts = line.split(',').map((s) => s.trim());
      if (idx === 0 && parts[0]?.toLowerCase() === 'title') return null;
      const [title, topic, difficulty, url, order] = parts;
      if (!title || !topic || !url) return null;
      return {
        title,
        topic,
        difficulty: ['Easy', 'Medium', 'Hard'].includes(difficulty) ? difficulty : 'Easy',
        url,
        order: Number.isFinite(Number(order)) ? Number(order) : idx + 1,
      };
    })
    .filter(Boolean);
}

function formatDuration(seconds = 0) {
  const sec = Math.max(0, Number(seconds) || 0);
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return mins > 0 ? `${mins}m ${rem}s` : `${rem}s`;
}

export default function AdminDashboard({ user }) {
  const [problems, setProblems] = useState([]);
  const [bulkInput, setBulkInput] = useState(
    'Valid Parentheses,Stacks,Easy,https://leetcode.com/problems/valid-parentheses/\nMerge Intervals,Arrays,Medium,https://leetcode.com/problems/merge-intervals/'
  );
  const [importing, setImporting] = useState(false);
  const [importStatus, setImportStatus] = useState('');

  const [selectedProblemId, setSelectedProblemId] = useState('');
  const [submissions, setSubmissions] = useState([]);
  const [leftId, setLeftId] = useState('');
  const [rightId, setRightId] = useState('');
  const [comparing, setComparing] = useState(false);

  const [downloading, setDownloading] = useState('');
  const [error, setError] = useState('');

  const loadProblems = async () => {
    const { data } = await api.get('/api/problems');
    const list = Array.isArray(data) ? data : [];
    setProblems(list);
    if (list.length > 0 && !selectedProblemId) {
      setSelectedProblemId(list[0]._id);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      loadProblems().catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    if (!selectedProblemId || user?.role !== 'admin') return;
    setComparing(true);
    setError('');
    api
      .get('/api/admin/compare', { params: { problemId: selectedProblemId } })
      .then(({ data }) => {
        const rows = Array.isArray(data) ? data : [];
        setSubmissions(rows);
        setLeftId(rows[0]?._id || '');
        setRightId(rows[1]?._id || rows[0]?._id || '');
      })
      .catch((err) => {
        setError(err.response?.data?.error || 'Could not load submissions for comparison.');
        setSubmissions([]);
      })
      .finally(() => setComparing(false));
  }, [selectedProblemId, user]);

  const previewCount = useMemo(() => {
    try {
      return parseBulkProblems(bulkInput).length;
    } catch {
      return null;
    }
  }, [bulkInput]);

  const leftSub = submissions.find((s) => s._id === leftId) || null;
  const rightSub = submissions.find((s) => s._id === rightId) || null;

  const handleBulkImport = async (e) => {
    e.preventDefault();
    setError('');
    setImportStatus('');
    setImporting(true);
    try {
      const parsed = parseBulkProblems(bulkInput);
      if (parsed.length === 0) {
        throw new Error('No valid problem rows found. Use JSON array or Title,Topic,Difficulty,URL.');
      }
      const { data } = await api.post('/api/admin/problems/bulk', { problems: parsed });
      setImportStatus(`Imported ${data.inserted} of ${data.received} submitted problems.`);
      await loadProblems();
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Bulk import failed.');
    } finally {
      setImporting(false);
    }
  };

  const handleDownload = async (endpoint, filename, key) => {
    setError('');
    setDownloading(key);
    try {
      const response = await api.get(endpoint, { responseType: 'blob' });
      const blob = new Blob([response.data]);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.response?.data?.error || `Failed to download ${filename}.`);
    } finally {
      setDownloading('');
    }
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="rounded-2xl border border-amber-500/40 bg-white dark:bg-slate-900 p-8 text-center space-y-4">
          <ShieldAlert className="w-10 h-10 text-amber-500 mx-auto" />
          <h1 className="text-2xl font-bold">Admin Access Required</h1>
          <p className="text-sm text-slate-500">
            Sign in with an account promoted to <code>role: "admin"</code> in MongoDB Atlas to import problems, compare code, and export cohort reports.
          </p>
          <Link
            to="/auth"
            className="inline-block px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold"
          >
            Go to Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Admin Command Center</h1>
          <p className="text-sm text-slate-500">
            {problems.length} roadmap problems active · Bulk import, code comparison, and exports
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={downloading === 'lb'}
            onClick={() =>
              handleDownload('/api/profile/leaderboard.csv', 'codeconverge-leaderboard.csv', 'lb')
            }
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            {downloading === 'lb' ? 'Exporting...' : 'Leaderboard CSV'}
          </button>
          <button
            type="button"
            disabled={downloading === 'sub-csv'}
            onClick={() =>
              handleDownload('/api/admin/export?format=csv', 'codingclub-submissions.csv', 'sub-csv')
            }
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-500 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            {downloading === 'sub-csv' ? 'Exporting...' : 'Submissions CSV'}
          </button>
          <button
            type="button"
            disabled={downloading === 'sub-json'}
            onClick={() =>
              handleDownload('/api/admin/export?format=json', 'codingclub-submissions.json', 'sub-json')
            }
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 text-white text-xs font-semibold hover:bg-slate-700 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            {downloading === 'sub-json' ? 'Exporting...' : 'Submissions JSON'}
          </button>
        </div>
      </div>

      {error && <p className="text-sm text-rose-500 font-medium">{error}</p>}
      {importStatus && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{importStatus}</span>
        </div>
      )}

      {/* Bulk Problem Import */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Upload className="w-5 h-5 text-indigo-500" />
            <h2 className="text-lg font-bold">Bulk Add Problems (CSV or JSON)</h2>
          </div>
          <span className="text-xs text-slate-500">
            {previewCount === null ? 'Invalid JSON syntax' : `${previewCount} valid problem(s) detected`}
          </span>
        </div>

        <form onSubmit={handleBulkImport} className="space-y-3">
          <textarea
            rows={6}
            value={bulkInput}
            onChange={(e) => setBulkInput(e.target.value)}
            placeholder="Title,Topic,Difficulty,URL (or paste a JSON array of problem objects)"
            className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"
          />
          <button
            type="submit"
            disabled={importing}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-500 disabled:opacity-50"
          >
            {importing ? 'Importing...' : 'Import Problems to Atlas'}
          </button>
        </form>
      </section>

      {/* Side-by-Side Code Comparison */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <GitCompare className="w-5 h-5 text-amber-500" />
            <h2 className="text-lg font-bold">Student Code Comparison</h2>
          </div>
          <select
            value={selectedProblemId}
            onChange={(e) => setSelectedProblemId(e.target.value)}
            className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
          >
            {problems.map((p) => (
              <option key={p._id} value={p._id}>
                {p.title} ({p.topic})
              </option>
            ))}
          </select>
        </div>

        {comparing ? (
          <p className="text-sm text-slate-500">Loading submissions...</p>
        ) : submissions.length === 0 ? (
          <p className="text-sm text-slate-500">No saved code snapshots for this problem yet.</p>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-500 mb-1">Student A</label>
                <select
                  value={leftId}
                  onChange={(e) => setLeftId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                >
                  {submissions.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.user?.name || 'Student'} ({s.user?.rollNumber || '-'}) · {formatDuration(s.timeSpentSeconds)} · {s.similarityPercent}% max sim
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">Student B</label>
                <select
                  value={rightId}
                  onChange={(e) => setRightId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                >
                  {submissions.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.user?.name || 'Student'} ({s.user?.rollNumber || '-'}) · {formatDuration(s.timeSpentSeconds)} · {s.similarityPercent}% max sim
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {[
                { label: 'Left Submission', sub: leftSub },
                { label: 'Right Submission', sub: rightSub },
              ].map(({ label, sub }) => (
                <div
                  key={label}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden"
                >
                  <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/70 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold">{sub?.user?.name || label}</span>
                      <span className="text-slate-500 ml-2">
                        {sub?.language || 'code'} · {formatDuration(sub?.timeSpentSeconds)}
                      </span>
                    </div>
                    {sub && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 font-semibold">
                        {sub.similarityPercent}% sim
                      </span>
                    )}
                  </div>
                  <pre className="p-4 text-xs font-mono overflow-x-auto bg-slate-950 text-slate-100 min-h-64 max-h-96">
                    <code>{sub?.code || '// No code snapshot'}</code>
                  </pre>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
