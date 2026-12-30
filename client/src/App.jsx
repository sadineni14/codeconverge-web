import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CursorAura from './components/CursorAura';
import Landing from './pages/Landing';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Admin from './pages/Admin';
import Sheets from './pages/Sheets';
import Problems from './pages/Problems';
import Leaderboard from './pages/Leaderboard';
import Notices from './pages/Notices';
import Courses from './pages/Courses';
import Placements from './pages/Placements';
import Projects from './pages/Projects';

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    return null;
  }
}

function ProtectedRoute({ user, children, allowedRoles }) {
  const token = localStorage.getItem('token');
  const activeUser = user || getStoredUser();

  if (!token && !activeUser) {
    return <Navigate to="/auth" replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const role = activeUser?.role || 'student';
    const isAdminEmail = activeUser?.email === 'vucsbsiot@gmail.com';
    const effectiveRole = isAdminEmail ? 'admin' : role;
    if (!allowedRoles.includes(effectiveRole)) {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return children;
}

export default function App() {
  const [user, setUser] = useState(getStoredUser);
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleAuth = (authData) => {
    const nextUser = authData?.user || authData || null;
    if (authData?.token) {
      localStorage.setItem('token', authData.token);
    }
    if (nextUser) {
      localStorage.setItem('user', JSON.stringify(nextUser));
    }
    setUser(nextUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
        <CursorAura />
        <Navbar
          user={user}
          onLogout={handleLogout}
          theme={theme}
          setTheme={setTheme}
          toggleTheme={toggleTheme}
          dark={theme === 'dark'}
          onToggleTheme={toggleTheme}
          onToggleDark={toggleTheme}
        />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/auth" element={<Auth onAuth={handleAuth} />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute user={user}>
                  {user?.role === 'admin' || user?.email === 'vucsbsiot@gmail.com' ? <Navigate to="/admin" replace /> : <Dashboard user={user} />}
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute user={user} allowedRoles={['admin']}>
                  <Admin user={user} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/sheets"
              element={
                <ProtectedRoute user={user}>
                  <Sheets user={user} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/problems"
              element={
                <ProtectedRoute user={user}>
                  <Problems user={user} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/leaderboard"
              element={
                <ProtectedRoute user={user}>
                  <Leaderboard user={user} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/notices"
              element={
                <ProtectedRoute user={user}>
                  <Notices />
                </ProtectedRoute>
              }
            />
            <Route
              path="/courses"
              element={
                <ProtectedRoute user={user}>
                  <Courses />
                </ProtectedRoute>
              }
            />
            <Route path="/placements" element={<Placements />} />
            
            <Route path="*" element={<Navigate to="/" replace />} />
            <Route path="/projects" element={<Projects />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
