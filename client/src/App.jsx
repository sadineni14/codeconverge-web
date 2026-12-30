import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import api from './api';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import Sheets from './pages/Sheets';
import Problems from './pages/Problems';
import Leaderboard from './pages/Leaderboard';
import Notices from './pages/Notices';
import Courses from './pages/Courses';
import Placements from './pages/Placements';
import Projects from './pages/Projects';

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved === 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [dark]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get('/profile/me')
      .then(({ data }) => setUser(data?.user ?? data))
      .catch(() => {
        localStorage.removeItem('token');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const isAdmin = user?.role === 'admin' || user?.email === 'vucsbsiot@gmail.com';

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center text-slate-600 dark:text-slate-300 text-sm">
        Loading CodeConverge...
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        <Navbar
          user={user}
          onLogout={handleLogout}
          dark={dark}
          onToggleDark={() => setDark((prev) => !prev)}
        />

        <Routes>
          {/* Public Department Pages */}
          <Route path="/" element={<Home user={user} />} />
          <Route path="/notices" element={<Notices user={user} />} />
          <Route path="/placements" element={<Placements user={user} />} />
          <Route path="/projects" element={<Projects user={user} />} />
          <Route path="/courses" element={<Courses user={user} />} />
          <Route
            path="/auth"
            element={user ? <Navigate to={isAdmin ? '/admin' : '/dashboard'} replace /> : <Auth setUser={setUser} />}
          />

          {/* Coding Routes (Sign In Required) */}
          <Route
            path="/dashboard"
            element={
              user ? (
                <Dashboard user={user} setUser={setUser} />
              ) : (
                <Navigate to="/auth" replace />
              )
            }
          />
          <Route
            path="/admin"
            element={
              user && isAdmin ? (
                <AdminDashboard user={user} />
              ) : (
                <Navigate to={user ? '/dashboard' : '/auth'} replace />
              )
            }
          />
          <Route
            path="/sheets"
            element={user ? <Sheets user={user} /> : <Navigate to="/auth" replace />}
          />
          <Route
            path="/problems"
            element={user ? <Problems user={user} /> : <Navigate to="/auth" replace />}
          />
          <Route
            path="/leaderboard"
            element={user ? <Leaderboard user={user} /> : <Navigate to="/auth" replace />}
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}