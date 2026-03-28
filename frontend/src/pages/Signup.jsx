import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

const Signup = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!name || !email || !password) {
      setError('Please fill all fields');
      setLoading(false);
      return;
    }

    try {
      await signup(name, email, password);
      navigate('/login');
    } catch (err) {
      setError(err?.response?.data?.msg || err?.message || 'Unable to sign up');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid place-items-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card max-w-md w-full p-8 rounded-2xl"
      >
        <h1 className="text-3xl font-bold mb-1">Create Account</h1>
        <p className="text-sm text-slate-300 mb-6">Join MindBuddy to track your mood health.</p>

        {error && <div className="mb-4 rounded-lg bg-red-500/20 px-3 py-2 text-sm text-red-200">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-slate-500 bg-slate-950/60 px-3 py-2 text-sm outline-none focus:border-sky-400"
            placeholder="Full Name"
            type="text"
          />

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
            className="w-full rounded-xl bg-green-500 px-4 py-2 text-sm font-semibold text-white hover:bg-green-400 disabled:cursor-not-allowed disabled:opacity-60"
            type="submit"
          >
            {loading ? 'Creating...' : 'Create account'}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-slate-300">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-sky-300 underline">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Signup;
