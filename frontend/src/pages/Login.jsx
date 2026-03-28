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
        className="glass-card max-w-md w-full p-8 rounded-2xl border border-emerald-400/30 bg-gradient-to-br from-emerald-950/80 via-emerald-900/50 to-slate-900/60 shadow-2xl"
      >
        <div className="mb-6 flex items-center gap-3">
          <img src="/logo192.png" alt="MindBuddy logo" className="h-12 w-12 rounded-xl border border-emerald-200/40 bg-white/10 p-1" />
          <div>
            <h1 className="text-3xl font-black text-emerald-100">MindBuddy</h1>
            <p className="text-xs text-emerald-200">Premium wellness companion</p>
          </div>
        </div>

        <h2 className="text-2xl font-semibold mb-1 text-emerald-100">Sign In</h2>
        <p className="text-sm text-emerald-200 mb-6">Access your mental wellness dashboard.</p>

        {error && <div className="mb-4 rounded-lg bg-red-500/20 px-3 py-2 text-sm text-red-200">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-emerald-300/50 bg-emerald-950/40 px-3 py-2 text-sm text-emerald-100 outline-none focus:border-lime-300 focus:ring-2 focus:ring-lime-300/30"
            placeholder="Email"
            type="email"
          />

          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-emerald-300/50 bg-emerald-950/40 px-3 py-2 text-sm text-emerald-100 outline-none focus:border-lime-300 focus:ring-2 focus:ring-lime-300/30"
            placeholder="Password"
            type="password"
          />

          <button
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-lime-400 px-4 py-2 text-sm font-semibold text-slate-900 shadow-lg shadow-emerald-700/30 transition hover:scale-[1.01] hover:shadow-emerald-500/50 disabled:cursor-not-allowed disabled:opacity-60"
            type="submit"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-emerald-200">
          New user?{' '}
          <Link to="/signup" className="font-semibold text-lime-200 underline hover:text-lime-100">
            Create an account
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Login;
