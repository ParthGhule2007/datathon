import { useEffect, useMemo, useState } from 'react';
import { fetchAqi } from '../utils/aqi';
import { moodMap, moodEmoji } from '../utils/moodMap';
import { sendDailyTracker } from '../services/trackerService';
import { motion } from 'framer-motion';
import Toast from '../components/Toast';

const DailyTracker = () => {
  const [stepCount, setStepCount] = useState('');
  const [screenTime, setScreenTime] = useState('');
  const [sleepHours, setSleepHours] = useState('');
  const [aqi, setAqi] = useState('');
  const [aqiStatus, setAqiStatus] = useState('Initializing...');
  const [mood, setMood] = useState('neutral');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ type: '', message: '' });

  const moodDisplay = useMemo(() => moodEmoji[mood], [mood]);

  useEffect(() => {
    const loadAqi = async () => {
      if (!navigator.geolocation) {
        setAqiStatus('Geolocation not supported - manual mode');
        return;
      }

      setAqiStatus('Getting location...');
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          setAqiStatus('Location found, fetching AQI…');
          try {
            const value = await fetchAqi(pos.coords.latitude, pos.coords.longitude);
            setAqi(value);
            setAqiStatus('Auto-detected');
          } catch (err) {
            setAqiStatus('AQI fetch failed; enter manually');
          }
        },
        () => {
          setAqiStatus('Location denied; enter manually');
        },
        { timeout: 15000 }
      );
    };

    loadAqi();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stepCount || !screenTime || !sleepHours || !aqi) {
      setToast({ type: 'error', message: 'Please complete all tracker fields' });
      return;
    }

    setLoading(true);

    try {
      const payload = {
        mood,
        sleepHours: Number(sleepHours),
        screenTime: Number(screenTime),
        stepCount: Number(stepCount),
        aqi: Number(aqi),
      };

      await sendDailyTracker(payload);
      setToast({ type: 'success', message: 'Daily data submitted successfully!' });
      setStepCount('');
      setScreenTime('');
      setSleepHours('');
    } catch (err) {
      setToast({ type: 'error', message: err?.response?.data?.error || err?.message || 'Submission failed' });
    } finally {
      setLoading(false);
      setTimeout(() => setToast({}), 4000);
    }
  };

  return (
    <div className="space-y-6">
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({})} />

      <section className="glass-card p-5 rounded-2xl">
        <h2 className="text-xl font-semibold mb-2">Auto Data Section</h2>
        <p className="text-sm text-slate-300 mb-3">Status: <strong>{aqiStatus}</strong></p>

        <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
          <div className="space-y-1">
            <label className="text-sm uppercase text-slate-300">AQI</label>
            <input
              value={aqi}
              onChange={(e) => setAqi(e.target.value)}
              type="number"
              placeholder="Enter AQI"
              className="w-full rounded-xl border border-slate-600 bg-slate-950/50 px-3 py-2"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm uppercase text-slate-300">Step Count</label>
            <input
              value={stepCount}
              onChange={(e) => setStepCount(e.target.value)}
              type="number"
              placeholder="8000"
              className="w-full rounded-xl border border-slate-600 bg-slate-950/50 px-3 py-2"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm uppercase text-slate-300">Screen Time (hours)</label>
            <input
              value={screenTime}
              onChange={(e) => setScreenTime(e.target.value)}
              type="number"
              placeholder="5"
              step="0.1"
              className="w-full rounded-xl border border-slate-600 bg-slate-950/50 px-3 py-2"
            />
          </div>

          <div className="space-y-1">
            <label className="text-sm uppercase text-slate-300">Sleep Hours</label>
            <input
              value={sleepHours}
              onChange={(e) => setSleepHours(e.target.value)}
              type="number"
              placeholder="7"
              step="0.1"
              className="w-full rounded-xl border border-slate-600 bg-slate-950/50 px-3 py-2"
            />
          </div>

          <div className="md:col-span-2">
            <p className="my-2 font-medium">Mood selection</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {moodMap.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMood(m)}
                  className={`rounded-xl border px-3 py-2 text-left transition ${mood === m ? 'border-sky-400 bg-sky-500/30' : 'border-slate-600 bg-slate-950/50 hover:border-sky-300'}`}
                >
                  <span className="text-2xl block">{moodEmoji[m]}</span>
                  <span className="text-xs uppercase">{m}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-2 text-right">
            <button
              disabled={loading}
              className="rounded-xl bg-sky-500 px-5 py-2 font-semibold text-white hover:bg-sky-400 disabled:opacity-60"
              type="submit"
            >
              {loading ? 'Saving...' : 'Submit Daily Tracker'}
            </button>
          </div>
        </form>
      </section>

      <section className="glass-card p-5 rounded-2xl">
        <h3 className="text-lg font-semibold">Summary</h3>
        <p className="text-slate-300 mt-2">Mood: {moodDisplay} {mood}</p>
        <p className="text-slate-300">Highest category: {stepCount ? `${stepCount} steps` : '—'}</p>
      </section>
    </div>
  );
};

export default DailyTracker;
