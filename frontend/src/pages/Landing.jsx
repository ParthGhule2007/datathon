import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const Landing = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/login', { replace: true });
    }, 35000); // 35 seconds can be changed to 30000 or 40000

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-emerald-900 via-teal-900 to-slate-950 text-emerald-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
        className="glass-card p-10 rounded-3xl border border-emerald-300/25 shadow-2xl"
      >
        <img src="/logo192.png" alt="MindBuddy logo" className="mx-auto h-24 w-24 rounded-lg border border-emerald-200/40 bg-white/10" />
        <h1 className="mt-5 text-4xl font-black text-emerald-100">MindBuddy</h1>
        <p className="mt-2 text-sm text-emerald-200 opacity-90">Building calm, clarity, and confidence.</p>
      </motion.div>
      <p className="mt-6 text-xs text-emerald-100/80">Redirecting to login in 35 seconds...</p>
    </div>
  );
};

export default Landing;
