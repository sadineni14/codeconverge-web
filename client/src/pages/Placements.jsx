import { useMemo, useState } from 'react';
import { Award, Briefcase, MessageSquareQuote, Search, Sparkles, X } from 'lucide-react';

const PLACED_STUDENTS = [
  {
    id: 1,
    name: 'Ananya Reddy',
    batch: '2026',
    branch: 'CSBS',
    company: 'TCS Digital',
    role: 'System Engineer',
    package: '7.0 LPA',
    photo: 'https://api.dicebear.com/9.x/initials/svg?seed=Ananya+Reddy&backgroundColor=4f46e5',
    message:
      'Stay consistent with 2 LeetCode problems a day. For TCS Digital, focus strongly on arrays, strings, SQL joins, and explain your thought process clearly during the interview.',
  },
  {
    id: 2,
    name: 'Karthik Varma',
    batch: '2026',
    branch: 'CSBS',
    company: 'Cognizant GenC Next',
    role: 'Software Engineer',
    package: '6.75 LPA',
    photo: 'https://api.dicebear.com/9.x/initials/svg?seed=Karthik+Varma&backgroundColor=059669',
    message:
      'Don’t skip OOPs, DBMS, and basic project architecture. Being able to walk through your own project end-to-end made the biggest difference in my technical round.',
  },
  {
    id: 3,
    name: 'Sneha Nair',
    batch: '2026',
    branch: 'CSBS',
    company: 'BNP Paribas India',
    role: 'Software Engineer Intern',
    package: '30,000 / mo',
    photo: 'https://api.dicebear.com/9.x/initials/svg?seed=Sneha+Nair&backgroundColor=7c3aed',
    message:
      'Revise sliding window, binary search, and hash maps thoroughly. Practice mock interviews with friends so you stay calm when thinking out loud.',
  },
];

const INITIAL_DRIVES = [
  {
    id: 1,
    company: 'TCS',
    role: 'Ninja / Digital / Prime',
    type: 'Full-Time',
    ctc: '3.36 - 9.0 LPA',
    batch: '2027',
    eligibility: '60%+ throughout, no active backlogs',
    deadline: '2027-01-20',
    status: 'Upcoming',
    stages: ['NQT Aptitude', 'Coding', 'Technical + HR'],
  },
  {
    id: 2,
    company: 'Cognizant',
    role: 'GenC / GenC Next',
    type: 'Full-Time',
    ctc: '4.0 - 6.75 LPA',
    batch: '2027',
    eligibility: '60%+ in B.Tech, CSBS & allied branches',
    deadline: '2027-01-28',
    status: 'Open',
    stages: ['Communication', 'Aptitude', 'Technical Assessment'],
  },
  {
    id: 3,
    company: 'BNP Paribas India',
    role: 'Software Engineering Intern',
    type: 'Internship',
    ctc: '30,000 / month',
    batch: '2027',
    eligibility: '7.0+ CGPA, DSA & Core CS fundamentals',
    deadline: '2027-02-05',
    status: 'Open',
    stages: ['Online Assessment', 'Technical Interview', 'HR'],
  },
];

const STATUS_STYLES = {
  Open: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  Upcoming: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  Closed: 'bg-slate-500/15 text-slate-400 border-slate-500/30',
};

