import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  MessageSquareQuote,
  Search,
  Sparkles,
} from 'lucide-react';

const PLACED_STUDENTS = [
  {
    id: 1,
    name: 'Student 1 (TCS)',
    batch: '2027',
    branch: 'CSBS',
    company: 'TCS',
    role: 'Placed Student',
    package: 'TBD',
    accent: 'from-indigo-600/30 via-slate-900 to-slate-900',
    badge: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
    photo: 'https://api.dicebear.com/9.x/initials/svg?seed=TCS+1&backgroundColor=4f46e5',
    message:
      'Focus on NQT aptitude, core coding fundamentals, and explaining your logic clearly during the interview.',
  },
  {
    id: 2,
    name: 'Student 2 (CTS)',
    batch: '2027',
    branch: 'CSBS',
    company: 'CTS',
    role: 'Placed Student',
    package: 'TBD',
    accent: 'from-emerald-600/30 via-slate-900 to-slate-900',
    badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    photo: 'https://api.dicebear.com/9.x/initials/svg?seed=CTS+2&backgroundColor=059669',
    message:
      'Revise OOPs, DBMS, and be ready to walk through your projects end-to-end in the technical round.',
  },
  {
    id: 3,
    name: 'Student 3 (uLearn)',
    batch: '2027',
    branch: 'CSBS',
    company: 'uLearn',
    role: 'Placed Student',
    package: 'TBD',
    accent: 'from-violet-600/30 via-slate-900 to-slate-900',
    badge: 'bg-violet-500/20 text-violet-300 border-violet-500/40',
    photo: 'https://api.dicebear.com/9.x/initials/svg?seed=uLearn+3&backgroundColor=7c3aed',
    message:
      'Stay consistent with daily practice and communication skills—confidence matters a lot in interviews.',
  },
  {
    id: 4,
    name: 'Student 4 (uLearn)',
    batch: '2027',
    branch: 'CSBS',
    company: 'uLearn',
    role: 'Placed Student',
    package: 'TBD',
    accent: 'from-sky-600/30 via-slate-900 to-slate-900',
    badge: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
    photo: 'https://api.dicebear.com/9.x/initials/svg?seed=uLearn+4&backgroundColor=0284c7',
    message:
      'Keep your basics strong and practice solving problems under time pressure before the assessment.',
  },
  {
    id: 5,
    name: 'Student 5 (uLearn)',
    batch: '2027',
    branch: 'CSBS',
    company: 'uLearn',
    role: 'Placed Student',
    package: 'TBD',
    accent: 'from-amber-600/30 via-slate-900 to-slate-900',
    badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    photo: 'https://api.dicebear.com/9.x/initials/svg?seed=uLearn+5&backgroundColor=d97706',
    message:
      'Prepare a clear introduction and review the fundamentals of every skill you list on your resume.',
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
  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    if (activeTab !== 'students' || paused) return undefined;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % PLACED_STUDENTS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [activeTab, paused]);

  const currentStudent = PLACED_STUDENTS[currentIndex];

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + PLACED_STUDENTS.length) % PLACED_STUDENTS.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % PLACED_STUDENTS.length);
  };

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
              1 TCS • 1 CTS • 3 uLearn — meet our placed students and read their advice.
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

        {activeTab === 'students' && (
          <div
            className="space-y-5"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            {/* Side-by-side animated spotlight */}
            <div
              key={currentStudent.id}
              className={`relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br ${currentStudent.accent} shadow-2xl transition-all duration-500`}
            >
              <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
                {/* Big Photo Side */}
                <div className="md:col-span-5 relative min-h-[300px] md:min-h-[420px] bg-slate-900/60 overflow-hidden group">
                  <img
                    src={currentStudent.photo}
                    alt={currentStudent.name}
                    className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:via-transparent md:to-slate-950/40" />
                  <span
                    className={`absolute top-4 left-4 inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border backdrop-blur-md ${currentStudent.badge}`}
                  >
                    <Award className="w-3.5 h-3.5" />
                    Placed at {currentStudent.company}
                  </span>
                </div>

                {/* Details + Message Side */}
                <div className="md:col-span-7 p-6 md:p-10 flex flex-col justify-between gap-6">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs uppercase tracking-widest text-slate-400">
                          Spotlight {currentIndex + 1} of {PLACED_STUDENTS.length}
                        </p>
                        <h2 className="text-3xl md:text-4xl font-bold text-white mt-1">
                          {currentStudent.name}
                        </h2>
                        <p className="text-sm text-indigo-300 mt-1">
                          {currentStudent.branch} • {currentStudent.batch} Batch
                        </p>
                      </div>
                      <span className="shrink-0 text-sm font-semibold px-3 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        {currentStudent.package}
                      </span>
                    </div>

                    <div className="rounded-2xl bg-slate-950/60 border border-slate-800/80 p-5 space-y-2.5 backdrop-blur-sm">
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-400">
                        <MessageSquareQuote className="w-4 h-4" />
                        Message to Juniors
                      </div>
                      <p className="text-base md:text-lg text-slate-200 leading-relaxed">
                        “{currentStudent.message}”
                      </p>
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="flex items-center justify-between gap-4 pt-2">
                    <div className="flex items-center gap-2">
                      {PLACED_STUDENTS.map((s, idx) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setCurrentIndex(idx)}
                          aria-label={`View ${s.name}`}
                          className={`h-2 rounded-full transition-all duration-300 ${
                            idx === currentIndex
                              ? 'w-8 bg-indigo-500'
                              : 'w-2 bg-slate-700 hover:bg-slate-500'
                          }`}
                        />
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handlePrev}
                        aria-label="Previous student"
                        className="p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 hover:bg-slate-800 hover:border-indigo-500 transition"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={handleNext}
                        aria-label="Next student"
                        className="p-2.5 rounded-xl bg-indigo-600 border border-indigo-500 text-white hover:bg-indigo-500 transition"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Thumbnail Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {PLACED_STUDENTS.map((student, idx) => {
                const isActive = idx === currentIndex;
                return (
                  <button
                    key={student.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`flex items-center gap-3 p-3 rounded-2xl border text-left transition-all duration-300 ${
                      isActive
                        ? 'bg-indigo-600/20 border-indigo-500 shadow-lg shadow-indigo-500/15 -translate-y-1'
                        : 'bg-slate-900 border-slate-800 hover:border-slate-700 hover:-translate-y-0.5'
                    }`}
                  >
                    <img
                      src={student.photo}
                      alt={student.name}
                      className={`w-11 h-11 rounded-full object-cover transition-transform duration-300 ${
                        isActive ? 'ring-2 ring-indigo-400 scale-105' : 'opacity-80'
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{student.company}</p>
                      <p className="text-xs text-slate-400 truncate">{student.name}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'drives' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search company, role, or criteria..."
                  className="w-full rounded-lg bg-slate-900 border border-slate-800 pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 transition"
                />
              </div>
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
            </div>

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
          </div>
        )}
      </div>
    </div>
  );
}