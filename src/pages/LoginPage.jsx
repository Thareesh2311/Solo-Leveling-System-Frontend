import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back, Hunter!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-void grid-bg">
      {/* Ambient glow */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-96 h-96 rounded-full bg-mana/5 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md px-4">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="font-display text-4xl font-black text-white tracking-widest mb-2 glow-text" style={{color: '#818cf8'}}>
            SYSTEM
          </h1>
          <p className="font-mono text-mana/50 text-sm tracking-wider">HUNTER AUTHENTICATION PROTOCOL</p>
        </div>

        <div className="glass-panel p-8">
          <h2 className="font-display text-xl font-bold text-white mb-6 tracking-wide">
            Access Terminal
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="font-mono text-xs text-mana/60 tracking-widest uppercase block mb-2">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                className="w-full bg-void/80 border border-mana/20 rounded-lg px-4 py-3 text-white font-body focus:outline-none focus:border-mana/60 focus:shadow-lg focus:shadow-mana/10 transition-all"
                placeholder="hunter@system.io"
                required
              />
            </div>

            <div>
              <label className="font-mono text-xs text-mana/60 tracking-widest uppercase block mb-2">Password</label>
              <input
                type="password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                className="w-full bg-void/80 border border-mana/20 rounded-lg px-4 py-3 text-white font-body focus:outline-none focus:border-mana/60 focus:shadow-lg focus:shadow-mana/10 transition-all"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Authenticating...' : '⚡ Enter the System'}
            </button>
          </form>

          <p className="text-center font-body text-slate-500 text-sm mt-6">
            No account?{' '}
            <Link to="/register" className="text-mana-light hover:text-soul-light transition-colors">
              Awaken as a new Hunter
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
