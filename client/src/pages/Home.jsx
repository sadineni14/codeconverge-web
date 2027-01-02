import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Bell,
  Code2,
  FolderGit2,
  GraduationCap,
  MapPin,
} from 'lucide-react';

const STATS = [
  { label: 'Placed Spotlight', value: '5', detail: '1 TCS · 1 CTS · 3 uLearn' },
  { label: 'Student Projects', value: 'Live', detail: 'Repos & tech stack filters' },
  { label: 'Department', value: 'CSBS & IoT', detail: '2027 graduating cohort' },
  { label: 'Access', value: 'Public', detail: 'Sign in only for Coding' },
];

const CARDS = [
  {
    to: '/notices',
    title: 'Notices',
    desc: 'Academic circulars, timetables, and parent updates.',
    icon: Bell,
  },
  {
    to: '/placements',
    title: 'Placements',
    desc: 'Placed student spotlight, advice, and campus drives.',
    icon: Award,
  },
  {
    to: '/projects',
    title: 'Projects',
    desc: 'Student builds, stacks, and repository links.',
    icon: FolderGit2,
  },
  {
    to: '/courses',
    title: 'Courses',
    desc: 'Core subjects, certifications, and outcomes.',
    icon: GraduationCap,
  },
];

export default function Home({ user }) {
  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-10">
      <section className="rounded-2xl bg-white border border-slate-200 p-8 md:p-12 shadow-sm">
        <div className="max-w-3xl space-y-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#9A3412]">
            VFSTR · CSBS &amp; IoT Department
          </p>
          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-slate-900 leading-tight">
            Department portal for students, parents, and faculty.
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            View notices, placement highlights, student projects, and course tracks openly. Sign in
            only when you need DSA sheets, problems, or the leaderboard.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              to="/placements"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-900 text-white text-sm font-medium hover:bg-blue-800 transition"
            >
              Explore Placements
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to={user ? '/dashboard' : '/auth'}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-sm font-medium hover:bg-slate-50 transition"
            >
              <Code2 className="w-4 h-4" />
              {user ? 'Open Coding' : 'Coding Sign In'}
            </Link>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STATS.map((s) => (
          <div key={s.label} className="rounded-2xl bg-white border border-slate-200 p-5">
            <p className="text-xs text-slate-500">{s.label}</p>
            <p className="text-2xl font-semibold text-slate-900 mt-1">{s.value}</p>
            <p className="text-xs text-slate-500 mt-1">{s.detail}</p>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {CARDS.map((card) => (
          <Link
            key={card.to}
            to={card.to}
            className="group rounded-2xl bg-white border border-slate-200 p-6 hover:border-slate-300 hover:shadow-sm transition flex flex-col justify-between gap-6"
          >
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-slate-100 text-blue-900 flex items-center justify-center">
                <card.icon className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-slate-900">{card.title}</h2>
                <p className="text-sm text-slate-600 mt-1 leading-relaxed">{card.desc}</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-sm font-medium text-blue-900">
              Open
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </span>
          </Link>
        ))}
      </section>

      <footer className="rounded-2xl bg-white border border-slate-200 px-6 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-sm text-slate-600">
        <span className="inline-flex items-center gap-2">
          <MapPin className="w-4 h-4 text-[#9A3412] shrink-0" />
          Vadlamudi, Guntur · CodeConverge Department Portal
        </span>
        <Link to="/notices" className="font-medium text-slate-900 hover:underline">
          Latest notices
        </Link>
      </footer>
    </div>
  );
}