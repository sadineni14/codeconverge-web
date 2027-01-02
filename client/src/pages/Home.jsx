import { Link } from 'react-router-dom';
import { ArrowRight, Award, Bell, Code2, FolderGit2, GraduationCap } from 'lucide-react';
const sections=[['/notices','Notices','Academic circulars and updates',Bell],['/courses','Academics','Courses and learning resources',GraduationCap],['/placements','Placements','Career opportunities and achievements',Award],['/projects','Student projects','Explore student innovation',FolderGit2]];
export default function Home({user}){
return <main className="mx-auto max-w-7xl px-5 py-8 md:py-12 space-y-10">
<section className="rounded-2xl bg-[#14243c] text-white p-8 md:p-16">
<p className="text-xs uppercase tracking-widest text-[#e4bc75] font-semibold">VFSTR · Learn. Innovate. Converge.</p>
<h1 className="mt-5 max-w-4xl text-4xl md:text-6xl font-semibold tracking-tight">Computer Science &amp; Business Systems and Internet of Things</h1>
<p className="mt-5 max-w-2xl text-slate-300 text-lg">Explore our department, academic resources, student innovation and career development.</p>
<div className="mt-8 flex flex-wrap gap-3"><Link to="/courses" className="rounded-lg bg-white text-[#14243c] px-5 py-3 font-medium">Explore academics</Link><Link to={user?'/dashboard':'/auth'} className="rounded-lg border border-slate-400 px-5 py-3 flex items-center gap-2"><Code2 size={18}/> CodeConverge <ArrowRight size={16}/></Link></div>
</section>
<Link to="/notices" className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-[#14243c]"><Bell size={20}/><span className="flex-1 font-medium">Department announcements and academic updates</span><ArrowRight size={18}/></Link>
<section><h2 className="text-2xl font-semibold text-[#14243c]">Explore the department</h2><p className="mt-2 text-slate-600">Resources for students, parents and faculty.</p><div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{sections.map(([to,title,desc,Icon])=><Link key={to} to={to} className="rounded-xl border border-slate-200 bg-white p-6 hover:border-blue-400 transition"><Icon className="text-[#416b99]" size={26}/><h3 className="mt-5 font-semibold text-lg">{title}</h3><p className="mt-2 text-sm text-slate-600">{desc}</p><span className="mt-5 flex items-center gap-2 text-sm font-medium text-blue-900">Explore <ArrowRight size={16}/></span></Link>)}</div></section>
<section className="rounded-xl bg-white border border-slate-200 p-8 flex flex-wrap items-center justify-between gap-5"><div><p className="text-sm font-medium text-[#416b99]">STUDENT CODING PLATFORM</p><h2 className="mt-2 text-2xl font-semibold">CodeConverge</h2><p className="mt-2 text-slate-600">DSA sheets, coding problems, LeetCode progress and leaderboards.</p></div><Link to={user?'/dashboard':'/auth'} className="rounded-lg bg-[#14243c] text-white px-5 py-3">Open coding portal</Link></section>
<footer className="border-t border-slate-200 pt-6 text-sm text-slate-600">CSBS &amp; IoT · VFSTR · Vadlamudi, Guntur</footer>
</main>}