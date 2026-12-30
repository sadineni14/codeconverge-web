import { Link } from 'react-router-dom';
import {
  Award,
  Bell,
  Calendar,
  Code2,
  FolderGit2,
  GraduationCap,
  MapPin,
  ArrowRight,
  ChevronDown,
  ShieldCheck,
} from 'lucide-react';

const STATS = [
  { label: 'Placed Spotlight', value: '5 Members', sub: '1 TCS · 1 CTS · 3 uLearn' },
  { label: 'Student Builds', value: 'Active', sub: 'Projects & GitBranch repos' },
  { label: 'Department', value: 'CSBS & IoT', sub: 'VFSTR · Vadlamudi, Guntur' },
  { label: 'Parent Access', value: 'Open', sub: 'Sign in only for Coding' },
];

const EVENTS = [
  {
    month: 'DEC',
    day: '28',
    title: 'Placement Spotlight & Senior Briefing',
    by: 'CSBS & IoT CELL',
    featured: true,
  },
  {
    month: 'DEC',
    day: '22',
    title: 'Project Review & Demo Day Showcase',
    by: 'STUDENT PROJECTS',
    featured: false,
  },
  {
    month: 'DEC',
    day: '18',
    title: 'NPTEL & Cisco Track Readiness Check',
    by: 'ACADEMIC COORDINATOR',
    featured: false,
  },
  {
    month: 'DEC',
    day: '12',
    title: 'Parent–Mentor Semester Progress Review',
    by: 'DEPARTMENT OFFICE',
    featured: false,
  },
];

const NOTIFICATIONS = [
  {
    title: 'Semester Attendance & Circular Summary Published',
    posted: 'Posted On: 28th December 26',
    to: '/notices',
  },
  {
    title: 'Campus Drive Eligibility & Resume Verification',
    posted: 'Posted On: 24th December 26',
    to: '/placements',
  },
  {
    title: 'Student Project Repository Submission Open',
    posted: 'Posted On: 19th December 26',
    to: '/projects',
  },
  {
    title: 'Core Courses & Lab Outcomes Updated',
    posted: 'Posted On: 15th December 26',
    to: '/courses',
  },
];

const PILLARS = [
  {
    to: '/notices',
    label: 'Notices',
    desc: 'Circulars, timetables, and parent updates.',
    icon: Bell,
  },
  {
    to: '/placements',
    label: 'Placements',
    desc: '5-student spotlight & campus drives.',
    icon: Award,
  },
  {
    to: '/projects',
    label: 'Projects',
    desc: 'Verified student builds & stacks.',
    icon: FolderGit2,
  },
  {
    to: '/courses',
    label: 'Courses',
    desc: 'Curriculum & NPTEL/Cisco outcomes.',
    icon: GraduationCap,
  },
];