export default function Placements() {
  const [activeTab, setActiveTab] = useState('students');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedStudent, setSelectedStudent] = useState(null);

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return PLACED_STUDENTS.filter(
      (s) =>
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.company.toLowerCase().includes(q) ||
        s.role.toLowerCase().includes(q) ||
        s.message.toLowerCase().includes(q)
    );
  }, [search]);

  const filteredDrives = useMemo(() => {
    const q = search.trim().toLowerCase();
    return INITIAL_DRIVES.filter((d) => {
      const matchesQuery =
        !q ||
        d.company.toLowerCase().includes(q) ||
        d.role.toLowerCase().includes(q) ||
        d.eligibility.toLowerCase().includes(q);
      const matchesType = typeFilter === 'All' || d.type === typeFilter;
      const matchesStatus = statusFilter === 'All' || d.status === statusFilter;
      return matchesQuery && matchesType && matchesStatus;
    });
  }, [search, typeFilter, statusFilter]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 px-4 py-8 md:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              Hall of Fame & Campus Drives
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Placements</h1>
            <p className="text-slate-400 mt-1">
              Celebrate placed students, read their prep advice, and track upcoming campus drives.
            </p>
          </div>

          <div className="inline-flex rounded-xl bg-slate-900 border border-slate-800 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('students')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeTab === 'students'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Award className="w-4 h-4" />
              Placed Students ({PLACED_STUDENTS.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('drives')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeTab === 'drives'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Briefcase className="w-4 h-4" />
              Drives ({INITIAL_DRIVES.length})
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className={`relative ${activeTab === 'students' ? 'md:col-span-3' : ''}`}>
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                activeTab === 'students'
                  ? 'Search placed student, company, or advice...'
                  : 'Search company, role, or criteria...'
              }
              className="w-full rounded-lg bg-slate-900 border border-slate-800 pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 transition"
            />
          </div>

          {activeTab === 'drives' && (
            <>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="rounded-lg bg-slate-900 border border-slate-800 px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
              >
                <option value="All">All Types</option>
                <option value="Full-Time">Full-Time</option>
                <option value="Internship">Internship</option>
              </select>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg bg-slate-900 border border-slate-800 px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
              >
                <option value="All">All Statuses</option>
                <option value="Open">Open</option>
                <option value="Upcoming">Upcoming</option>
                <option value="Closed">Closed</option>
              </select>
            </>
          )}
        </div>

        {activeTab === 'students' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredStudents.map((student) => (
              <article
                key={student.id}
                onClick={() => setSelectedStudent(student)}
                className="group cursor-pointer rounded-2xl bg-slate-900 border border-slate-800 p-5 flex flex-col justify-between gap-4 transition-all duration-300 hover:-translate-y-1.5 hover:border-indigo-500/60 hover:shadow-xl hover:shadow-indigo-500/10"
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-3.5">
                    <div className="relative">
                      <img
                        src={student.photo}
                        alt={student.name}
                        className="w-14 h-14 rounded-full object-cover ring-2 ring-indigo-500/40 group-hover:ring-indigo-400 transition-all duration-300 group-hover:scale-105"
                      />
                      <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center shadow">
                        <Award className="w-3 h-3" />
                      </span>
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-lg font-semibold text-white truncate group-hover:text-indigo-300 transition">
                        {student.name}
                      </h2>
                      <p className="text-xs text-slate-400">
                        {student.branch} • {student.batch} Batch
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-950/70 border border-slate-800/80 p-3 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-indigo-400">{student.company}</p>
                      <p className="text-xs text-slate-400">{student.role}</p>
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 whitespace-nowrap">
                      {student.package}
                    </span>
                  </div>

                  <div className="relative pl-4 border-l-2 border-indigo-500/50">
                    <MessageSquareQuote className="w-4 h-4 text-indigo-400/70 mb-1" />
                    <p className="text-sm text-slate-300 line-clamp-3 leading-relaxed">
                      “{student.message}”
                    </p>
                  </div>
                </div>

                <div className="text-xs font-medium text-indigo-400 group-hover:translate-x-1 transition-transform">
                  Read full message →
                </div>
              </article>
            ))}
          </div>
        )}

        {activeTab === 'drives' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDrives.map((drive) => (
              <div
                key={drive.id}
                className="rounded-xl bg-slate-900 border border-slate-800 p-5 flex flex-col justify-between gap-4 transition-all duration-300 hover:-translate-y-1 hover:border-slate-700"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-semibold text-white">{drive.company}</h2>
                      <p className="text-sm text-indigo-400">{drive.role}</p>
                    </div>
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full border font-medium ${STATUS_STYLES[drive.status]}`}
                    >
                      {drive.status}
                    </span>
                  </div>

                  <div className="text-sm text-slate-300 space-y-1">
                    <p><span className="text-slate-500">Package:</span> {drive.ctc}</p>
                    <p><span className="text-slate-500">Type:</span> {drive.type} ({drive.batch} batch)</p>
                    <p><span className="text-slate-500">Eligibility:</span> {drive.eligibility}</p>
                    <p><span className="text-slate-500">Deadline:</span> {drive.deadline}</p>
                  </div>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {drive.stages.map((stage) => (
                      <span
                        key={stage}
                        className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300"
                      >
                        {stage}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    className="flex-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium py-2 transition"
                  >
                    View Details
                  </button>
                  <button
                    type="button"
                    className="rounded-lg border border-slate-700 hover:border-slate-500 text-slate-200 text-sm px-3 py-2 transition"
                  >
                    Prep
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {((activeTab === 'students' && filteredStudents.length === 0) ||
          (activeTab === 'drives' && filteredDrives.length === 0)) && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-10 text-center text-slate-400">
            No matching records found. Try clearing your search.
          </div>
        )}
      </div>

      {selectedStudent && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedStudent(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-700 p-6 space-y-5 shadow-2xl transition-all duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <img
                  src={selectedStudent.photo}
                  alt={selectedStudent.name}
                  className="w-16 h-16 rounded-full object-cover ring-2 ring-indigo-500"
                />
                <div>
                  <h3 className="text-xl font-bold text-white">{selectedStudent.name}</h3>
                  <p className="text-sm text-indigo-400">
                    {selectedStudent.company} • {selectedStudent.role}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {selectedStudent.branch} ({selectedStudent.batch} Batch) • {selectedStudent.package}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-indigo-400">
                <MessageSquareQuote className="w-4 h-4" />
                Message to Juniors
              </div>
              <p className="text-slate-200 leading-relaxed text-sm">
                “{selectedStudent.message}”
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}