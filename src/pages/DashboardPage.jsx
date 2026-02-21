import { useAuth } from '../context/AuthContext.jsx';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer } from 'recharts';

const RANK_COLORS = {
  E: '#94a3b8', D: '#22c55e', C: '#3b82f6',
  B: '#a855f7', A: '#f59e0b', S: '#ef4444'
};

const RANK_TITLES = {
  E: 'Weak Hunter', D: 'Novice Hunter', C: 'Capable Hunter',
  B: 'Skilled Hunter', A: 'Elite Hunter', S: 'Shadow Monarch'
};

const STAT_ICONS = {
  strength: '⚔️', intelligence: '🧠', agility: '💨',
  endurance: '🛡️', charisma: '✨'
};

export default function DashboardPage() {
  const { player } = useAuth();
  if (!player) return null;

  const xpPercent = Math.floor((player.currentXP / player.xpToNextLevel) * 100);

  const radarData = Object.entries(player.stats).map(([key, val]) => ({
    stat: key.charAt(0).toUpperCase() + key.slice(1),
    value: val,
    fullMark: 150,
  }));

  const rankColor = RANK_COLORS[player.rank];

  return (
    <div className="p-8 min-h-full">
      {/* Header */}
      <div className="mb-8">
        <p className="font-mono text-mana/50 text-xs tracking-widest uppercase mb-1">Status Window</p>
        <h1 className="font-display text-3xl font-black text-white tracking-wide">Hunter Profile</h1>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left: Player card */}
        <div className="xl:col-span-1 space-y-4">
          {/* Rank card */}
          <div className="glass-panel p-6 relative overflow-hidden">
            <div
              className="absolute inset-0 opacity-5"
              style={{ background: `radial-gradient(circle at top right, ${rankColor}, transparent 70%)` }}
            />
            <div className="relative">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="font-mono text-xs tracking-widest uppercase mb-1" style={{ color: rankColor }}>
                    Rank
                  </p>
                  <div
                    className="font-display text-7xl font-black"
                    style={{ color: rankColor, textShadow: `0 0 30px ${rankColor}` }}
                  >
                    {player.rank}
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-mono text-xs text-mana/40 tracking-wider">LEVEL</p>
                  <p className="font-display text-4xl font-bold text-white">{player.level}</p>
                </div>
              </div>

              <p className="font-body text-lg font-semibold text-white mb-1">{player.username}</p>
              <p className="font-mono text-sm tracking-wider mb-4" style={{ color: rankColor }}>
                {RANK_TITLES[player.rank]}
              </p>

              {/* XP Bar */}
              <div className="mb-2">
                <div className="flex justify-between font-mono text-xs text-mana/50 mb-1">
                  <span>EXP</span>
                  <span>{player.currentXP} / {player.xpToNextLevel}</span>
                </div>
                <div className="stat-bar-bg">
                  <div className="xp-bar" style={{ width: `${xpPercent}%` }} />
                </div>
                <p className="text-right font-mono text-xs text-mana/30 mt-1">{xpPercent}%</p>
              </div>

              <p className="font-mono text-xs text-slate-500 mt-2">
                Total XP: <span className="text-mana-light">{player.totalXP.toLocaleString()}</span>
              </p>
            </div>
          </div>

          {/* Streak & Stats summary */}
          <div className="grid grid-cols-2 gap-3">
            <div className="glass-panel-dark p-4 text-center">
              <p className="text-2xl mb-1">🔥</p>
              <p className="font-display text-2xl font-bold text-orange-400">{player.streak}</p>
              <p className="font-mono text-xs text-slate-500 tracking-wider">Day Streak</p>
            </div>
            <div className="glass-panel-dark p-4 text-center">
              <p className="text-2xl mb-1">⚡</p>
              <p className="font-display text-2xl font-bold text-mana-light">{player.longestStreak || 0}</p>
              <p className="font-mono text-xs text-slate-500 tracking-wider">Best Streak</p>
            </div>
            <div className="glass-panel-dark p-4 text-center">
              <p className="text-2xl mb-1">🎯</p>
              <p className="font-display text-2xl font-bold text-gold">{player.statPoints}</p>
              <p className="font-mono text-xs text-slate-500 tracking-wider">Stat Points</p>
            </div>
            <div className="glass-panel-dark p-4 text-center">
              <p className="text-2xl mb-1">🏆</p>
              <p className="font-display text-2xl font-bold text-soul-light">{player.achievements?.length || 0}</p>
              <p className="font-mono text-xs text-slate-500 tracking-wider">Achievements</p>
            </div>
          </div>
        </div>

        {/* Right: Stats + Radar */}
        <div className="xl:col-span-2 space-y-6">
          {/* Radar Chart */}
          <div className="glass-panel p-6">
            <h2 className="font-display text-lg font-bold text-white tracking-wide mb-4">Stat Radar</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(99,102,241,0.15)" />
                  <PolarAngleAxis
                    dataKey="stat"
                    tick={{ fill: '#818cf8', fontSize: 12, fontFamily: 'Rajdhani' }}
                  />
                  <Radar
                    name="Stats"
                    dataKey="value"
                    stroke="#6366f1"
                    fill="#6366f1"
                    fillOpacity={0.3}
                    strokeWidth={2}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Individual Stats */}
          <div className="glass-panel p-6">
            <h2 className="font-display text-lg font-bold text-white tracking-wide mb-5">Hunter Stats</h2>
            <div className="space-y-4">
              {Object.entries(player.stats).map(([stat, value]) => {
                const pct = Math.min((value / 200) * 100, 100);
                const colors = {
                  strength: '#ef4444', intelligence: '#3b82f6', agility: '#22c55e',
                  endurance: '#f59e0b', charisma: '#a855f7'
                };
                return (
                  <div key={stat}>
                    <div className="flex justify-between items-center mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm">{STAT_ICONS[stat]}</span>
                        <span className="font-body font-semibold text-sm capitalize text-slate-300">
                          {stat}
                        </span>
                      </div>
                      <span className="font-mono text-sm font-bold" style={{ color: colors[stat] }}>
                        {value}
                      </span>
                    </div>
                    <div className="stat-bar-bg">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${pct}%`,
                          background: `linear-gradient(90deg, ${colors[stat]}88, ${colors[stat]})`,
                          boxShadow: `0 0 10px ${colors[stat]}50`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
