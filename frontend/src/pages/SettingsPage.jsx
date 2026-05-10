import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const defaultPrefs = {
  emailAlerts: true,
  compactTable: false,
  defaultLeadStatus: 'New'
};

export default function SettingsPage() {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [prefs, setPrefs] = useState(() => {
    const saved = localStorage.getItem('crm_prefs');
    return saved ? JSON.parse(saved) : defaultPrefs;
  });
  const [health, setHealth] = useState({ loading: true, ok: false });

  useEffect(() => {
    api
      .get('/health')
      .then(() => setHealth({ loading: false, ok: true }))
      .catch(() => setHealth({ loading: false, ok: false }));
  }, []);

  const saveProfile = () => {
    if (!name.trim()) {
      toast.error('Name is required');
      return;
    }
    updateProfile({ name: name.trim() });
    toast.success('Profile updated');
  };

  const savePrefs = () => {
    localStorage.setItem('crm_prefs', JSON.stringify(prefs));
    toast.success('Preferences saved');
  };

  return (
    <div className="page-enter">
      <h1>Settings</h1>
      <p className="sub">Manage your profile, preferences, and connection status.</p>

      <section className="glass card">
        <h3>Profile</h3>
        <div className="grid-2">
          <label>
            Full Name
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label>
            Email
            <input value={user?.email || ''} disabled />
          </label>
        </div>
        <div className="modal-actions">
          <button className="primary" onClick={saveProfile}>Save Profile</button>
        </div>
      </section>

      <section className="glass card mt">
        <h3>Preferences</h3>
        <div className="tabs" style={{ marginBottom: 12 }}>
          <button className={prefs.emailAlerts ? 'active' : ''} onClick={() => setPrefs((p) => ({ ...p, emailAlerts: !p.emailAlerts }))}>Email Alerts: {prefs.emailAlerts ? 'On' : 'Off'}</button>
          <button className={prefs.compactTable ? 'active' : ''} onClick={() => setPrefs((p) => ({ ...p, compactTable: !p.compactTable }))}>Compact Table: {prefs.compactTable ? 'On' : 'Off'}</button>
        </div>
        <label>
          Default New Lead Status
          <select value={prefs.defaultLeadStatus} onChange={(e) => setPrefs((p) => ({ ...p, defaultLeadStatus: e.target.value }))}>
            <option value="New">New</option>
            <option value="Contacted">Contacted</option>
            <option value="Converted">Converted</option>
          </select>
        </label>
        <div className="modal-actions">
          <button className="primary" onClick={savePrefs}>Save Preferences</button>
        </div>
      </section>

      <section className="glass card mt">
        <h3>API Connection</h3>
        <p className="muted">Base URL: {import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'}</p>
        <p className="muted">Health Check: {health.loading ? 'Checking...' : health.ok ? 'Connected' : 'Disconnected'}</p>
      </section>
    </div>
  );
}