import { Link } from 'react-router-dom';
import {
  Award,
  Bell,
  Code2,
  FolderGit2,
  GraduationCap,
  ArrowRight,
  Users,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

const HIGHLIGHTS = [
  { label: 'Placed Students', value: '5+', sub: 'TCS · CTS · uLearn' },
  { label: 'Student Projects', value: 'Live', sub: 'Verified builds & repos' },
  { label: 'Department Tracks', value: 'CSBS & IoT', sub: '2027 Cohort' },
  { label: 'Portal Access', value: 'Open', sub: 'No login needed for info' },
];

const SECTIONS = [
  {
    to: '/notices',
    title: 'Department Notices',
    desc: 'Exam schedules, circulars, and important updates for parents and students.',
    icon: Bell,
    tone: 'text-blue-700 bg-blue-50 border-blue-100 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-900',
  },
  {
    to: '/placements',
    title: 'Placements & Advice',
    desc: 'Meet placed students (1 TCS, 1 CTS, 3 uLearn), read their tips, and track drives.',
    icon: Award,
    tone: 'text-emerald-700 bg-emerald-50 border-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-900',
  },
  {
    to: '/projects',
    title: 'Student Projects',
    desc: 'Explore apps, tools, and open-source work built by CSBS & IoT students.',
    icon: FolderGit2,
    tone: 'text-indigo-700 bg-indigo-50 border-indigo-100 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-900',
  },
  {
    to: '/courses',
    title: 'Courses & Outcomes',
    desc: 'Core curriculum, NPTEL & Cisco tracks, and academic milestones.',
    icon: GraduationCap,
    tone: 'text-amber-700 bg-amber-50 border-amber-100 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900',
  },
];

export default function Home({ user }) {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <div className="max-w-6xl mx-auto px-4 py-10 md:py-14 space-y-10">
        {/* Hero Section */}
        <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 md:p-12 shadow-sm">
          <div className="max-w-3xl space-y-5">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800">
              <Sparkles className="w-3.5 h-3.5" />
              VFSTR · CSBS &amp; IoT Department Portal
            </span>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
              Academic updates, placements, and projects in one place.
            </h1>

            <p className="text-base md:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              Welcome to CodeConverge — built for parents, students, and faculty to view official
              notices, placement stories, projects, and courses openly. Sign in only when you need
              the Coding workspace.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/placements"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-800 text-white text-sm font-semibold transition shadow-sm"
              >
                <Award className="w-4 h-4" />
                View Placements
              </Link>

              <Link
                to="/notices"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 text-sm font-semibold transition"
              >
                <Bell className="w-4 h-4" />
                Latest Notices
              </Link>

              <Link
                to={user ? '/dashboard' : '/auth'}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-blue-900 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-slate-700 text-sm font-semibold transition"
              >
                <Code2 className="w-4 h-4" />
                {user ? 'Open Coding Workspace' : 'Coding Sign In'}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Quick Stats */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {HIGHLIGHTS.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm"
            >
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{item.label}</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{item.value}</p>
              <p className="text-xs text-slate-500 mt-1">{item.sub}</p>
            </div>
          ))}
        </section>

        {/* Public Department Sections */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Explore the Department
            </h2>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              Public Access
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SECTIONS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="group rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-md transition flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className={`w-11 h-11 rounded-xl border flex items-center justify-center ${item.tone}`}>
                    <item.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white group-hover:text-blue-800 dark:group-hover:text-blue-300 transition">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-800 dark:text-blue-300">
                  Open
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Bottom Coding CTA */}
        <section className="rounded-2xl bg-blue-900 text-white p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm">
          <div className="space-y-1">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-blue-200">
              <Users className="w-3.5 h-3.5" />
              For Students
            </p>
            <h2 className="text-xl font-bold">Looking for DSA Sheets, Problems &amp; Leaderboard?</h2>
            <p className="text-sm text-blue-100">
              Sign in with your student account to sync LeetCode stats and track your coding streak.
            </p>
          </div>
          <Link
            to={user ? '/dashboard' : '/auth'}
            className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-blue-900 hover:bg-blue-50 text-sm font-semibold transition"
          >
            <Code2 className="w-4 h-4" />
            {user ? 'Go to Coding Dashboard' : 'Sign In for Coding'}
          </Link>
        </section>
      </div>
    </div>
  );
}