import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { FiPieChart, FiHome, FiMessageCircle, FiUser, FiFileText, FiLogOut, FiShield } from 'react-icons/fi';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: FiHome },
  { to: '/tracker', label: 'Daily Tracker', icon: FiShield },
  { to: '/analytics', label: 'Analytics', icon: FiPieChart },
  { to: '/chat', label: 'Chat', icon: FiMessageCircle },
  { to: '/profile', label: 'Profile', icon: FiUser },
  { to: '/report', label: 'Report', icon: FiFileText },
];

function classNames(...classes) {
  return classes.filter(Boolean).join(' ');
}

const Layout = ({ children }) => {
  const { logout, user, setUser } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState(localStorage.getItem('mindbuddy_theme') || 'dark');

  useEffect(() => {
    document.body.className = mode;
    localStorage.setItem('mindbuddy_theme', mode);
  }, [mode]);

  return (
    <div className={`min-h-screen text-slate-100 sm:flex ${user?.isPremium ? 'premium-mode' : ''}`} style={{ background: user?.isPremium ? 'linear-gradient(120deg, #0f4024 0%, #113f49 50%, #13454c 100%)' : 'radial-gradient(circle at top left, rgba(49,213,179,0.4), transparent 45%), radial-gradient(circle at bottom right, rgba(79,140,255,0.35), transparent 45%)' }}>
      <aside className="glass-card flex-shrink-0 w-full sm:w-72 p-5 border border-white/15 backdrop-blur-xl" aria-label="main navigation">
        <div className="mb-8">
          <Link to="/dashboard" className="flex items-center gap-2 text-cyan-100 hover:text-cyan-200" title="Go to dashboard">
            <img src="/logo192.png" alt="MindBuddy logo" className="h-8 w-8 rounded-lg border border-cyan-300/30 bg-white/10" />
            <span className="text-2xl font-bold tracking-tight drop-shadow-lg">MindBuddy</span>
          </Link>
          <p className="text-sm text-slate-200">Welcome back{user?.email ? `, ${user.email}` : ''}</p>
          {user?.isPremium && (
            <span className="inline-flex items-center rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-200 shadow-sm ring-1 ring-emerald-400/30">
              Premium Member
            </span>
          )}
          <button
            onClick={() => setMode((current) => (current === 'dark' ? 'light' : 'dark'))}
            className="mt-2 rounded-lg border border-slate-500 px-2 py-1 text-xs text-slate-200 hover:bg-white/10"
          >
            {mode === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
          </button>
          <button
            onClick={() => {
              const isPremium = !user?.isPremium;
              setUser((prev) => ({ ...(prev || {}), isPremium }));
            }}
            className="mt-2 rounded-lg border border-emerald-500 px-2 py-1 text-xs text-emerald-200 hover:bg-emerald-500/20"
          >
            {user?.isPremium ? 'Disable Premium' : 'Enable Premium'}
          </button>
        </div>

        <nav className="space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  classNames(
                    'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all',
                    isActive ? 'bg-sky-500/30 text-sky-100' : 'text-slate-300 hover:bg-white/10 hover:text-sky-100'
                  )
                }
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <button
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className="mt-6 flex w-full items-center gap-2 rounded-xl bg-rose-500/20 px-3 py-2 text-sm text-rose-300 hover:bg-rose-500/30"
        >
          <FiLogOut className="h-4 w-4" />
          Logout
        </button>
      </aside>

      <main className="flex-1 p-4 sm:p-8 space-y-6"><Outlet /></main>
    </div>
  );
};

export default Layout;
