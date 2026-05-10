import { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';

const EMPTY = { name: '', email: '', phone: '', source: 'Website', status: 'New' };
const SOURCES = ['Website', 'LinkedIn', 'Referral', 'Cold Call', 'Event', 'Other'];
const STATUSES = ['New', 'Contacted', 'Converted'];

export default function LeadModal({ open, lead, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(lead ? { name: lead.name || '', email: lead.email || '', phone: lead.phone || '', source: lead.source || 'Website', status: lead.status || 'New' } : EMPTY);
    setErrors({});
  }, [lead, open]);

  const validate = useMemo(
    () => ({
      name: form.name.trim().length < 2 ? 'Full name is required' : '',
      email: !/^\S+@\S+\.\S+$/.test(form.email) ? 'Enter a valid email' : '',
      phone: form.phone && form.phone.replace(/\D/g, '').length < 8 ? 'Enter a valid phone number' : ''
    }),
    [form]
  );

  const submit = async (e) => {
    e.preventDefault();
    setErrors(validate);
    if (Object.values(validate).some(Boolean)) return;
    setSaving(true);
    await onSave(form);
    setSaving(false);
  };

  if (!open) return null;

  return (
    <div className="modal-wrap">
      <div className="modal-card slide-in">
        <div className="modal-head">
          <h3>{lead ? 'Edit Lead' : 'Add New Lead'}</h3>
          <button className="icon-btn" type="button" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={submit} className="modal-form">
          <label>Full Name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          {errors.name && <small className="err">{errors.name}</small>}
          <label>Email<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          {errors.email && <small className="err">{errors.email}</small>}
          <label>Phone<input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
          {errors.phone && <small className="err">{errors.phone}</small>}
          <div className="grid-2">
            <label>Source<select value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })}>{SOURCES.map((s) => <option key={s}>{s}</option>)}</select></label>
            <label>Status<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select></label>
          </div>
          <div className="modal-actions">
            <button type="button" className="ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="primary" disabled={saving}>{saving ? 'Saving...' : 'Save Lead'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}