import { useMemo, useState } from 'react';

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
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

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
        <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Placements</h1>
            <p className="text-slate-400 mt-1">
              Track campus drives, eligibility criteria, deadlines, and interview rounds.
            </p>
          </div>
          <div className="text-sm text-slate-400">
            Showing <span className="text-white font-semibold">{filteredDrives.length}</span> drives
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search company, role, or criteria..."
            className="w-full rounded-lg bg-slate-900 border border-slate-800 px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
          />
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
              className="rounded-xl bg-slate-900 border border-slate-800 p-5 flex flex-col justify-between gap-4 hover:border-slate-700 transition"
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

        {filteredDrives.length === 0 && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-10 text-center text-slate-400">
            No drives match your filters. Try clearing your search.
          </div>
        )}
      </div>
    </div>
  );
}