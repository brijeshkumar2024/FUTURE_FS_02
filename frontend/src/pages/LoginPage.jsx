import { Eye, EyeOff, LoaderCircle } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const payload = isRegister ? form : { email: form.email, password: form.password };
      const { data } = await api.post(endpoint, payload);
      login(data);
      toast.success(isRegister ? 'Account created' : 'Welcome back');
      navigate('/');
    } catch (err) {
      const message = err.response?.data?.message || 'Authentication failed';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="orb orb1" />
      <div className="orb orb2" />
      <div className="auth-card">
        <h1>⚡ Admin Login</h1>
        <p>LeadFlow CRM control panel</p>
        <form onSubmit={submit}>
          {isRegister && <input placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />}
          <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          <div className="pwd-wrap">
            <input type={showPassword ? 'text' : 'password'} placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
            <button type="button" onClick={() => setShowPassword((v) => !v)}>{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button>
          </div>
          {error && <div className="err-box">{error}</div>}
          <button className="primary big" disabled={loading}>{loading ? <><LoaderCircle size={16} className="spin" /> Please wait</> : (isRegister ? 'Create Account' : 'Login')}</button>
        </form>
        <p>
          {isRegister ? 'Already have an account?' : 'Need an account?'}{' '}
          <button className="text-btn" onClick={() => setIsRegister((v) => !v)}>{isRegister ? 'Login' : 'Register'}</button>
        </p>
      </div>
    </div>
  );
}