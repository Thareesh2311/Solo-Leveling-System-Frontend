import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function AchievementsPage() {
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await axios.get('/api/achievements');
        setAchievements(data);
      } catch { toast.error('Failed to load achievements'); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  const unlocked = achievements.filter(a => a.unlocked);
  const locked = achievements.filter(a => !a.unlocked);

  return (
    <div className="p-8 min-h-full">
      <div className="mb-8">
        <p className="font-mono text-mana/50 text-xs tracking-widest uppercase mb-1">Record</p>
        <h1 className="font-display text-3xl font-black text-white tracking-wide">Achievements</h1>
        <p className="font-body text-slate-500 mt-1">
          <span className="text-gold font-semibold">{unlocked.length}</span> / {achievements.length} unlocked
        </p>
      </div>

      {loading ? (
        <div className="text-center font-mono text-mana/50 py-20">Loading records...</div>
      ) : (
        <>
          {/* Progress bar */}
          <div className="glass-panel-dark p-4 mb-8">
            <div className="flex justify-between font-mono text-xs text-slate-500 mb-2">
              <span>Completion</span>
              <span>{Math.floor((unlocked.length / achievements.length) * 100)}%</span>
            </div>
            <div className="stat-bar-bg">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                  width: `${(unlocked.length / achievements.length) * 100}%`,
                  background: 'linear-gradient(90deg, #f59e0b, #fcd34d)',
                  boxShadow: '0 0 12px rgba(245,158,11,0.4)',
                }}
              />
            </div>
          </div>

          {/* Unlocked */}
          {unlocked.length > 0 && (
            <div className="mb-8">
              <h2 className="font-display text-lg font-bold text-gold tracking-wide mb-4">
                ★ Unlocked
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {unlocked.map(ach => (
                  <AchievementCard key={ach._id} achievement={ach} unlocked={true} />
                ))}
              </div>
            </div>
          )}

          {/* Locked */}
          {locked.length > 0 && (
            <div>
              <h2 className="font-display text-lg font-bold text-slate-600 tracking-wide mb-4">
                ◇ Locked
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {locked.map(ach => (
                  <AchievementCard key={ach._id} achievement={ach} unlocked={false} />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function AchievementCard({ achievement, unlocked }) {
  return (
    <div className={`glass-panel p-5 transition-all duration-300 ${
      unlocked
        ? 'border-gold/30 hover:border-gold/50'
        : 'opacity-40 grayscale'
    }`}>
      <div className="flex items-start gap-4">
        <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 ${
          unlocked ? 'bg-gold/10 border border-gold/30' : 'bg-slate-800 border border-slate-700'
        }`}>
          {unlocked ? achievement.icon : '?'}
        </div>
        <div>
          <h3 className={`font-display font-bold tracking-wide ${unlocked ? 'text-gold' : 'text-slate-600'}`}>
            {achievement.title}
          </h3>
          <p className="font-body text-sm text-slate-400 mt-0.5">{achievement.description}</p>
          {achievement.xpBonus > 0 && (
            <p className="font-mono text-xs text-mana/60 mt-2">+{achievement.xpBonus} XP</p>
          )}
        </div>
      </div>
    </div>
  );
}
