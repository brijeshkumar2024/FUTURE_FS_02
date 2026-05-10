import { useEffect, useMemo, useState } from 'react';
import { BarChart3, CircleDashed, Contact, TrendingUp, UserPlus, Plus } from 'lucide-react';
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api from '../api/axios';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

const iconMap = [Contact, UserPlus, CircleDashed, TrendingUp, BarChart3];
const pieColors = ['#52a7ff', '#f39c12', '#2ecc71'];

function CountUp({ to }) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / 700);
      setValue(Math.floor(to * p));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{value}</>;
}

export default function DashboardPage() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    api.get('/leads', { params: { page: 1, limit: 100 } }).then((r) => setLeads(r.data.data || [])).catch(() => toast.error('Failed to load dashboard')).finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => {
    const total = leads.length;
    const nw = leads.filter((l) => l.status === 'New').length;
    const contacted = leads.filter((l) => l.status === 'Contacted').length;
    const converted = leads.filter((l) => l.status === 'Converted').length;
    return [
      { label: 'Total Leads', value: total },
      { label: 'New', value: nw },
      { label: 'Contacted', value: contacted },
      { label: 'Converted', value: converted },
      { label: 'Conversion Rate %', value: total ? Math.round((converted / total) * 100) : 0 }
    ];
  }, [leads]);

  const sourceData = useMemo(
    () => Object.entries(leads.reduce((acc, lead) => ({ ...acc, [lead.source || 'Other']: (acc[lead.source || 'Other'] || 0) + 1 }), {})).map(([name, value]) => ({ name, value })),
    [leads]
  );

  const statusData = useMemo(() => {
    const map = leads.reduce((acc, lead) => ({ ...acc, [lead.status || 'New']: (acc[lead.status || 'New'] || 0) + 1 }), {});
    return [
      { name: 'New', value: map.New || 0 },
      { name: 'Contacted', value: map.Contacted || 0 },
      { name: 'Converted', value: map.Converted || 0 }
    ];
  }, [leads]);

  const quickStatusChange = async (id, status) => {
    const previous = leads;
    setLeads((prev) => prev.map((l) => (l._id === id ? { ...l, status } : l)));
    try {
      await api.put(`/leads/${id}`, { status });
      toast.success('Status updated');
    } catch {
      setLeads(previous);
      toast.error('Status update failed');
    }
  };

  return (
    <div className="page-enter">
      <h1>Good morning, {user?.name || 'Admin'} 👋</h1>
      <p className="sub">Your pipeline pulse for today.</p>
      <div className="stats-grid">
        {stats.map((card, idx) => {
          const Icon = iconMap[idx];
          return (
            <article key={card.label} className="glass card">
              <Icon size={18} />
              <small>{card.label}</small>
              <h3>{loading ? '...' : <CountUp to={card.value} />}</h3>
            </article>
          );
        })}
      </div>

      <div className="charts-grid">
        <section className="glass card chart-box">
          <h3>Leads by Source</h3>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={sourceData}>
                <XAxis dataKey="name" stroke="#9898b0" />
                <YAxis stroke="#9898b0" allowDecimals={false} />
                <Tooltip contentStyle={{ background: '#12121a', border: '1px solid rgba(255,255,255,0.1)' }} />
                <Bar dataKey="value" radius={[8, 8, 0, 0]} fill="#7c6aff" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="glass card chart-box">
          <h3>Status Distribution</h3>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85}>
                  {statusData.map((entry, index) => <Cell key={entry.name} fill={pieColors[index % pieColors.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#12121a', border: '1px solid rgba(255,255,255,0.1)' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="legend"><StatusBadge status="New" /><StatusBadge status="Contacted" /><StatusBadge status="Converted" /></div>
        </section>
      </div>

      <section className="glass card mt">
        <h3>Recent Leads</h3>
        {loading ? <div className="skeleton-table" /> : (
          <div className="table-scroll"><table><thead><tr><th>Name</th><th>Email</th><th>Status</th><th>Quick Change</th></tr></thead><tbody>
            {leads.slice(0, 5).map((lead) => <tr key={lead._id}><td>{lead.name}</td><td>{lead.email}</td><td><StatusBadge status={lead.status} /></td><td><select value={lead.status} onChange={(e) => quickStatusChange(lead._id, e.target.value)}>{['New', 'Contacted', 'Converted'].map((s) => <option key={s}>{s}</option>)}</select></td></tr>)}
          </tbody></table></div>
        )}
      </section>

      <Link to="/leads" className="fab" title="Quick Add Lead"><Plus size={20} /></Link>
    </div>
  );
}