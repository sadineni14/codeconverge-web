import { Code2 } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200/70 dark:border-slate-800/70 bg-white/60 dark:bg-slate-950/60 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <div className="inline-flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
          <Code2 className="w-4 h-4 text-indigo-500" />
          <span>CodeConverge</span>
        </div>

        <p className="text-center sm:text-right">
          Developed by{' '}
          <span className="font-semibold text-slate-800 dark:text-slate-100">
            Department of CSBS&amp;IOT
          </span>
        </p>
      </div>
    </footer>
  );
}
