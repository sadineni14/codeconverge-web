import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bell,
  Pin,
  Plus,
  Trash2,
  Search,
  Megaphone,
  AlertCircle,
  CheckCircle2,
  X,
  Clock,
  Sparkles,
} from 'lucide-react';
import api from '../api';
import PageHeader from '../components/PageHeader';

const DEPTS = ['ALL', 'CSBS', 'IOT'];
const CATEGORIES = ['General', 'Placement', 'Exam', 'Event', 'Deadline'];

const categoryStyles = {
  General: 'bg-slate-800/90 text-slate-300 border-slate-700',
  Placement: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25',
  Exam: 'bg-violet-500/15 text-violet-300 border-violet-500/25',
  Event: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/25',
  Deadline: 'bg-rose-500/15 text-rose-300 border-rose-500/25',
};

const deptStyles = {
  ALL: 'bg-amber-500/15 text-amber-300 border-amber-500/25',
  CSBS: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/25',
  IOT: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/25',
};

const inputCls =
  'w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-700/70 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition';

const primaryBtnCls =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 active:scale-[0.98] text-white text-sm font-semibold shadow-lg shadow-indigo-600/25 border border-indigo-400/20 transition cursor-pointer';

export default function Notices() {
  const [items, setItems] = useState([]);
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    title: '',
    body: '',
    deptScope: 'ALL',
    category: 'General',
    pinned: false,
  });

  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  })();

  const isStaff =
    user?.role === 'admin' ||
    user?.role === 'faculty' ||
    user?.email === 'vucsbsiot@gmail.com';

  const loadNotices = async (scope = deptFilter) => {
    setLoading(true);
    setError('');
    try {
      const qs = scope === 'ALL' ? '' : `?dept=${encodeURIComponent(scope)}`;
      const { data } = await api.get(`/api/announcements${qs}`);
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Could not load notices');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotices(deptFilter);
  }, [deptFilter]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setStatusMsg('');
    try {
      await api.post('/api/announcements', form);
      setForm({
        title: '',
        body: '',
        deptScope: 'ALL',
        category: 'General',
        pinned: false,
      });
      setStatusMsg('Notice published successfully.');
      await loadNotices(deptFilter);
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Failed to publish notice');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this notice?')) return;
    setError('');
    setStatusMsg('');
    try {
      await api.delete(`/api/announcements/${id}`);
      setStatusMsg('Notice deleted.');
      setItems((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Failed to delete notice');
    }
  };

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...items]
      .filter((n) => {
        if (categoryFilter !== 'ALL' && n.category !== categoryFilter) return false;
        if (!q) return true;
        return `${n.title || ''} ${n.body || ''} ${n.category || ''} ${n.deptScope || ''}`
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  }, [items, categoryFilter, search]);

  const pinnedCount = items.filter((n) => n.pinned).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <PageHeader
        badge="Department of CSBS & IOT · Circulars"
        title="Notices & Announcements"
        subtitle="Stay updated on placements, exams, coding events, and batch deadlines."
        actions={
          <div className="inline-flex items-center gap-3 px-4 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <Bell className="w-3.5 h-3.5 text-indigo-400" />
              <strong className="text-white tabular-nums">{items.length}</strong> total
            </span>
            <span className="text-slate-700">|</span>
            <span className="inline-flex items-center gap-1.5">
              <Pin className="w-3.5 h-3.5 text-amber-400" />
              <strong className="text-white tabular-nums">{pinnedCount}</strong> pinned
            </span>
          </div>
        }
      />

      {/* Alerts */}
      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/35 text-rose-200 text-sm flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError('')} className="p-1 rounded-lg hover:bg-rose-500/20 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      {statusMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-200 text-sm flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{statusMsg}</span>
          </div>
          <button onClick={() => setStatusMsg('')} className="p-1 rounded-lg hover:bg-emerald-500/20 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/90 flex flex-wrap gap-3 items-center justify-between shadow-lg shadow-black/20">
        <div className="inline-flex p-1 rounded-xl bg-slate-950 border border-slate-800 gap-1">
          {DEPTS.map((d) => (
            <button
              key={d}
              onClick={() => setDeptFilter(d)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                deptFilter === d
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {d === 'ALL' ? 'All Cohorts' : d}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 items-center flex-1 sm:flex-initial justify-end">
          <div className="relative min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notices..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100"
          >
            <option value="ALL">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Content */}
      <div className={`grid gap-6 ${isStaff ? 'lg:grid-cols-3' : 'grid-cols-1'}`}>
        {/* Staff Compose Form */}
        {isStaff && (
          <form
            onSubmit={handleSubmit}
            className="p-6 rounded-2xl bg-gradient-to-br from-slate-900/95 to-indigo-950/30 border border-slate-800/90 space-y-4 h-fit shadow-xl shadow-black/25 sticky top-20"
          >
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-indigo-500/15 border border-indigo-500/25 text-indigo-300">
                <Megaphone className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-bold text-base text-white">Publish Notice</h2>
                <p className="text-[11px] text-slate-400">Visible immediately to students</p>
              </div>
            </div>

            <div className="space-y-3">
              <input
                required
                placeholder="Notice title..."
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className={inputCls}
              />
              <textarea
                required
                rows={4}
                placeholder="Write announcement details, links, or deadlines..."
                value={form.body}
                onChange={(e) => setForm({ ...form, body: e.target.value })}
                className={inputCls}
              />
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={form.deptScope}
                  onChange={(e) => setForm({ ...form, deptScope: e.target.value })}
                  className={inputCls}
                >
                  {DEPTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className={inputCls}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer select-none pt-1">
                <input
                  type="checkbox"
                  checked={form.pinned}
                  onChange={(e) => setForm({ ...form, pinned: e.target.checked })}
                  className="rounded border-slate-600 bg-slate-900 text-indigo-500 focus:ring-indigo-500"
                />
                <span>Pin this notice to the top</span>
              </label>
            </div>

            <button type="submit" disabled={submitting} className={`${primaryBtnCls} w-full disabled:opacity-60`}>
              <Plus className="w-4 h-4" /> {submitting ? 'Publishing...' : 'Publish Notice'}
            </button>
          </form>
        )}

        {/* Notices Feed */}
        <div className={`${isStaff ? 'lg:col-span-2' : ''} space-y-3.5`}>
          {loading ? (
            <div className="p-10 rounded-2xl bg-slate-900/75 border border-slate-800/90 text-center text-slate-400 text-sm">
              Loading department notices...
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="p-12 rounded-2xl bg-slate-900/75 border border-dashed border-slate-800 text-center space-y-2">
              <Sparkles className="w-6 h-6 text-slate-600 mx-auto" />
              <div className="text-sm font-semibold text-slate-300">No notices found</div>
              <div className="text-xs text-slate-500">Try clearing your filters or check back later.</div>
            </div>
          ) : (
            filteredItems.map((n, idx) => (
              <motion.div
                key={n._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.03 }}
                className={`relative overflow-hidden p-5 rounded-2xl border transition shadow-lg shadow-black/20 ${
                  n.pinned
                    ? 'bg-gradient-to-br from-slate-900/95 via-slate-900/85 to-amber-950/20 border-amber-500/35 hover:border-amber-400/50'
                    : 'bg-slate-900/80 border-slate-800/90 hover:border-slate-700'
                }`}
              >
                {n.pinned && (
                  <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />
                )}

                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {n.pinned && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          <Pin className="w-3 h-3" /> Pinned
                        </span>
                      )}
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold border ${
                          deptStyles[n.deptScope] || deptStyles.ALL
                        }`}
                      >
                        {n.deptScope || 'ALL'}
                      </span>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                          categoryStyles[n.category] || categoryStyles.General
                        }`}
                      >
                        {n.category || 'General'}
                      </span>
                      {n.createdAt && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 ml-auto">
                          <Clock className="w-3 h-3" />
                          {new Date(n.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      )}
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
                      {n.title}
                    </h3>
                    <p className="text-sm text-slate-300/90 leading-relaxed whitespace-pre-wrap">
                      {n.body}
                    </p>
                  </div>

                  {isStaff && (
                    <button
                      onClick={() => handleDelete(n._id)}
                      className="p-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 border border-rose-500/25 h-fit transition cursor-pointer shrink-0"
                      title="Delete Notice"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
