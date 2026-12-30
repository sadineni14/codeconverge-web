import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Code2, ChevronDown, Sun, Moon, LogOut } from 'lucide-react';

export default function Navbar({ user, onLogout, dark, onToggleDark }) {
  const { pathname } = useLocation();
  const [codingOpen, setCodingOpen] = useState(false);
  const dropdownRef = useRef(null);

  const isAdmin = user?.role === 'admin' || user?.email === 'vucsbsiot@gmail.com';
  const codingPaths = ['/dashboard', '/admin', '/sheets', '/problems', '/leaderboard'];
  const isCodingActive = codingPaths.includes(pathname);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setCodingOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setCodingOpen(false);
  }, [pathname]);

  const linkClass = (path) =>
    `px-3 py-1.5 rounded-lg text-sm font-medium transition whitespace-nowrap ${
      pathname === path
        ? 'bg-blue-700 text-white shadow-sm'
        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
    }`;

  const dropdownItemClass = (path) =>
    `block px-3.5 py-2 text-sm rounded-lg transition ${
      pathname === path
        ? 'bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 font-semibold'
        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
    }`;

  return (
    <nav className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-blue-700 text-white flex items-center justify-center shadow-sm">
            <Code2 className="w-5 h-5" />
          </div>
          <div className="leading-tight">
            <span className="block font-bold text-slate-900 dark:text-white text-base tracking-tight">
              CodeConverge
            </span>
            <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
              CSBS &amp; IoT Department
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          <Link to="/" className={linkClass('/')}>Home</Link>
          <Link to="/notices" className={linkClass('/notices')}>Notices</Link>
          <Link to="/placements" className={linkClass('/placements')}>Placements</Link>
          <Link to="/projects" className={linkClass('/projects')}>Projects</Link>
          <Link to="/courses" className={linkClass('/courses')}>Courses</Link>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setCodingOpen((prev) => !prev)}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm font-medium transition whitespace-nowrap ${
                isCodingActive
                  ? 'bg-blue-700 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Code2 className="w-4 h-4" />
              <span>Coding</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${codingOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {codingOpen && (
              <div className="absolute right-0 mt-2 w-52 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg p-1.5 z-50">
                {user ? (
                  <>
                    <Link
                      to={isAdmin ? '/admin' : '/dashboard'}
                      className={dropdownItemClass(isAdmin ? '/admin' : '/dashboard')}
                    >
                      {isAdmin ? 'Admin Dashboard' : 'Coding Dashboard'}
                    </Link>
                    {!isAdmin && (
                      <>
                        <Link to="/sheets" className={dropdownItemClass('/sheets')}>
                          DSA Sheets
                        </Link>
                        <Link to="/problems" className={dropdownItemClass('/problems')}>
                          Problems
                        </Link>
                      </>
                    )}
                    <Link to="/leaderboard" className={dropdownItemClass('/leaderboard')}>
                      Leaderboard
                    </Link>
                  </>
                ) : (
                  <Link to="/auth" className={dropdownItemClass('/auth')}>
                    Sign In for Coding
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onToggleDark}
            aria-label="Toggle theme"
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {user ? (
            <button
              onClick={onLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          ) : (
            <Link
              to="/auth"
              className="px-4 py-2 rounded-lg text-sm font-semibold bg-blue-700 text-white hover:bg-blue-800 transition shadow-sm whitespace-nowrap"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}