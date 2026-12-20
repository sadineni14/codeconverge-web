import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ShieldCheck,
  GraduationCap,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import api from '../api';

const RULES = [
  { id: 'len', label: '8+ chars', test: (p) => p.length >= 8 },
  { id: 'upper', label: 'Uppercase', test: (p) => /[A-Z]/.test(p) },
  { id: 'num', label: 'Number', test: (p) => /\d/.test(p) },
  { id: 'sym', label: 'Symbol', test: (p) => /[^A-Za-z0-9]/.test(p) },
];

function PasswordRing({ score, matched, active, isAdmin }) {
  const r = 18;
  const c = 2 * Math.PI * r;
  const progress = active ? (matched ? 1 : score / 4) : 1;
  const offset = c * (1 - progress);
  const stroke = !active
    ? isAdmin
      ? '#f59e0b'
      : '#6366f1'
    : matched
      ? '#10b981'
      : score >= 3
        ? '#38bdf8'
        : score >= 2
          ? '#f59e0b'
          : '#f43f5e';

  return (
    <motion.div
      animate={matched && active ? { scale: [1, 1.12, 1] } : { scale: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="relative w-12 h-12 flex items-center justify-center shrink-0"
    >
      <svg className="w-12 h-12 -rotate-90" viewBox="0 0 44 44">
        <circle
          cx="22"
          cy="22"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          className="text-slate-200 dark:text-slate-800"
        />
        <motion.circle
          cx="22"
          cy="22"
          r={r}
          fill="none"
          stroke={stroke}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={c}
          animate={{ strokeDashoffset: offset, stroke }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
        />
      </svg>
      <motion.span
        key={active ? (matched ? 'OK' : `${score}/4`) : isAdmin ? 'ADM' : 'JWT'}
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
        className="absolute text-[10px] font-mono font-bold text-slate-700 dark:text-slate-200"
      >
        {active ? (matched ? 'OK' : `${score}/4`) : isAdmin ? 'ADM' : 'JWT'}
      </motion.span>
    </motion.div>
  );
}

function CodeTextbox({
  label,
  rightSlot,
  isAdmin = false,
  tone = 'default',
  mono = false,
  children,
}) {
  const [focused, setFocused] = useState(false);

  const ringClass =
    tone === 'ok'
      ? 'border-emerald-500/70 ring-2 ring-emerald-500/20 bg-emerald-500/[0.04]'
      : tone === 'err'
        ? 'border-rose-500/70 ring-2 ring-rose-500/20 bg-rose-500/[0.04]'
        : focused
          ? isAdmin
            ? 'border-amber-400/90 ring-2 ring-amber-400/20 bg-white dark:bg-slate-900'
            : 'border-indigo-500/90 ring-2 ring-indigo-500/20 bg-white dark:bg-slate-900'
          : 'border-slate-200/90 dark:border-slate-800 bg-slate-100/75 dark:bg-slate-900/75 hover:border-slate-300 dark:hover:border-slate-700';

  return (
    <motion.div
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      animate={{ y: focused ? -1 : 0 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      className={`group rounded-2xl border px-3.5 pt-2 pb-2.5 transition-all duration-200 shadow-inner ${ringClass}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`text-[10px] font-mono uppercase tracking-wider transition-colors ${
            focused
              ? isAdmin
                ? 'text-amber-500'
                : 'text-indigo-500'
              : 'text-slate-400'
          }`}
        >
          {label}
        </span>
        {rightSlot}
      </div>
      <div className={mono ? 'font-mono' : ''}>{children}</div>
    </motion.div>
  );
}

export default function Auth({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [portal, setPortal] = useState('student');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    rollNumber: '',
    batch: 'CSBS',
    leetcodeUsername: '',
  });
  const [reveal, setReveal] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const rules = useMemo(
    () => RULES.map((item) => ({ ...item, ok: item.test(form.password) })),
    [form.password]
  );

  const score = rules.filter((item) => item.ok).length;
  const isAdmin = portal === 'admin';
  const isRegister = mode === 'register' && !isAdmin;
  const matched = form.confirmPassword.length > 0 && form.password === form.confirmPassword;
  const canSubmit = !isRegister || (score >= 3 && matched);

  const submit = async (e) => {
    e.preventDefault();
    setError('');

    if (isRegister) {
      if (score < 3) {
        setError('Use at least 3 password rules before creating an account.');
        return;
      }
      if (!matched) {
        setError('Passwords do not match.');
        return;
      }
    }

    setLoading(true);
    try {
      const payload = isRegister
        ? {
            name: form.name,
            email: form.email,
            password: form.password,
            rollNumber: form.rollNumber,
            batch: form.batch || 'CSBS',
            leetcodeUsername: form.leetcodeUsername,
          }
        : { email: form.email, password: form.password, loginAs: portal };

      const { data } = await api.post(
        isRegister ? '/api/auth/register' : '/api/auth/login',
        payload
      );

      localStorage.setItem('token', data.token);
      onAuth(data.user);
      navigate(data.user?.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(
        err.response?.data?.error ||
          (err.response?.status ? `Request failed (${err.response.status})` : err.message) ||
          'Authentication failed.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-3.5rem)] bg-code-grid flex items-center justify-center px-4 py-14 overflow-hidden">
      <motion.div
        animate={{
          backgroundColor: isAdmin ? 'rgba(251, 191, 36, 0.22)' : 'rgba(99, 102, 241, 0.22)',
          x: isAdmin ? 40 : -40,
        }}
        transition={{ duration: 0.7, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[36rem] h-[20rem] rounded-full blur-3xl animate-aurora"
      />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-lg px-6 py-8 sm:px-10 sm:py-10 rounded-[2rem] border border-slate-200/70 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/75 backdrop-blur-2xl shadow-2xl space-y-7"
      >
        {/* Top Editorial Header + Animated Ring */}
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-slate-400">
              <span>CodeConverge</span>
              <span>/</span>
              <motion.span
                key={portal}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className={isAdmin ? 'text-amber-500' : 'text-indigo-500'}
              >
                {portal}
              </motion.span>
            </div>
            <AnimatePresence mode="wait">
              <motion.h1
                key={`${portal}-${mode}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="text-3xl font-black tracking-tight"
              >
                {isAdmin ? 'Admin Access' : mode === 'login' ? 'Sign in' : 'Join CSBS'}
              </motion.h1>
            </AnimatePresence>
          </div>

          <PasswordRing score={score} matched={matched} active={isRegister} isAdmin={isAdmin} />
        </div>

        {/* Spring-Animated Role & Mode Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80 dark:border-slate-800/80">
          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-slate-100/80 dark:bg-slate-900/80">
            <button
              type="button"
              onClick={() => {
                setPortal('student');
                setError('');
              }}
              className={`relative inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                !isAdmin ? 'text-white dark:text-slate-950' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {!isAdmin && (
                <motion.span
                  layoutId="portalChip"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-slate-900 dark:bg-white"
                />
              )}
              <GraduationCap className="relative z-10 w-3.5 h-3.5" />
              <span className="relative z-10">Student</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPortal('admin');
                setMode('login');
                setError('');
              }}
              className={`relative inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                isAdmin ? 'text-slate-950' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {isAdmin && (
                <motion.span
                  layoutId="portalChip"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-amber-400"
                />
              )}
              <ShieldCheck className="relative z-10 w-3.5 h-3.5" />
              <span className="relative z-10">Admin</span>
            </button>
          </div>

          {!isAdmin && (
            <motion.button
              whileHover={{ x: mode === 'login' ? 2 : -2 }}
              type="button"
              onClick={() => {
                setMode((m) => (m === 'login' ? 'register' : 'login'));
                setError('');
              }}
              className="text-xs font-medium text-slate-500 hover:text-indigo-500 transition"
            >
              {mode === 'login' ? 'Create account →' : '← Back to sign in'}
            </motion.button>
          )}
        </div>

        {/* Recessed Code-Field Form */}
        <form onSubmit={submit} className="space-y-4">
          <AnimatePresence mode="popLayout">
            {isRegister && (
              <motion.div
                key="reg-fields"
                initial={{ opacity: 0, height: 0, y: -6 }}
                animate={{ opacity: 1, height: 'auto', y: 0 }}
                exit={{ opacity: 0, height: 0, y: -6 }}
                transition={{ duration: 0.28, ease: 'easeOut' }}
                className="space-y-3.5 overflow-hidden"
              >
                <CodeTextbox label="Full Name" isAdmin={isAdmin}>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your name"
                    className="w-full bg-transparent text-sm pt-0.5 focus:outline-none"
                  />
                </CodeTextbox>

                <div className="grid grid-cols-3 gap-3">
                  <CodeTextbox label="Roll No." isAdmin={isAdmin} mono>
                    <input
                      value={form.rollNumber}
                      onChange={(e) => setForm({ ...form, rollNumber: e.target.value })}
                      placeholder="23CSBS..."
                      className="w-full bg-transparent text-xs pt-0.5 focus:outline-none"
                    />
                  </CodeTextbox>
                  <CodeTextbox label="Batch" isAdmin={isAdmin} mono>
                    <input
                      value={form.batch}
                      onChange={(e) => setForm({ ...form, batch: e.target.value })}
                      placeholder="CSBS"
                      className="w-full bg-transparent text-xs pt-0.5 focus:outline-none"
                    />
                  </CodeTextbox>
                  <CodeTextbox label="LeetCode" isAdmin={isAdmin} mono>
                    <input
                      value={form.leetcodeUsername}
                      onChange={(e) => setForm({ ...form, leetcodeUsername: e.target.value })}
                      placeholder="handle"
                      className="w-full bg-transparent text-xs pt-0.5 focus:outline-none"
                    />
                  </CodeTextbox>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <CodeTextbox label="Email Address" isAdmin={isAdmin} mono>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder={isAdmin ? 'vucsbsiot@gmail.com' : 'student@college.edu'}
              className="w-full bg-transparent text-sm pt-0.5 focus:outline-none"
            />
          </CodeTextbox>

          <CodeTextbox
            label="Password"
            isAdmin={isAdmin}
            mono
            rightSlot={
              <motion.button
                whileTap={{ scale: 0.92 }}
                type="button"
                onClick={() => setReveal((r) => !r)}
                className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-slate-400 hover:text-indigo-500 transition"
              >
                <RotateCcw className="w-3 h-3" />
                {reveal ? 'Mask' : 'Reveal'}
              </motion.button>
            }
          >
            <input
              type={reveal ? 'text' : 'password'}
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
              className="w-full bg-transparent text-sm pt-0.5 focus:outline-none"
            />
          </CodeTextbox>

          <AnimatePresence>
            {isRegister && (
              <motion.div
                key="confirm-and-rules"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25 }}
                className="space-y-3.5 overflow-hidden"
              >
                <CodeTextbox
                  label="Confirm Password"
                  isAdmin={isAdmin}
                  mono
                  tone={!form.confirmPassword ? 'default' : matched ? 'ok' : 'err'}
                >
                  <input
                    type={reveal ? 'text' : 'password'}
                    required
                    value={form.confirmPassword}
                    onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                    placeholder="Re-enter password"
                    className="w-full bg-transparent text-sm pt-0.5 focus:outline-none"
                  />
                </CodeTextbox>

                <div className="flex flex-wrap gap-2">
                  {rules.map((item) => (
                    <motion.span
                      key={item.id}
                      animate={item.ok ? { scale: [1, 1.08, 1] } : { scale: 1 }}
                      transition={{ duration: 0.22 }}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-mono transition-colors ${
                        item.ok
                          ? 'bg-emerald-500/15 text-emerald-500'
                          : 'bg-slate-100 dark:bg-slate-900 text-slate-400'
                      }`}
                    >
                      {item.label}
                    </motion.span>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {error && (
              <motion.p
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: [0, -6, 6, -4, 0] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="text-xs font-medium text-rose-500"
              >
                {error}
              </motion.p>
            )}
          </AnimatePresence>

          <motion.button
            whileHover={{ scale: canSubmit && !loading ? 1.015 : 1 }}
            whileTap={{ scale: canSubmit && !loading ? 0.98 : 1 }}
            type="submit"
            disabled={loading || !canSubmit}
            className={`btn-shimmer group w-full py-3.5 rounded-2xl font-semibold text-sm inline-flex items-center justify-center gap-2 transition disabled:opacity-40 ${
              isAdmin
                ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                : 'bg-slate-950 text-white dark:bg-white dark:text-slate-950 hover:opacity-90'
            }`}
          >
            <span>
              {loading
                ? 'Verifying...'
                : isAdmin
                  ? 'Continue to Admin'
                  : mode === 'login'
                    ? 'Continue'
                    : 'Create Account'}
            </span>
            {!loading && (
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            )}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}
