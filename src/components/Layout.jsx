import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const RANK_COLORS = {
  E: 'text-slate-400', D: 'text-green-400', C: 'text-blue-400',
  B: 'text-purple-400', A: 'text-amber-400', S: 'text-red-400'
};

const navItems = [
  { to: '/dashboard', label: 'Status Window', icon: '◈' },
  { to: '/quests', label: 'Daily Quests', icon: '⚔' },
  { to: '/stats', label: 'Hunter Stats', icon: '◆' },
  { to: '/achievements', label: 'Achievements', icon: '★' },
];

export default function Layout() {
  const { player, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const xpPercent = player ? Math.floor((player.currentXP / player.xpToNextLevel) * 100) : 0;

  return (
    <div className="flex h-screen bg-void grid-bg overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 flex flex-col bg-shadow/90 backdrop-blur border-r border-mana/10">
        {/* Logo */}
        <div className="p-6 border-b border-mana/10">
          <h1 className="font-display text-xl font-bold text-mana-light tracking-widest">
            ⬡ SYSTEM
          </h1>
          <p className="font-mono text-xs text-mana/50 mt-1 tracking-wider">HUNTER PROTOCOL v2.0</p>
        </div>

        {/* Player mini-card */}
        {player && (
          <div className="p-4 border-b border-mana/10">
            <div className="glass-panel p-3">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-lg bg-portal flex items-center justify-center border border-mana/30 font-display text-mana font-bold">
                  {player.username[0].toUpperCase()}
                </div>
                <div>
                  <p className="font-body font-semibold text-white text-sm">{player.username}</p>
                  <div className="flex items-center gap-2">
                    <span className={`rank-badge rank-${player.rank}`}>{player.rank}</span>
                    <span className="font-mono text-xs text-mana/60">Lv.{player.level}</span>
                  </div>
                </div>
              </div>
              {/* XP Bar */}
              <div className="stat-bar-bg mb-1">
                <div className="xp-bar" style={{ width: `${xpPercent}%` }} />
              </div>
              <p className="font-mono text-xs text-mana/40 text-right">
                {player.currentXP} / {player.xpToNextLevel} XP
              </p>
              {player.streak > 0 && (
                <div className="flex items-center gap-1 mt-2">
                  <span className="text-orange-400 text-sm">🔥</span>
                  <span className="font-mono text-xs text-orange-400">{player.streak} day streak</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Nav Links */}
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg font-body font-semibold tracking-wide text-sm transition-all duration-200 ${
                  isActive
                    ? 'bg-mana/20 text-mana-light border border-mana/30 shadow-lg shadow-mana/10'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-mana/10'
                }`
              }
            >
              <span className="text-lg">{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-mana/10">
          <button
            onClick={handleLogout}
            className="w-full text-left flex items-center gap-3 px-4 py-2.5 rounded-lg text-slate-500 hover:text-danger hover:bg-danger/10 font-body text-sm transition-all duration-200"
          >
            <span>⟨/⟩</span> Exit System
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
