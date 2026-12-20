import { useEffect, useState } from 'react';
import {
  Shield,
  Users,
  Search,
  UserPlus,
  KeyRound,
  Trash2,
  Edit3,
  X,
  LayoutDashboard,
  Megaphone,
  BookOpen,
  Pin,
  Plus,
  CheckCircle2,
  AlertCircle,
  Code2,
  GraduationCap,
  Cpu,
  ArrowUpRight,
  Sparkles,
  Clock,
  Activity,
} from 'lucide-react';

const API = import.meta.env.VITE_API_URL || '';

function authHeaders() {
  const token = localStorage.getItem('token') || '';
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

const inputCls =
  'w-full px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-slate-700/70 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition';

const primaryBtnCls =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 active:scale-[0.98] text-white text-sm font-semibold shadow-lg shadow-indigo-600/25 border border-indigo-400/20 transition cursor-pointer';

const secondaryBtnCls =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 active:scale-[0.98] border border-slate-700/80 text-slate-200 text-sm font-medium transition cursor-pointer';

export default function Admin() {
  const [tab, setTab] = useState('overview');
  const [overview, setOverview] = useState(null);
  const [students, setStudents] = useState([]);
  const [notices, setNotices] = useState([]);
  const [courses, setCourses] = useState([]);
  const [total, setTotal] = useState(0);

  const [q, setQ] = useState('');
  const [dept, setDept] = useState('ALL');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const [editing, setEditing] = useState(null);
  const [resetTarget, setResetTarget] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: '',
    email: '',
    password: '',
    rollNumber: '',
    dept: 'CSBS',
    batch: '',
    leetcodeUsername: '',
    role: 'student',
  });

  const [noticeForm, setNoticeForm] = useState({
    title: '',
    body: '',
    deptScope: 'ALL',
    category: 'General',
    pinned: false,
  });

  const [courseForm, setCourseForm] = useState({
    code: '',
    title: '',
    semester: 5,
    track: 'BOTH',
    facultyName: 'Dept. of CSBS&IOT',
  });

  async function loadAll() {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ limit: '50' });
      if (q.trim()) params.set('q', q.trim());
      if (dept !== 'ALL') params.set('dept', dept);
      if (roleFilter !== 'ALL') params.set('role', roleFilter);

      const [ovRes, stRes, ntRes, crRes] = await Promise.all([
        fetch(`${API}/api/admin/overview`, { headers: authHeaders() }),
        fetch(`${API}/api/admin/students?${params.toString()}`, { headers: authHeaders() }),
        fetch(`${API}/api/announcements`, { headers: authHeaders() }),
        fetch(`${API}/api/courses`, { headers: authHeaders() }),
      ]);

      const ovData = await ovRes.json();
      const stData = await stRes.json();
      if (!ovRes.ok) throw new Error(ovData.error || 'Failed to load overview');
      if (!stRes.ok) throw new Error(stData.error || 'Failed to load students');

      setOverview(ovData);
      setStudents(stData.items || []);
      setTotal(stData.total || 0);
      setNotices(ntRes.ok ? await ntRes.json() : []);
      setCourses(crRes.ok ? await crRes.json() : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, [dept, roleFilter]);

  async function handleCreateStudent(e) {
    e.preventDefault();
    setStatusMsg('');
    const res = await fetch(`${API}/api/admin/students`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(createForm),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || 'Create failed');
    setShowCreate(false);
    setCreateForm({
      name: '',
      email: '',
      password: '',
      rollNumber: '',
      dept: 'CSBS',
      batch: '',
      leetcodeUsername: '',
      role: 'student',
    });
    setStatusMsg(`Added ${data.email}`);
    loadAll();
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!editing) return;
    const res = await fetch(`${API}/api/admin/students/${editing._id}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({
        name: editing.name,
        rollNumber: editing.rollNumber,
        dept: editing.dept,
        batch: editing.batch,
        leetcodeUsername: editing.leetcodeUsername,
        role: editing.role,
        points: Number(editing.points || 0),
        streak: Number(editing.streak || 0),
      }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || 'Update failed');
    setEditing(null);
    setStatusMsg(`Updated ${data.email}`);
    loadAll();
  }

  async function handleResetPassword(e) {
    e.preventDefault();
    if (!resetTarget) return;
    const res = await fetch(`${API}/api/admin/students/${resetTarget._id}/reset-password`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({ newPassword }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || 'Password reset failed');
    setResetTarget(null);
    setNewPassword('');
    setStatusMsg(`Password reset for ${resetTarget.email}`);
  }

  async function handleDeleteStudent(student) {
    if (!window.confirm(`Delete ${student.name} (${student.email})?`)) return;
    const res = await fetch(`${API}/api/admin/students/${student._id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || 'Delete failed');
    setStatusMsg(`Deleted ${student.email}`);
    loadAll();
  }

  async function handleCreateNotice(e) {
    e.preventDefault();
    const res = await fetch(`${API}/api/announcements`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(noticeForm),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || 'Failed to publish notice');
    setNoticeForm({ title: '', body: '', deptScope: 'ALL', category: 'General', pinned: false });
    setStatusMsg(`Published notice: ${data.title}`);
    loadAll();
  }

  async function handleDeleteNotice(id) {
    if (!window.confirm('Delete this notice?')) return;
    const res = await fetch(`${API}/api/announcements/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (!res.ok) return setError('Failed to delete notice');
    setStatusMsg('Notice deleted');
    loadAll();
  }

  async function handleCreateCourse(e) {
    e.preventDefault();
    const res = await fetch(`${API}/api/courses`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify({
        ...courseForm,
        semester: Number(courseForm.semester),
      }),
    });
    const data = await res.json();
    if (!res.ok) return setError(data.error || 'Failed to add course');
    setCourseForm({ code: '', title: '', semester: 5, track: 'BOTH', facultyName: 'Dept. of CSBS&IOT' });
    setStatusMsg(`Added course ${data.code}`);
    loadAll();
  }

  async function handleDeleteCourse(id) {
    if (!window.confirm('Delete this course?')) return;
    const res = await fetch(`${API}/api/courses/${id}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (!res.ok) return setError('Failed to delete course');
    setStatusMsg('Course deleted');
    loadAll();
  }

  const csbsPct =
    overview && overview.totalStudents > 0
      ? Math.round((overview.csbsCount / overview.totalStudents) * 100)
      : 0;
  const iotPct =
    overview && overview.totalStudents > 0
      ? Math.round((overview.iotCount / overview.totalStudents) * 100)
      : 0;
  const lcPct =
    overview && overview.totalStudents > 0
      ? Math.round((overview.leetcodeLinked / overview.totalStudents) * 100)
      : 0;

  return (
    <div className="min-h-[calc(100vh-3.5rem)] relative overflow-hidden">
      {/* Subtle Ambient Glow */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10">
        <div className="absolute -top-32 left-1/4 w-[520px] h-[520px] rounded-full bg-indigo-600/12 blur-[120px]" />
        <div className="absolute top-1/3 -right-32 w-[420px] h-[420px] rounded-full bg-cyan-500/8 blur-[120px]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Hero Header Card */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900/95 via-slate-900/85 to-indigo-950/60 border border-slate-800/90 p-6 sm:p-7 shadow-2xl shadow-black/30">
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-indigo-400/50 to-transparent" />
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-indigo-300 bg-indigo-500/15 border border-indigo-500/25 px-3 py-1 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Department of CSBS &amp; IOT · Control Center
              </div>
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-gradient-to-br from-indigo-500/30 to-violet-500/20 border border-indigo-400/30 text-indigo-200">
                  <Shield className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                    Admin Dashboard
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-400">
                    Manage cohorts, publish circulars, curate courses, and monitor LeetCode readiness.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => setTab('notices')}
                className={secondaryBtnCls}
              >
                <Megaphone className="w-4 h-4 text-amber-400" /> Post Notice
              </button>
              <button
                onClick={() => {
                  setTab('students');
                  setShowCreate(true);
                }}
                className={primaryBtnCls}
              >
                <UserPlus className="w-4 h-4" /> Add Student
              </button>
            </div>
          </div>

          {/* Segmented Pill Tabs inside Hero */}
          <div className="mt-6 pt-5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap gap-1.5 p-1 rounded-2xl bg-slate-950/70 border border-slate-800">
              {[
                { id: 'overview', label: 'Overview', icon: LayoutDashboard, count: null },
                { id: 'students', label: 'Students', icon: Users, count: total },
                { id: 'notices', label: 'Notices', icon: Megaphone, count: notices.length },
                { id: 'courses', label: 'Courses', icon: BookOpen, count: courses.length },
              ].map(({ id, label, icon: Icon, count }) => {
                const active = tab === id;
                return (
                  <button
                    key={id}
                    onClick={() => setTab(id)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition cursor-pointer ${
                      active
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{label}</span>
                    {count !== null && (
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full tabular-nums ${
                          active ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              <span>Local Dev · Synced with MongoDB Atlas</span>
            </div>
          </div>
        </div>

        {/* Alerts */}
        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/35 text-rose-200 text-sm flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
            <button onClick={() => setError('')} className="p-1 rounded-lg hover:bg-rose-500/20 transition cursor-pointer">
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
            <button onClick={() => setStatusMsg('')} className="p-1 rounded-lg hover:bg-emerald-500/20 transition cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* OVERVIEW TAB */}
        {tab === 'overview' && overview && (
          <div className="space-y-6">
            {/* KPI Row */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
              {[
                { label: 'Students', val: overview.totalStudents, icon: Users, accent: 'text-indigo-300 bg-indigo-500/15 border-indigo-500/25', bar: 'via-indigo-500/60' },
                { label: 'CSBS Batch', val: overview.csbsCount, icon: GraduationCap, accent: 'text-violet-300 bg-violet-500/15 border-violet-500/25', bar: 'via-violet-500/60' },
                { label: 'IOT Batch', val: overview.iotCount, icon: Cpu, accent: 'text-cyan-300 bg-cyan-500/15 border-cyan-500/25', bar: 'via-cyan-500/60' },
                { label: 'LC Linked', val: overview.leetcodeLinked, icon: Code2, accent: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/25', bar: 'via-emerald-500/60' },
                { label: 'Notices', val: overview.totalNotices, icon: Megaphone, accent: 'text-amber-300 bg-amber-500/15 border-amber-500/25', bar: 'via-amber-500/60' },
                { label: 'Courses', val: overview.totalCourses, icon: BookOpen, accent: 'text-sky-300 bg-sky-500/15 border-sky-500/25', bar: 'via-sky-500/60' },
              ].map(({ label, val, icon: Icon, accent, bar }) => (
                <div
                  key={label}
                  className="relative overflow-hidden p-4 rounded-2xl bg-slate-900/80 border border-slate-800/90 hover:border-slate-700 hover:-translate-y-0.5 transition duration-200 shadow-lg shadow-black/20"
                >
                  <div className={`absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent ${bar} to-transparent`} />
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      {label}
                    </span>
                    <span className={`p-1.5 rounded-xl border ${accent}`}>
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  <div className="text-3xl font-extrabold mt-3 text-white tabular-nums tracking-tight">
                    {val}
                  </div>
                </div>
              ))}
            </div>

            {/* Main 2-Column Overview Grid */}
            <div className="grid lg:grid-cols-3 gap-5">
              {/* Cohort Analytics */}
              <div className="lg:col-span-2 p-6 rounded-2xl bg-slate-900/80 border border-slate-800/90 space-y-5 shadow-lg shadow-black/20">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-bold text-base text-white flex items-center gap-2">
                      <Activity className="w-4 h-4 text-indigo-400" /> Cohort Distribution &amp; Readiness
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">Live ratio of enrolled students across tracks and coding profiles</p>
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/25">
                    {lcPct}% LC Active
                  </span>
                </div>

                <div className="space-y-4">
                  {[
                    ['CSBS Students', overview.csbsCount, csbsPct, 'from-indigo-500 to-violet-500'],
                    ['IOT Students', overview.iotCount, iotPct, 'from-cyan-500 to-sky-400'],
                    ['LeetCode Profiles Linked', overview.leetcodeLinked, lcPct, 'from-emerald-500 to-teal-400'],
                  ].map(([label, count, pct, gradient]) => (
                    <div key={label} className="space-y-2">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="text-slate-200">{label}</span>
                        <span className="font-mono text-slate-300 tabular-nums">
                          {count} <span className="text-slate-500">({pct}%)</span>
                        </span>
                      </div>
                      <div className="h-3 rounded-full bg-slate-950/90 border border-slate-800/80 overflow-hidden p-0.5">
                        <div
                          className={`h-full rounded-full bg-gradient-to-r ${gradient} transition-all duration-500`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Quick Action Tiles */}
                <div className="pt-3 border-t border-slate-800/80 grid sm:grid-cols-3 gap-3">
                  <button
                    onClick={() => setTab('students')}
                    className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-800/60 text-left transition cursor-pointer group"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <Users className="w-4 h-4 text-indigo-400" />
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-indigo-300 transition" />
                    </div>
                    <div className="font-semibold text-sm text-white">Directory</div>
                    <div className="text-[11px] text-slate-400">Edit &amp; reset logins</div>
                  </button>
                  <button
                    onClick={() => setTab('notices')}
                    className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-amber-500/50 hover:bg-slate-800/60 text-left transition cursor-pointer group"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <Megaphone className="w-4 h-4 text-amber-400" />
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-amber-300 transition" />
                    </div>
                    <div className="font-semibold text-sm text-white">Circulars</div>
                    <div className="text-[11px] text-slate-400">Broadcast notices</div>
                  </button>
                  <button
                    onClick={() => setTab('courses')}
                    className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-sky-500/50 hover:bg-slate-800/60 text-left transition cursor-pointer group"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <BookOpen className="w-4 h-4 text-sky-400" />
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-sky-300 transition" />
                    </div>
                    <div className="font-semibold text-sm text-white">Catalog</div>
                    <div className="text-[11px] text-slate-400">Subjects &amp; tracks</div>
                  </button>
                </div>
              </div>

              {/* Recent Notices Preview */}
              <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800/90 space-y-4 shadow-lg shadow-black/20 flex flex-col">
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-base text-white flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400" /> Latest Notices
                  </h2>
                  <button
                    onClick={() => setTab('notices')}
                    className="text-xs font-medium text-indigo-400 hover:text-indigo-300 cursor-pointer"
                  >
                    View all
                  </button>
                </div>
                <div className="space-y-2.5 flex-1">
                  {notices.slice(0, 3).length === 0 ? (
                    <div className="p-6 rounded-xl bg-slate-950/50 border border-dashed border-slate-800 text-center text-xs text-slate-500">
                      No notices published yet.
                    </div>
                  ) : (
                    notices.slice(0, 3).map((n) => (
                      <div key={n._id} className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-1">
                        <div className="flex items-center gap-2">
                          {n.pinned && <Pin className="w-3 h-3 text-amber-400 shrink-0" />}
                          <div className="font-semibold text-xs text-white truncate">{n.title}</div>
                        </div>
                        <div className="text-[11px] text-slate-400 line-clamp-2">{n.body}</div>
                      </div>
                    ))
                  )}
                </div>
                <button
                  onClick={() => setTab('notices')}
                  className={`${secondaryBtnCls} w-full text-xs py-2`}
                >
                  <Plus className="w-3.5 h-3.5" /> Publish New Notice
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STUDENTS TAB */}
        {tab === 'students' && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/90 flex flex-wrap gap-3 items-center shadow-lg shadow-black/20">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  loadAll();
                }}
                className="flex-1 min-w-[240px] flex gap-2"
              >
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Search name, email, roll no, LeetCode..."
                    className={`${inputCls} pl-10`}
                  />
                </div>
                <button type="submit" className={secondaryBtnCls}>
                  Search
                </button>
              </form>
              <select value={dept} onChange={(e) => setDept(e.target.value)} className={`${inputCls} w-auto`}>
                <option value="ALL">All Depts</option>
                <option value="CSBS">CSBS</option>
                <option value="IOT">IOT</option>
              </select>
              <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className={`${inputCls} w-auto`}>
                <option value="ALL">All Roles</option>
                <option value="student">Student</option>
                <option value="faculty">Faculty</option>
                <option value="admin">Admin</option>
              </select>
              <span className="text-xs font-medium text-slate-400 ml-auto tabular-nums">
                Showing {students.length} of {total}
              </span>
            </div>

            <div className="rounded-2xl bg-slate-900/80 border border-slate-800/90 overflow-x-auto shadow-lg shadow-black/20">
              <table className="w-full text-sm text-left">
                <thead className="border-b border-slate-800 bg-slate-950/60 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-4 py-3.5">Student</th>
                    <th className="px-4 py-3.5">Roll No</th>
                    <th className="px-4 py-3.5">Dept / Batch</th>
                    <th className="px-4 py-3.5">LeetCode</th>
                    <th className="px-4 py-3.5">Role</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {loading ? (
                    <tr><td colSpan={6} className="p-8 text-center text-slate-400">Loading students...</td></tr>
                  ) : students.length === 0 ? (
                    <tr><td colSpan={6} className="p-8 text-center text-slate-400">No matching users found.</td></tr>
                  ) : (
                    students.map((s) => (
                      <tr key={s._id} className="hover:bg-slate-800/40 transition">
                        <td className="px-4 py-3.5">
                          <div className="font-semibold text-white">{s.name}</div>
                          <div className="text-xs text-slate-400">{s.email}</div>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-slate-300">{s.rollNumber || '—'}</td>
                        <td className="px-4 py-3.5 text-xs">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-md font-semibold ${
                              s.dept === 'IOT'
                                ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/25'
                                : 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/25'
                            }`}
                          >
                            {s.dept || '—'}
                          </span>
                          {s.batch && <span className="ml-2 text-slate-400">{s.batch}</span>}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs text-slate-300">{s.leetcodeUsername || '—'}</td>
                        <td className="px-4 py-3.5">
                          <span className="inline-flex px-2 py-0.5 rounded-md text-[11px] font-semibold uppercase tracking-wide bg-slate-800 text-slate-300 border border-slate-700">
                            {s.role}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                          <button
                            onClick={() => setEditing({ ...s })}
                            className="p-2 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white transition cursor-pointer"
                            title="Edit"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setResetTarget(s)}
                            className="p-2 rounded-lg bg-amber-500/15 hover:bg-amber-500/30 text-amber-300 border border-amber-500/25 transition cursor-pointer"
                            title="Reset Password"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteStudent(s)}
                            className="p-2 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 border border-rose-500/25 transition cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* NOTICES TAB */}
        {tab === 'notices' && (
          <div className="grid lg:grid-cols-3 gap-5">
            <form onSubmit={handleCreateNotice} className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800/90 space-y-3.5 h-fit shadow-lg shadow-black/20">
              <h2 className="font-semibold text-base text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-indigo-400" /> Publish Notice
              </h2>
              <input
                required
                placeholder="Notice title"
                value={noticeForm.title}
                onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                className={inputCls}
              />
              <textarea
                required
                rows={4}
                placeholder="Notice details..."
                value={noticeForm.body}
                onChange={(e) => setNoticeForm({ ...noticeForm, body: e.target.value })}
                className={inputCls}
              />
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={noticeForm.deptScope}
                  onChange={(e) => setNoticeForm({ ...noticeForm, deptScope: e.target.value })}
                  className={inputCls}
                >
                  <option value="ALL">ALL</option>
                  <option value="CSBS">CSBS</option>
                  <option value="IOT">IOT</option>
                </select>
                <select
                  value={noticeForm.category}
                  onChange={(e) => setNoticeForm({ ...noticeForm, category: e.target.value })}
                  className={inputCls}
                >
                  <option value="General">General</option>
                  <option value="Event">Event</option>
                  <option value="Placement">Placement</option>
                  <option value="Deadline">Deadline</option>
                </select>
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={noticeForm.pinned}
                  onChange={(e) => setNoticeForm({ ...noticeForm, pinned: e.target.checked })}
                  className="rounded border-slate-600 bg-slate-900 text-indigo-500 focus:ring-indigo-500"
                />
                Pin notice to top
              </label>
              <button type="submit" className={`${primaryBtnCls} w-full`}>
                Publish Notice
              </button>
            </form>

            <div className="lg:col-span-2 space-y-3">
              {notices.length === 0 ? (
                <div className="p-8 rounded-2xl bg-slate-900/80 border border-slate-800/90 text-center text-slate-400 text-sm">
                  No notices published yet.
                </div>
              ) : (
                notices.map((n) => (
                  <div
                    key={n._id}
                    className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/90 hover:border-slate-700 flex justify-between gap-4 transition shadow-lg shadow-black/20"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        {n.pinned && <Pin className="w-3.5 h-3.5 text-amber-400" />}
                        <span className="font-semibold text-sm text-white">{n.title}</span>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700">
                          {n.deptScope}
                        </span>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-300 border border-indigo-500/25">
                          {n.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">{n.body}</p>
                    </div>
                    <button
                      onClick={() => handleDeleteNotice(n._id)}
                      className="p-2 rounded-lg bg-rose-500/15 text-rose-300 hover:bg-rose-500/30 border border-rose-500/25 h-fit transition cursor-pointer"
                      title="Delete Notice"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* COURSES TAB */}
        {tab === 'courses' && (
          <div className="grid lg:grid-cols-3 gap-5">
            <form onSubmit={handleCreateCourse} className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800/90 space-y-3.5 h-fit shadow-lg shadow-black/20">
              <h2 className="font-semibold text-base text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-indigo-400" /> Add Course
              </h2>
              <input
                required
                placeholder="Course Code (e.g. CS301)"
                value={courseForm.code}
                onChange={(e) => setCourseForm({ ...courseForm, code: e.target.value })}
                className={inputCls}
              />
              <input
                required
                placeholder="Course Title"
                value={courseForm.title}
                onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                className={inputCls}
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="number"
                  min={1}
                  max={8}
                  placeholder="Semester"
                  value={courseForm.semester}
                  onChange={(e) => setCourseForm({ ...courseForm, semester: e.target.value })}
                  className={inputCls}
                />
                <select
                  value={courseForm.track}
                  onChange={(e) => setCourseForm({ ...courseForm, track: e.target.value })}
                  className={inputCls}
                >
                  <option value="BOTH">BOTH</option>
                  <option value="CSBS">CSBS</option>
                  <option value="IOT">IOT</option>
                </select>
              </div>
              <input
                placeholder="Faculty Name"
                value={courseForm.facultyName}
                onChange={(e) => setCourseForm({ ...courseForm, facultyName: e.target.value })}
                className={inputCls}
              />
              <button type="submit" className={`${primaryBtnCls} w-full`}>
                Add Course
              </button>
            </form>

            <div className="lg:col-span-2 grid sm:grid-cols-2 gap-3.5 h-fit">
              {courses.length === 0 ? (
                <div className="p-8 rounded-2xl bg-slate-900/80 border border-slate-800/90 text-center text-slate-400 text-sm sm:col-span-2">
                  No courses added yet.
                </div>
              ) : (
                courses.map((c) => (
                  <div
                    key={c._id}
                    className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/90 hover:border-slate-700 flex justify-between gap-3 transition shadow-lg shadow-black/20"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-300 border border-indigo-500/25">
                          {c.code}
                        </span>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700">
                          {c.track}
                        </span>
                      </div>
                      <div className="font-semibold text-sm text-white">{c.title}</div>
                      <div className="text-xs text-slate-400">Sem {c.semester} · {c.facultyName}</div>
                    </div>
                    <button
                      onClick={() => handleDeleteCourse(c._id)}
                      className="p-2 rounded-lg bg-rose-500/15 text-rose-300 hover:bg-rose-500/30 border border-rose-500/25 h-fit transition cursor-pointer"
                      title="Delete Course"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* MODALS */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleCreateStudent}
            className="bg-slate-900 border border-slate-700/80 shadow-2xl p-6 rounded-2xl w-full max-w-md space-y-3.5"
          >
            <div className="flex justify-between items-center pb-1">
              <h2 className="font-bold text-white flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-indigo-400" /> Add Student
              </h2>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {['name', 'email', 'password', 'rollNumber', 'batch', 'leetcodeUsername'].map((field) => (
              <input
                key={field}
                required={['name', 'email', 'password'].includes(field)}
                type={field === 'password' ? 'password' : 'text'}
                placeholder={field}
                value={createForm[field]}
                onChange={(e) => setCreateForm({ ...createForm, [field]: e.target.value })}
                className={inputCls}
              />
            ))}
            <div className="grid grid-cols-2 gap-2.5">
              <select value={createForm.dept} onChange={(e) => setCreateForm({ ...createForm, dept: e.target.value })} className={inputCls}>
                <option value="CSBS">CSBS</option>
                <option value="IOT">IOT</option>
              </select>
              <select value={createForm.role} onChange={(e) => setCreateForm({ ...createForm, role: e.target.value })} className={inputCls}>
                <option value="student">student</option>
                <option value="faculty">faculty</option>
                <option value="admin">admin</option>
              </select>
            </div>
            <div className="flex gap-2.5 pt-1">
              <button type="button" onClick={() => setShowCreate(false)} className={`${secondaryBtnCls} flex-1`}>
                Cancel
              </button>
              <button type="submit" className={`${primaryBtnCls} flex-1`}>
                Create Account
              </button>
            </div>
          </form>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleSaveEdit}
            className="bg-slate-900 border border-slate-700/80 shadow-2xl p-6 rounded-2xl w-full max-w-md space-y-3.5"
          >
            <div className="flex justify-between items-center pb-1">
              <h2 className="font-bold text-white truncate pr-2">Edit {editing.email}</h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {['name', 'rollNumber', 'batch', 'leetcodeUsername'].map((field) => (
              <input
                key={field}
                placeholder={field}
                value={editing[field] || ''}
                onChange={(e) => setEditing({ ...editing, [field]: e.target.value })}
                className={inputCls}
              />
            ))}
            <div className="grid grid-cols-2 gap-2.5">
              <select value={editing.dept || 'CSBS'} onChange={(e) => setEditing({ ...editing, dept: e.target.value })} className={inputCls}>
                <option value="CSBS">CSBS</option>
                <option value="IOT">IOT</option>
              </select>
              <select value={editing.role || 'student'} onChange={(e) => setEditing({ ...editing, role: e.target.value })} className={inputCls}>
                <option value="student">student</option>
                <option value="faculty">faculty</option>
                <option value="admin">admin</option>
              </select>
            </div>
            <div className="flex gap-2.5 pt-1">
              <button type="button" onClick={() => setEditing(null)} className={`${secondaryBtnCls} flex-1`}>
                Cancel
              </button>
              <button type="submit" className={`${primaryBtnCls} flex-1`}>
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {resetTarget && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleResetPassword}
            className="bg-slate-900 border border-slate-700/80 shadow-2xl p-6 rounded-2xl w-full max-w-sm space-y-3.5"
          >
            <div className="flex justify-between items-center pb-1">
              <h2 className="font-bold text-white flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-amber-400" /> Reset Password
              </h2>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-400">{resetTarget.email}</p>
            <input
              type="password"
              required
              minLength={6}
              placeholder="New password (min 6 chars)"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className={inputCls}
            />
            <div className="flex gap-2.5 pt-1">
              <button type="button" onClick={() => setResetTarget(null)} className={`${secondaryBtnCls} flex-1`}>
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-[0.98] text-slate-950 text-sm font-semibold transition cursor-pointer"
              >
                Set Password
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
