import { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';

const STAT_INFO = {
  strength: { icon: '⚔️', color: '#ef4444', desc: 'Physical power, workouts, lifting' },
  intelligence: { icon: '🧠', color: '#3b82f6', desc: 'Study, reading, problem solving' },
  agility: { icon: '💨', color: '#22c55e', desc: 'Speed, flexibility, reaction time' },
  endurance: { icon: '🛡️', color: '#f59e0b', desc: 'Stamina, sleep, consistency' },
  charisma: { icon: '✨', color: '#a855f7', desc: 'Social skills, confidence, networking' },
};

export default function StatsPage() {
  const { player, refreshPlayer } = useAuth();
  const [allocating, setAllocating] = useState(null);
  const [pointsToAdd, setPointsToAdd] = useState({});

  if (!player) return null;

  const handleAllocate = async (stat) => {
    const points = pointsToAdd[stat] || 1;
    if (points > player.statPoints) {
      toast.error('Not enough stat points!');
      return;
    }
    setAllocating(stat);
    try {
      await axios.post('/api/player/stats/allocate', { stat, points });
      toast.success(`+${points} ${stat}!`);
      setPointsToAdd(prev => ({ ...prev, [stat]: 1 }));
      refreshPlayer();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to allocate');
    } finally { setAllocating(null); }
  };

  const totalStats = Object.values(player.stats).reduce((a, b) => a + b, 0);

  return (
    <div className="p-8 min-h-full">
      <div className="mb-8">
        <p className="font-mono text-mana/50 text-xs tracking-widest uppercase mb-1">Ability Window</p>
        <h1 className="font-display text-3xl font-black text-white tracking-wide">Hunter Stats</h1>
      </div>

      {/* Available points banner */}
      {player.statPoints > 0 && (
        <div className="glass-panel p-4 mb-6 border-gold/30 flex items-center gap-4">
          <span className="text-2xl">✨</span>
          <div>
            <p className="font-display font-bold text-gold tracking-wide">
              {player.statPoints} Stat Points Available!
            </p>
            <p className="font-body text-sm text-slate-400">Allocate your points to grow stronger</p>
          </div>
        </div>
      )}

      {/* Total stats */}
      <div className="glass-panel-dark p-4 mb-6 flex items-center justify-between">
        <div>
          <p className="font-mono text-xs text-slate-500 tracking-widest">TOTAL POWER</p>
          <p className="font-display text-3xl font-bold text-mana-light">{totalStats}</p>
        </div>
        <div className="text-right">
          <p className="font-mono text-xs text-slate-500 tracking-widest">FREE POINTS</p>
          <p className="font-display text-3xl font-bold text-gold">{player.statPoints}</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {Object.entries(player.stats).map(([stat, value]) => {
          const info = STAT_INFO[stat];
          const pct = Math.min((value / 200) * 100, 100);
          const pts = pointsToAdd[stat] || 1;

          return (
            <div key={stat} className="glass-panel p-6 hover:border-mana/30 transition-all">
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                    style={{ background: `${info.color}15`, border: `1px solid ${info.color}30` }}
                  >
                    {info.icon}
                  </div>
                  <div>
                    <h3 className="font-body font-bold text-white capitalize tracking-wide">{stat}</h3>
                    <p className="font-mono text-xs text-slate-500">{info.desc}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-display text-3xl font-bold" style={{ color: info.color }}>{value}</p>
                  <p className="font-mono text-xs text-slate-600">/ 200</p>
                </div>
              </div>

              {/* Progress bar */}
              <div className="stat-bar-bg mb-4">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${pct}%`,
                    background: `linear-gradient(90deg, ${info.color}66, ${info.color})`,
                    boxShadow: `0 0 12px ${info.color}40`,
                  }}
                />
              </div>

              {/* Allocate */}
              {player.statPoints > 0 && (
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    max={player.statPoints}
                    value={pts}
                    onChange={e => setPointsToAdd(prev => ({
                      ...prev,
                      [stat]: Math.min(parseInt(e.target.value) || 1, player.statPoints)
                    }))}
                    className="w-16 bg-void/80 border border-mana/20 rounded-lg px-2 py-1.5 text-white font-mono text-sm text-center focus:outline-none"
                  />
                  <button
                    onClick={() => handleAllocate(stat)}
                    disabled={!!allocating}
                    className="flex-1 py-1.5 rounded-lg font-body font-semibold text-sm transition-all hover:opacity-90 active:scale-95 disabled:opacity-50"
                    style={{
                      background: `${info.color}20`,
                      border: `1px solid ${info.color}40`,
                      color: info.color,
                    }}
                  >
                    {allocating === stat ? 'Adding...' : `+ Add Points`}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
