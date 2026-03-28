import { useEffect, useState } from 'react';
import { fetchDashboard } from '../services/dashboardService';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchDashboard();
        setDashboard(data);
      } catch (err) {
        setError(err?.response?.data?.message || err?.message || 'Cannot load dashboard');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  if (loading) return <p>Loading dashboard...</p>;
  if (error) return <p className="text-rose-300">{error}</p>;

  const stats = dashboard?.stats || {};
  const moodScale = { angry: 2, sad: 4, neutral: 6, happy: 8 };
  const moodTrend = (dashboard?.moodTrend || []).map((row) => ({
    ...row,
    value: moodScale[row.mood] || 6,
    mood: row.mood || 'neutral'
  }));

  const pageVariants = {
    hidden: { opacity: 0, y: 18 },
    visible: { opacity: 1, y: 0, transition: { staggerChildren: 0.09, duration: 0.6 } }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20, scale: 0.97 },
    visible: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 110, damping: 14 } }
  };

  const { user } = useAuth();

  return (
    <motion.div className="space-y-6" initial="hidden" animate="visible" variants={pageVariants}>
      {user?.isPremium && (
        <div className="rounded-2xl border border-emerald-400/30 bg-emerald-900/30 p-3 text-emerald-200 shadow-lg">
          <p className="text-sm font-medium">Premium mode active: unlock enhanced insights, green interface, and advanced animations.</p>
        </div>
      )}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <motion.div variants={cardVariants} className="glass-card p-5 rounded-2xl border border-emerald-300/20 bg-gradient-to-br from-emerald-800/70 via-emerald-700/35 to-slate-900/30" whileHover={{ y: -5 }}>
          <p className="text-sm uppercase text-emerald-200">Overall Score</p>
          <h2 className="text-4xl font-black mt-2 text-emerald-50">{dashboard?.score ?? '--'}</h2>
          <p className="text-xs text-emerald-100/80 mt-1">A more balanced life is near.</p>
        </motion.div>

        <motion.div variants={cardVariants} className="glass-card p-5 rounded-2xl border border-emerald-300/20 bg-gradient-to-br from-teal-800/70 via-emerald-700/35 to-slate-900/30" whileHover={{ y: -5 }}>
          <p className="text-sm uppercase text-emerald-200">Sleep Hours</p>
          <h2 className="text-3xl font-semibold mt-2 text-emerald-100">{stats.sleepHours ?? '--'}</h2>
          <p className="text-xs text-emerald-100/80 mt-1">Last update</p>
        </motion.div>

        <motion.div variants={cardVariants} className="glass-card p-5 rounded-2xl border border-emerald-300/20 bg-gradient-to-br from-emerald-700/60 via-emerald-500/30 to-slate-900/30" whileHover={{ y: -5 }}>
          <p className="text-sm uppercase text-emerald-200">Steps</p>
          <h2 className="text-3xl font-semibold mt-2 text-emerald-100">{stats.steps ?? '--'}</h2>
          <p className="text-xs text-emerald-100/80 mt-1">Last update</p>
        </motion.div>

        <motion.div variants={cardVariants} className="glass-card p-5 rounded-2xl border border-emerald-300/20 bg-gradient-to-br from-emerald-600/60 via-cyan-600/25 to-slate-800/30" whileHover={{ y: -5 }}>
          <p className="text-sm uppercase text-emerald-200">Screen Time</p>
          <h2 className="text-3xl font-semibold mt-2 text-emerald-100">{stats.screenTime ?? '--'}h</h2>
          <p className="text-xs text-emerald-100/80 mt-1">Last update</p>
        </motion.div>

        <motion.div variants={cardVariants} className="glass-card p-5 rounded-2xl border border-rose-400/20 bg-gradient-to-br from-emerald-700/60 via-green-500/30 to-slate-800/30" whileHover={{ y: -5 }}>
          <p className="text-sm uppercase text-emerald-200">Stress Level</p>
          <h2 className="text-3xl font-semibold mt-2 text-emerald-100">{stats.stress ?? '--'}</h2>
          <p className="text-xs text-emerald-100/80 mt-1">Latest modeled stress score</p>
        </motion.div>

        <motion.div variants={cardVariants} className="glass-card p-5 rounded-2xl border border-amber-300/20 bg-gradient-to-br from-green-750/60 via-lime-600/30 to-slate-800/30" whileHover={{ y: -5 }}>
          <p className="text-sm uppercase text-emerald-200">Risk Level</p>
          <h2 className="text-3xl font-semibold mt-2 text-emerald-100">{(stats.risk || '--').toUpperCase()}</h2>
          <p className="text-xs text-emerald-100/80 mt-1">Based on latest stress check</p>
        </motion.div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <motion.div variants={cardVariants} className="glass-card p-5 rounded-2xl border border-emerald-300/20 bg-gradient-to-br from-slate-950/80 via-emerald-900/50 to-slate-800/55" whileHover={{ y: -3 }}>
          <h3 className="text-xl font-semibold mb-3 text-emerald-100">Mood Trend</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={moodTrend} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="date" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{ background: '#020617', border: '1px solid #334155' }}
                  formatter={(value, name, props) => {
                    const moodPoint = moodTrend[props.payload.index]?.mood;
                    return [moodPoint || value, 'Mood'];
                  }}
                />
                <Line type="monotone" dataKey="value" stroke="#38bdf8" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div className="glass-card p-5 rounded-2xl" whileHover={{ y: -3 }}>
          <h3 className="text-xl font-semibold mb-3">Sleep vs Stress</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dashboard?.sleepVsStress || []} margin={{ top: 10, right: 15, left: 0, bottom: 5 }}>
                <defs>
                  <linearGradient id="colorSleep" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0.1} />
                  </linearGradient>
                  <linearGradient id="colorStress" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.1} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ background: '#020617', border: '1px solid #334155' }} />
                <Area type="monotone" dataKey="sleep" stroke="#22c55e" fillOpacity={1} fill="url(#colorSleep)" />
                <Area type="monotone" dataKey="stress" stroke="#f43f5e" fillOpacity={1} fill="url(#colorStress)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </section>
    </motion.div>
  );
};

export default Dashboard;
