import { useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import LeadModal from '../components/LeadModal';
import StatusBadge from '../components/StatusBadge';

const FILTERS = ['All', 'New', 'Contacted', 'Converted'];

export default function LeadsPage() {
  const [leads, setLeads] = useState([]);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [status, setStatus] = useState('All');
  const [source, setSource] = useState('All');
  const [sortBy, setSortBy] = useState('createdAt');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [openLead, setOpenLead] = useState('');
  const [noteInput, setNoteInput] = useState({});
  const [modal, setModal] = useState({ open: false, lead: null });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query), 350);
    return () => clearTimeout(t);
  }, [query]);

  const fetchLeads = async (targetPage = page) => {
    setLoading(true);
    try {
      const { data } = await api.get('/leads', {
        params: {
          page: targetPage,
          limit: 10,
          search: debouncedQuery,
          status,
          source,
          sortBy,
          sortDir: sortBy === 'createdAt' ? 'desc' : 'asc'
        }
      });
      setLeads(data.data || []);
      setPagination(data.pagination || { total: 0, totalPages: 1 });
      setPage(targetPage);
    } catch {
      toast.error('Failed to fetch leads');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads(1);
  }, [debouncedQuery, status, source, sortBy]);

  const counts = useMemo(() => FILTERS.reduce((acc, f) => ({ ...acc, [f]: f === 'All' ? pagination.total : 0 }), {}), [pagination.total]);
  const sources = useMemo(() => ['All', 'Website', 'LinkedIn', 'Referral', 'Cold Call', 'Event', 'Other'], []);

  const saveLead = async (payload) => {
    const prev = leads;
    try {
      if (modal.lead?._id) {
        setLeads((curr) => curr.map((l) => (l._id === modal.lead._id ? { ...l, ...payload } : l)));
        await api.put(`/leads/${modal.lead._id}`, payload);
        toast.success('Lead updated');
      } else {
        const optimistic = { ...payload, _id: `tmp-${Date.now()}`, createdAt: new Date().toISOString(), notes: [] };
        setLeads((curr) => [optimistic, ...curr].slice(0, 10));
        await api.post('/leads', payload);
        toast.success('Lead created');
      }
      setModal({ open: false, lead: null });
      await fetchLeads(page);
    } catch (err) {
      setLeads(prev);
      toast.error(err.response?.data?.message || 'Could not save lead');
    }
  };

  const deleteLead = async (id) => {
    if (!window.confirm('Delete this lead permanently?')) return;
    const prev = leads;
    setLeads((curr) => curr.filter((l) => l._id !== id));
    try {
      await api.delete(`/leads/${id}`);
      toast.success('Lead deleted');
      await fetchLeads(page);
    } catch {
      setLeads(prev);
      toast.error('Delete failed');
    }
  };

  const addNote = async (id) => {
    const text = (noteInput[id] || '').trim();
    if (!text) return;
    const prev = leads;
    const optimisticNote = { text, author: 'Admin', createdAt: new Date().toISOString() };
    setLeads((curr) => curr.map((l) => (l._id === id ? { ...l, notes: [...(l.notes || []), optimisticNote] } : l)));
    try {
      await api.post(`/leads/${id}/notes`, { text });
      setNoteInput((s) => ({ ...s, [id]: '' }));
      await fetchLeads(page);
      toast.success('Note added');
    } catch {
      setLeads(prev);
      toast.error('Could not add note');
    }
  };

  return (
    <div className="page-enter">
      <div className="head-row">
        <h1>Leads <span className="count-badge">{pagination.total}</span></h1>
        <button className="primary" onClick={() => setModal({ open: true, lead: null })}><Plus size={16} /> Add Lead</button>
      </div>

      <section className="glass card controls">
        <div className="search"><Search size={16} /><input placeholder="Search by name, email, phone" value={query} onChange={(e) => setQuery(e.target.value)} /></div>
        <div className="tabs">{FILTERS.map((f) => <button key={f} className={status === f ? 'active' : ''} onClick={() => setStatus(f)}>{f} <span>{f === status || f === 'All' ? counts[f] : ''}</span></button>)}</div>
        <select value={source} onChange={(e) => setSource(e.target.value)}>{sources.map((s) => <option key={s}>{s}</option>)}</select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}><option value="createdAt">Sort: Date</option><option value="name">Sort: Name</option><option value="status">Sort: Status</option></select>
      </section>

      <section className="glass card">
        {loading ? <div className="skeleton-table" /> : !leads.length ? <div className="empty">No leads found. Add your first lead to get started.</div> : (
          <div className="table-scroll"><table><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Source</th><th>Status</th><th>Notes</th><th>Date Added</th><th>Actions</th></tr></thead><tbody>
            {leads.map((lead) => (
              <tr key={lead._id}><td colSpan="8" style={{ padding: 0, border: 0 }}>
                <table style={{ width: '100%' }}><tbody>
                  <tr onClick={() => setOpenLead((v) => (v === lead._id ? '' : lead._id))}>
                    <td><div className="lead-name"><span className="avatar">{(lead.name || 'L')[0]}</span>{lead.name}</div></td>
                    <td>{lead.email}</td><td>{lead.phone || '-'}</td><td>{lead.source || 'Other'}</td><td><StatusBadge status={lead.status} /></td>
                    <td><span className="count-badge">{lead.notes?.length || 0}</span></td><td>{new Date(lead.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button className="icon-btn" title="Edit" onClick={(e) => { e.stopPropagation(); setModal({ open: true, lead }); }}><Pencil size={14} /></button>
                      <button className="icon-btn danger" title="Delete" onClick={(e) => { e.stopPropagation(); deleteLead(lead._id); }}><Trash2 size={14} /></button>
                    </td>
                  </tr>
                  {openLead === lead._id && <tr><td colSpan="8"><div className="notes-panel">{(lead.notes || []).map((note, idx) => <p key={`${lead._id}-${idx}`}><b>{note.author || 'Admin'}:</b> {note.text} <small>{new Date(note.createdAt).toLocaleString()}</small></p>)}<input placeholder="Add note and press Enter" value={noteInput[lead._id] || ''} onChange={(e) => setNoteInput((s) => ({ ...s, [lead._id]: e.target.value }))} onKeyDown={(e) => e.key === 'Enter' && addNote(lead._id)} /></div></td></tr>}
                </tbody></table>
              </td></tr>
            ))}
          </tbody></table></div>
        )}

        <div className="pager"><button disabled={page === 1} onClick={() => fetchLeads(page - 1)}>Prev</button><span>{page}/{pagination.totalPages || 1}</span><button disabled={page >= (pagination.totalPages || 1)} onClick={() => fetchLeads(page + 1)}>Next</button></div>
      </section>

      <LeadModal open={modal.open} lead={modal.lead} onClose={() => setModal({ open: false, lead: null })} onSave={saveLead} />
    </div>
  );
}