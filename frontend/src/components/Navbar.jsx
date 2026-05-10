import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-6">
          <div className="text-lg font-bold text-teal-700">Client Lead CRM</div>
          <nav className="flex gap-3 text-sm font-medium text-slate-600">
            <Link to="/" className="rounded-lg px-3 py-1.5 hover:bg-slate-100">Dashboard</Link>
            <Link to="/leads" className="rounded-lg px-3 py-1.5 hover:bg-slate-100">Leads</Link>
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-slate-600">{user?.name}</span>
          <button onClick={handleLogout} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700">
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}