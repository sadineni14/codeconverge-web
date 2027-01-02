import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Code2, LogOut } from 'lucide-react';

export default function Navbar({ user, onLogout }) {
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
        ? 'bg-slate-900 text-white'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  const itemClass = (path) =>
    `block px-3.5 py-2 text-sm rounded-lg transition ${
      pathname === path
        ? 'bg-slate-100 text-slate-900 font-semibold'
        : 'text-slate-700 hover:bg-slate-50'
    }`;

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
      <nav className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-blue-900 text-white flex items-center justify-center">
            <Code2 className="w-5 h-5" />
          </div>
          <div className="leading-tight">
            <span className="block font-semibold text-slate-900 text-base tracking-tight">
              CodeConverge
            </span>
            <span className="block text-[11px] text-slate-500">
              CSBS &amp; IoT · VFSTR
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-1 overflow-x-auto">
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
                  ? 'bg-blue-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Code2 className="w-4 h-4" />
              <span>Coding</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${codingOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {codingOpen && (
              <div className="absolute right-0 mt-2 w-52 rounded-xl border border-slate-200 bg-white shadow-lg p-1.5 z-50">
                {user ? (
                  <>
                    <Link
                      to={isAdmin ? '/admin' : '/dashboard'}
                      className={itemClass(isAdmin ? '/admin' : '/dashboard')}
                    >
                      {isAdmin ? 'Admin Dashboard' : 'Coding Dashboard'}
                    </Link>
                    {!isAdmin && (
                      <>
                        <Link to="/sheets" className={itemClass('/sheets')}>DSA Sheets</Link>
                        <Link to="/problems" className={itemClass('/problems')}>Problems</Link>
                      </>
                    )}
                    <Link to="/leaderboard" className={itemClass('/leaderboard')}>Leaderboard</Link>
                  </>
                ) : (
                  <Link to="/auth" className={itemClass('/auth')}>
                    Sign In for Coding
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium border border-slate-200 text-slate-700 hover:bg-slate-50 transition"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          ) : (
            <Link
              to="/auth"
              className="px-4 py-2 rounded-lg text-sm font-medium bg-blue-900 text-white hover:bg-blue-800 transition whitespace-nowrap"
            >
              Sign In
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}