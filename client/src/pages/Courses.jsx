import { useEffect, useState } from 'react';
import { BookOpen, ExternalLink, Plus, Trash2 } from 'lucide-react';
import api from '../api';

const TRACKS = ['ALL', 'CSBS', 'IOT'];
const COURSE_TRACKS = ['BOTH', 'CSBS', 'IOT'];
const RESOURCE_TYPES = ['Syllabus', 'Lab', 'Notes', 'Timetable', 'Link'];

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [trackFilter, setTrackFilter] = useState('ALL');
  const [semesterFilter, setSemesterFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    code: '',
    title: '',
    semester: '5',
    track: 'BOTH',
    facultyName: '',
    facultyEmail: '',
    resourceLabel: '',
    resourceUrl: '',
    resourceType: 'Syllabus',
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

  const loadCourses = async (track = trackFilter, sem = semesterFilter) => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (track !== 'ALL') params.set('track', track);
      if (sem) params.set('semester', sem);
      const qs = params.toString() ? `?${params.toString()}` : '';
      const { data } = await api.get(`/api/courses${qs}`);
      setCourses(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load courses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCourses(trackFilter, semesterFilter);
  }, [trackFilter, semesterFilter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.code.trim() || !form.title.trim()) return;
    const resources =
      form.resourceLabel.trim() && form.resourceUrl.trim()
        ? [
            {
              label: form.resourceLabel.trim(),
              url: form.resourceUrl.trim(),
              type: form.resourceType,
            },
          ]
        : [];

    try {
      await api.post('/api/courses', {
        code: form.code.trim(),
        title: form.title.trim(),
        semester: Number(form.semester) || 1,
        track: form.track,
        facultyName: form.facultyName.trim(),
        facultyEmail: form.facultyEmail.trim(),
        resources,
      });
      setForm({
        code: '',
        title: '',
        semester: form.semester,
        track: form.track,
        facultyName: '',
        facultyEmail: '',
        resourceLabel: '',
        resourceUrl: '',
        resourceType: 'Syllabus',
      });
      loadCourses(trackFilter, semesterFilter);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save course');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/courses/${id}`);
      setCourses((prev) => prev.filter((c) => c._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete course');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-500 uppercase tracking-wider">
            <BookOpen className="w-3.5 h-3.5" />
            Department of CSBS&amp;IOT
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">Academic &amp; Course Hub</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80">
            {TRACKS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTrackFilter(t)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  trackFilter === t
                    ? 'bg-white dark:bg-slate-950 text-indigo-600 dark:text-indigo-400 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <select
            value={semesterFilter}
            onChange={(e) => setSemesterFilter(e.target.value)}
            className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-3 py-1.5 text-xs font-semibold"
          >
            <option value="">All Semesters</option>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
              <option key={s} value={s}>Sem {s}</option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-500">
          {error}
        </div>
      )}

      {isStaff && (
        <form onSubmit={handleCreate} className="glass-panel p-5 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold">
            <Plus className="w-4 h-4 text-indigo-500" />
            Add or Update Course
          </div>
          <div className="grid sm:grid-cols-4 gap-3">
            <input
              type="text"
              required
              placeholder="Code (e.g. CS301)"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Course title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="sm:col-span-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-3.5 py-2 text-sm"
            />
            <div className="flex gap-2">
              <input
                type="number"
                min={1}
                max={8}
                value={form.semester}
                onChange={(e) => setForm({ ...form, semester: e.target.value })}
                className="w-20 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-2.5 py-2 text-sm"
              />
              <select
                value={form.track}
                onChange={(e) => setForm({ ...form, track: e.target.value })}
                className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-2.5 py-2 text-sm"
              >
                {COURSE_TRACKS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-4 gap-3">
            <input
              type="text"
              placeholder="Faculty name"
              value={form.facultyName}
              onChange={(e) => setForm({ ...form, facultyName: e.target.value })}
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Resource label (e.g. Lab Manual)"
              value={form.resourceLabel}
              onChange={(e) => setForm({ ...form, resourceLabel: e.target.value })}
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-3.5 py-2 text-sm"
            />
            <input
              type="url"
              placeholder="https://resource-link"
              value={form.resourceUrl}
              onChange={(e) => setForm({ ...form, resourceUrl: e.target.value })}
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-3.5 py-2 text-sm"
            />
            <div className="flex gap-2">
              <select
                value={form.resourceType}
                onChange={(e) => setForm({ ...form, resourceType: e.target.value })}
                className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-2.5 py-2 text-sm"
              >
                {RESOURCE_TYPES.map((rt) => (
                  <option key={rt} value={rt}>{rt}</option>
                ))}
              </select>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-500 transition whitespace-nowrap"
              >
                Save
              </button>
            </div>
          </div>
        </form>
      )}

      {loading ? (
        <div className="glass-panel p-8 text-center text-sm text-slate-500">Loading courses...</div>
      ) : courses.length === 0 ? (
        <div className="glass-panel p-8 text-center text-sm text-slate-500">
          No courses match this filter yet.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {courses.map((c) => (
            <article key={c._id} className="glass-panel p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[11px] font-semibold">
                    <span className="px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-500 font-mono">
                      {c.code}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                      Sem {c.semester} · {c.track}
                    </span>
                  </div>
                  <h2 className="text-base font-bold">{c.title}</h2>
                </div>
                {isStaff && (
                  <button
                    type="button"
                    onClick={() => handleDelete(c._id)}
                    title="Delete course"
                    className="p-2 rounded-lg border border-rose-500/30 text-rose-500 hover:bg-rose-500/10"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {c.facultyName && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Faculty: <span className="font-medium text-slate-700 dark:text-slate-200">{c.facultyName}</span>
                </p>
              )}

              {Array.isArray(c.resources) && c.resources.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {c.resources.map((r, idx) => (
                    <a
                      key={`${r.url}-${idx}`}
                      href={r.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                    >
                      <span>{r.label}</span>
                      <span className="text-[10px] text-slate-400">({r.type})</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
