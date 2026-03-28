import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="min-h-screen grid place-items-center p-4">
    <div className="glass-card p-8 rounded-2xl text-center">
      <h1 className="text-4xl font-bold mb-2">404</h1>
      <p className="text-slate-300 mb-4">Page not found.</p>
      <Link to="/dashboard" className="rounded-lg bg-sky-500 px-4 py-2 text-white hover:bg-sky-400">Go Home</Link>
    </div>
  </div>
);

export default NotFound;