export default function Home({ user }) {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#FAF7F2] text-stone-900">
      {/* Top Institutional Strip */}
      <div className="bg-[#7C2D12] text-amber-50 text-xs">
        <div className="max-w-6xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-2">
          <span className="font-medium tracking-wide">
            Vignan&apos;s Foundation for Science, Technology &amp; Research · CSBS &amp; IoT
          </span>
          <div className="flex items-center gap-4">
            <Link to="/notices" className="hover:underline">Notifications</Link>
            <Link to="/placements" className="hover:underline">Placements</Link>
            <Link to="/projects" className="hover:underline">Projects</Link>
            <Link to={user ? '/dashboard' : '/auth'} className="font-semibold underline underline-offset-2">
              {user ? 'Coding Hub' : 'Coding Sign In'}
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8 space-y-12">
        {/* Hero Split (Matches Vignan Editorial Hero + Side Card) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 relative overflow-hidden rounded-2xl bg-[#1E3A8A] text-white p-8 md:p-10 flex flex-col justify-between shadow-sm border border-stone-200">
            <div className="space-y-4 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded bg-white/15 text-amber-100 border border-white/20">
                <ShieldCheck className="w-3.5 h-3.5" />
                Department Portal · Open for Parents &amp; Students
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold leading-tight">
                A Meaningful Academic &amp; Placement Portal for CSBS &amp; IoT
              </h1>
              <p className="text-sm sm:text-base text-blue-100 leading-relaxed">
                Browse official notices, placed student stories, verified projects, and course
                outcomes without logging in. Sign in only when you need the Coding workspace.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-8">
              {PILLARS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="group rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 p-3.5 flex items-start gap-3 transition"
                >
                  <item.icon className="w-5 h-5 text-amber-200 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-sm text-white flex items-center gap-1">
                      {item.label}
                      <ArrowRight className="w-3.5 h-3.5 opacity-75 group-hover:translate-x-0.5 transition-transform" />
                    </p>
                    <p className="text-xs text-blue-100/90 mt-0.5">{item.desc}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <aside className="lg:col-span-4 rounded-2xl bg-white border border-stone-200 p-6 md:p-7 shadow-sm flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#9A3412]">
                CodeConverge Desk
              </p>
              <h2 className="font-serif text-3xl font-bold text-stone-900">
                Parent &amp; Student Guide
              </h2>
              <p className="text-sm text-stone-600 leading-relaxed">
                Track department announcements, placement highlights from TCS, CTS, and uLearn, and
                student engineering projects in one clean view.
              </p>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <Link
                  to="/placements"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#9A3412] hover:bg-[#7C2D12] text-white text-sm font-semibold transition"
                >
                  Placements <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to={user ? '/dashboard' : '/auth'}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-stone-300 hover:bg-stone-50 text-stone-800 text-sm font-semibold transition"
                >
                  <Code2 className="w-4 h-4" />
                  {user ? 'Coding' : 'Coding Sign In'}
                  <ChevronDown className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="border-t border-stone-200 pt-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9A3412]">
                <Calendar className="w-3.5 h-3.5" />
                Latest Highlights
              </div>
              {NOTIFICATIONS.slice(0, 2).map((n) => (
                <Link key={n.title} to={n.to} className="block group">
                  <p className="text-sm font-semibold text-stone-800 group-hover:text-[#9A3412] transition line-clamp-1">
                    {n.title}
                  </p>
                  <p className="text-xs text-stone-500">{n.posted}</p>
                </Link>
              ))}
            </div>
          </aside>
        </section>

        {/* Stats Row */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STATS.map((s) => (
            <div
              key={s.label}
              className="rounded-xl bg-white border border-stone-200 p-5 shadow-sm"
            >
              <p className="text-xs font-medium text-stone-500">{s.label}</p>
              <p className="font-serif text-2xl font-bold text-[#9A3412] mt-1">{s.value}</p>
              <p className="text-xs text-stone-600 mt-1">{s.sub}</p>
            </div>
          ))}
        </section>

        {/* Events Grid (Vignan Date-Tile Style) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-3xl font-bold text-[#9A3412]">Events</h2>
            <Link to="/notices" className="text-sm font-medium text-stone-700 hover:text-[#9A3412] underline underline-offset-4">
              View All Notices ↗
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {EVENTS.map((ev) => (
              <Link
                key={ev.title}
                to="/notices"
                className={`rounded-xl border p-6 flex flex-col justify-between min-h-[210px] transition hover:-translate-y-0.5 ${
                  ev.featured
                    ? 'bg-[#9A3412] text-white border-[#9A3412]'
                    : 'bg-white text-stone-900 border-stone-300 hover:border-[#9A3412]'
                }`}
              >
                <div>
                  <p className={`text-xs font-semibold uppercase tracking-wider ${ev.featured ? 'text-amber-100' : 'text-stone-500'}`}>
                    {ev.month}
                  </p>
                  <p className="font-serif text-4xl font-bold mt-0.5">{ev.day}</p>
                </div>
                <div className="space-y-2 pt-6">
                  <h3 className="font-serif text-lg font-bold leading-snug">{ev.title}</h3>
                  <p className={`text-[11px] uppercase tracking-wider ${ev.featured ? 'text-amber-100' : 'text-stone-500'}`}>
                    By {ev.by}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Notifications Grid */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-3xl font-bold text-[#9A3412]">Notifications</h2>
            <Link to="/notices" className="text-sm font-medium text-stone-700 hover:text-[#9A3412] underline underline-offset-4">
              View All ↗
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {NOTIFICATIONS.map((n) => (
              <Link
                key={n.title}
                to={n.to}
                className="rounded-xl bg-white border border-stone-300 hover:border-[#9A3412] p-5 flex flex-col justify-between min-h-[145px] transition"
              >
                <p className="text-sm font-semibold text-stone-900 leading-snug">{n.title}</p>
                <p className="text-xs text-stone-500 pt-4">{n.posted}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* Contact Footer Card */}
        <footer className="rounded-2xl bg-white border border-stone-200 p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-serif text-2xl font-bold text-stone-900">Contact Us</h2>
            <p className="text-sm text-stone-600 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#9A3412] shrink-0" />
              Vignan&apos;s Foundation for Science, Technology and Research (Deemed to be University), Vadlamudi, Guntur-522213
            </p>
          </div>
          <Link
            to={user ? '/dashboard' : '/auth'}
            className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1E3A8A] hover:bg-blue-900 text-white text-sm font-semibold transition"
          >
            <Code2 className="w-4 h-4" />
            {user ? 'Open Coding Workspace' : 'Student Coding Sign In'}
          </Link>
        </footer>
      </div>
    </div>
  );
}