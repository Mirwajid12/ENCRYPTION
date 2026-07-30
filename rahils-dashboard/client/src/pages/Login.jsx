import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { user, authenticate } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload =
        mode === 'login'
          ? { email: form.email, password: form.password }
          : form;
      const { data } = await api.post(endpoint, payload);
      authenticate(data.token, data.user);
      toast.success(mode === 'login' ? 'Welcome back!' : 'Account created 🎉');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Something went wrong');
    } finally {
      setBusy(false);
    }
  };

  const fillDemo = () => {
    setMode('register');
    setForm({
      name: 'Demo Student',
      email: `demo${Math.floor(Math.random() * 100000)}@studyflow.app`,
      password: 'demo123',
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-neon-cyan to-neon-purple text-base-900 shadow-glow">
            <Zap className="h-7 w-7" />
          </div>
          <h1 className="text-3xl font-extrabold text-white">
            Study<span className="neon-text">Flow</span>
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Your personal study dashboard for focused, consistent prep.
          </p>
        </div>

        <div className="card p-6">
          <div className="mb-5 flex rounded-xl bg-base-900/60 p-1">
            {['login', 'register'].map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex-1 rounded-lg py-2 text-sm font-semibold capitalize transition-colors ${
                  mode === m ? 'bg-white/10 text-white' : 'text-slate-400'
                }`}
              >
                {m === 'login' ? 'Log in' : 'Sign up'}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="mb-1 block text-xs text-slate-400">Name</label>
                <input
                  className="input"
                  value={form.name}
                  onChange={update('name')}
                  placeholder="Your name"
                  required
                />
              </div>
            )}
            <div>
              <label className="mb-1 block text-xs text-slate-400">Email</label>
              <input
                type="email"
                className="input"
                value={form.email}
                onChange={update('email')}
                placeholder="you@example.com"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Password</label>
              <input
                type="password"
                className="input"
                value={form.password}
                onChange={update('password')}
                placeholder="••••••••"
                minLength={6}
                required
              />
            </div>
            <button type="submit" className="btn-primary w-full" disabled={busy}>
              {busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}
            </button>
          </form>

          <button
            onClick={fillDemo}
            className="mt-3 w-full text-center text-xs text-slate-500 hover:text-neon-cyan"
          >
            Prefill a demo account
          </button>
        </div>
      </motion.div>
    </div>
  );
}
