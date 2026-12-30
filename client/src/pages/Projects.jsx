import { useMemo, useState } from 'react';
import { Code2, ExternalLink, FolderGit2, GitBranch, Search, Sparkles } from 'lucide-react';

const INITIAL_PROJECTS = [
  {
    id: 1,
    title: 'CodeConverge Portal',
    author: 'CSBS&IOT Coding Club',
    batch: '2027',
    status: 'Live',
    description:
      'Department student portal featuring coding leaderboards, placement hall of fame, sheets, notices, and course tracking.',
    stack: ['React', 'Tailwind', 'Node.js', 'MongoDB'],
    github: 'https://github.com/sadineni14/codeconverge-web',
    demo: '#',
  },
  {
    id: 2,
    title: 'Campus Placement Tracker',
    author: 'CSBS Team',
    batch: '2027',
    status: 'In Progress',
    description:
      'Centralized dashboard to monitor upcoming campus drives, eligibility criteria, round deadlines, and senior prep advice.',
    stack: ['React', 'Vite', 'Express'],
    github: '#',
    demo: '#',
  },
  {
    id: 3,
    title: 'DSA Streak Analyzer',
    author: 'Student Project',
    batch: '2027',
    status: 'Prototype',
    description:
      'Tracks daily problem-solving consistency across topics like binary search, sliding window, and dynamic programming.',
    stack: ['Python', 'React', 'API'],
    github: '#',
    demo: '#',
  },
];

const STATUS_STYLES = {
  Live: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  'In Progress': 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  Prototype: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
};

export default function Projects() {
  const [search, setSearch] = useState('');
  const [stackFilter, setStackFilter] = useState('All');

  const allStacks = useMemo(() => {
    const tags = new Set();
    INITIAL_PROJECTS.forEach((p) => p.stack.forEach((t) => tags.add(t)));
    return ['All', ...Array.from(tags)];
  }, []);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return INITIAL_PROJECTS.filter((p) => {
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.author.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.stack.some((t) => t.toLowerCase().includes(q));
      const matchesStack = stackFilter === 'All' || p.stack.includes(stackFilter);
      return matchesQuery && matchesStack;
    });
  }, [search, stackFilter]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 px-4 py-8 md:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              Student Showcase
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
            <p className="text-slate-400 mt-1">
              Explore apps, tools, and open-source work built by CSBS&amp;IOT students.
            </p>
          </div>
          <div className="text-sm text-slate-400">
            Showing <span className="text-white font-semibold">{filteredProjects.length}</span> projects
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search project title, author, or tech stack..."
              className="w-full rounded-lg bg-slate-900 border border-slate-800 pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 transition"
            />
          </div>
          <select
            value={stackFilter}
            onChange={(e) => setStackFilter(e.target.value)}
            className="rounded-lg bg-slate-900 border border-slate-800 px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
          >
            {allStacks.map((tag) => (
              <option key={tag} value={tag}>
                {tag === 'All' ? 'All Tech Stacks' : tag}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProjects.map((project) => (
            <article
              key={project.id}
              className="group rounded-2xl bg-slate-900 border border-slate-800 p-5 flex flex-col justify-between gap-5 transition-all duration-300 hover:-translate-y-1.5 hover:border-indigo-500/60 hover:shadow-xl hover:shadow-indigo-500/10"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    <FolderGit2 className="w-5 h-5" />
                  </div>
                  <span
                    className={`text-xs px-2.5 py-1 rounded-full border font-medium ${
                      STATUS_STYLES[project.status] || STATUS_STYLES.Prototype
                    }`}
                  >
                    {project.status}
                  </span>
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-white group-hover:text-indigo-300 transition">
                    {project.title}
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {project.author} • {project.batch} Batch
                  </p>
                </div>

                <p className="text-sm text-slate-300 leading-relaxed">{project.description}</p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300"
                    >
                      <Code2 className="w-3 h-3 text-indigo-400" />
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-2 border-t border-slate-800/80">
                <a
                  href={project.github}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-700 hover:border-slate-500 text-slate-200 text-sm py-2 transition"
                >
                  <GitBranch className="w-4 h-4" />
                  Code
                </a>
                <a
                  href={project.demo}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium py-2 transition"
                >
                  <ExternalLink className="w-4 h-4" />
                  Live
                </a>
              </div>
            </article>
          ))}
        </div>

        {filteredProjects.length === 0 && (
          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-10 text-center text-slate-400">
            No projects match your filters. Try clearing your search.
          </div>
        )}
      </div>
    </div>
  );
}