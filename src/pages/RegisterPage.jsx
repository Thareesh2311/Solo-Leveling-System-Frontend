import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form.username, form.email, form.password);
      toast.success('Awakening complete! Welcome, Hunter!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-void grid-bg">
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-96 h-96 rounded-full bg-soul/5 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md px-4">
        <div className="text-center mb-10">
          <h1 className="font-display text-4xl font-black tracking-widest mb-2 glow-text" style={{color: '#c084fc'}}>
            AWAKENING
          </h1>
          <p className="font-mono text-soul/50 text-sm tracking-wider">HUNTER REGISTRATION PROTOCOL</p>
        </div>

        <div className="glass-panel p-8 border-soul/20">
          <h2 className="font-display text-xl font-bold text-white mb-6 tracking-wide">
            Create Hunter Profile
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="font-mono text-xs text-soul/60 tracking-widest uppercase block mb-2">Hunter Name</label>
              <input
                type="text"
                value={form.username}
                onChange={e => setForm({ ...form, username: e.target.value })}
                className="w-full bg-void/80 border border-soul/20 rounded-lg px-4 py-3 text-white font-body focus:outline-none focus:border-soul/60 transition-all"
                placeholder="SungJinWoo"
                required
              />
            </div>

            <div>
              <label className="font-mono text-xs text-soul/60 tracking-widest uppercase block mb-2">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                className="w-full bg-void/80 border border-soul/20 rounded-lg px-4 py-3 text-white font-body focus:outline-none focus:border-soul/60 transition-all"
                placeholder="hunter@system.io"
                required
              />
            </div>

            <div>
              <label className="font-mono text-xs text-soul/60 tracking-widest uppercase block mb-2">Password</label>
              <input
                type="password"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                className="w-full bg-void/80 border border-soul/20 rounded-lg px-4 py-3 text-white font-body focus:outline-none focus:border-soul/60 transition-all"
                placeholder="••••••••"
                minLength={6}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-soul hover:bg-soul-light text-white font-body font-semibold px-6 py-2.5 rounded-lg transition-all duration-200 hover:shadow-lg hover:shadow-soul/30 active:scale-95 tracking-wide disabled:opacity-50"
            >
              {loading ? 'Awakening...' : '✦ Begin Awakening'}
            </button>
          </form>

          <p className="text-center font-body text-slate-500 text-sm mt-6">
            Already a hunter?{' '}
            <Link to="/login" className="text-mana-light hover:text-mana transition-colors">
              Access Terminal
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
