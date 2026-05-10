import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Grid2x2, Menu, Settings, Users, X, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/', label: 'Dashboard', icon: Grid2x2 },
  { to: '/leads', label: 'Leads', icon: Users },
  { to: '/settings', label: 'Settings', icon: Settings }
];

export default function AppLayout() {
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState({ x: 0, y: 0 });
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const onMove = (e) => setCursor({ x: e.clientX, y: e.clientY });
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  const doLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <div className="cursor-dot" style={{ transform: `translate(${cursor.x - 10}px, ${cursor.y - 10}px)` }} />
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div>
          <Link to="/" className="brand">
            <span>⚡</span> LeadFlow CRM
          </Link>
          <nav className="nav-list">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink key={item.to} to={item.to} end={item.to === '/'} className="nav-link" onClick={() => setOpen(false)}>
                  <Icon size={16} /> {item.label}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="user-box">
          <div className="avatar">{(user?.name || 'A')[0].toUpperCase()}</div>
          <div>
            <p>{user?.name || 'Admin User'}</p>
            <small>{user?.email || 'admin@leadflow.io'}</small>
          </div>
          <button className="icon-btn" onClick={doLogout} title="Logout">
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="mobile-header">
          <button className="icon-btn" onClick={() => setOpen((v) => !v)}>{open ? <X size={18} /> : <Menu size={18} />}</button>
          <h2>LeadFlow CRM</h2>
        </header>
        <div className="page-wrap">
          <Outlet />
        </div>
      </div>

      <nav className="bottom-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink key={item.to} to={item.to} end={item.to === '/'} className="bottom-link">
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
      {open && <div className="overlay" onClick={() => setOpen(false)} />}
    </div>
  );
}