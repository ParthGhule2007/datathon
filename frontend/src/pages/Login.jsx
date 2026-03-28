import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email || !password) {
      setError('Please fill all fields');
      setLoading(false);
      return;
    }

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err?.response?.data?.msg || err?.message || 'Unable to login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid place-items-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card max-w-md w-full p-8 rounded-2xl border border-emerald-400/20 bg-gradient-to-br from-emerald-950/70 via-emerald-900/40 to-slate-900/55"
      >
        <div className="mb-6 flex items-center gap-3">
          <img src="D:\mind.jpeg" alt="MindBuddy logo" className="h-11 w-11 rounded-lg border border-emerald-300/40 bg-white/10" />
          <div>
            <h1 className="text-3xl font-black text-emerald-100">MindBuddy</h1>
            <p className="text-xs text-emerald-200">Premium wellness companion</p>
          </div>
        </div>

        <h2 className="text-2xl font-semibold mb-1 text-white">Sign In</h2>
        <p className="text-sm text-emerald-200 mb-6">Access your mental wellness dashboard.</p>

        {error && <div className="mb-4 rounded-lg bg-red-500/20 px-3 py-2 text-sm text-red-200">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-slate-500 bg-slate-950/60 px-3 py-2 text-sm outline-none focus:border-sky-400"
            placeholder="Email"
            type="email"
          />

          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-500 bg-slate-950/60 px-3 py-2 text-sm outline-none focus:border-sky-400"
            placeholder="Password"
            type="password"
          />

          <button
            disabled={loading}
            className="w-full rounded-xl bg-sky-500 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
            type="submit"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-slate-300">
          New user?{' '}
          <Link to="/signup" className="font-semibold text-sky-300 underline">
            Create an account
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
