import { useEffect, useState } from 'react';
import { fetchAnalytics } from '../services/analyticsService';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const COLORS = ['#22c55e', '#f97316', '#fb923c', '#3b82f6'];

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchAnalytics();
        setAnalytics(data);
      } catch (err) {
        setError(err?.response?.data?.message || err?.message || 'Unable to load analytics');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <p>Loading analytics...</p>;
  if (error) return <p className="text-rose-300">{error}</p>;

  const trendData = analytics?.trend?.length ? analytics.trend : Array.from({ length: 7 }, (_, i) => ({ day: `Day ${i + 1}`, score: 0 }));
  const screenVsStress = analytics?.screenVsStress?.length ? analytics.screenVsStress : Array.from({ length: 7 }, () => ({ screenTime: 0, stress: 0 }));
  const sleepDistribution = analytics?.sleepDistribution || { poor: 1, fair: 2, good: 2, excellent: 2 };

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-card p-5 rounded-2xl">
          <h3 className="font-semibold text-slate-100">Avg Weekly Score</h3>
          <p className="text-3xl font-bold">{analytics.avgWeeklyScore}</p>
        </div>
        <div className="glass-card p-5 rounded-2xl">
          <h3 className="font-semibold text-slate-100">Best Day</h3>
          <p className="text-2xl font-bold">{analytics.bestDay.day || '--'}</p>
          <p className="text-sm">Score: {analytics.bestDay.score}</p>
        </div>
        <div className="glass-card p-5 rounded-2xl">
          <h3 className="font-semibold text-slate-100">Mood Consistency</h3>
          <p className="text-3xl font-bold">{analytics.moodConsistency}%</p>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="glass-card p-5 rounded-2xl">
          <h4 className="mb-3">Weekly score graph</h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="day" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ background: '#0b1221', border: '1px solid #334155' }} />
                <Line type="monotone" dataKey="score" stroke="#38bdf8" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl">
          <h4 className="mb-3">Screen vs Stress</h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={screenVsStress}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="screenTime" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ background: '#0b1221', border: '1px solid #334155' }} />
                <Bar dataKey="stress" fill="#f97316" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card p-5 rounded-2xl md:col-span-2">
          <h4 className="mb-3">Sleep distribution</h4>
          <p className="text-sm text-slate-300">{analytics.summary?.message || 'Default distribution shown when data is insufficient.'}</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={Object.entries(analytics.sleepDistribution || {}).map(([name, value]) => ({ name, value }))}
                  dataKey="value"
                  nameKey="name"
                  label
                >
                  {Object.keys(analytics.sleepDistribution || {}).map((entry, idx) => (
                    <Cell key={`cell-${entry}`} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#0b1221', border: '1px solid #334155' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Analytics;
