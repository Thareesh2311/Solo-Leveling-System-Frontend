import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';

const DIFFICULTIES = ['E', 'D', 'C', 'B', 'A', 'S'];
const STATS = ['strength', 'intelligence', 'agility', 'endurance', 'charisma'];
const TYPES = ['daily', 'weekly', 'main', 'side'];
const XP_MAP = { E: 50, D: 100, C: 200, B: 400, A: 800, S: 1600 };

const STAT_ICONS = {
  strength: '⚔️', intelligence: '🧠', agility: '💨',
  endurance: '🛡️', charisma: '✨',
};

const DIFF_COLORS = {
  E: 'text-slate-400 border-slate-400/30', D: 'text-green-400 border-green-400/30',
  C: 'text-blue-400 border-blue-400/30',   B: 'text-purple-400 border-purple-400/30',
  A: 'text-amber-400 border-amber-400/30', S: 'text-red-400 border-red-400/30',
};

const SUGGESTED_GOALS = [
  'Build muscle', 'Lose weight', 'Study coding', 'Read more books',
  'Run daily', 'Improve focus', 'Learn a language', 'Sleep better',
  'Be more social', 'Meditate daily', 'Eat healthier', 'Stretch daily',
];

export default function QuestsPage() {
  const { player, refreshPlayer } = useAuth();
  const [quests, setQuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showManualForm, setShowManualForm] = useState(false);
  const [showGoalsModal, setShowGoalsModal] = useState(false);
  const [filter, setFilter] = useState('all');
  const [completing, setCompleting] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [goals, setGoals] = useState(player?.goals || []);
  const [goalInput, setGoalInput] = useState('');
  const [questCount, setQuestCount] = useState(3);
  const autoGenAttempted = useRef(false);

  const [form, setForm] = useState({
    title: '', description: '', type: 'daily',
    difficulty: 'E', statReward: 'strength',
  });

  useEffect(() => {
    fetchQuests();
  }, []);

  // Auto-generate on mount if quests list is empty and hasn't been tried yet
  useEffect(() => {
    if (!loading && quests.length === 0 && !autoGenAttempted.current) {
      autoGenAttempted.current = true;
      handleAutoGenerate();
    }
  }, [loading]);

  useEffect(() => {
    if (player?.goals) setGoals(player.goals);
  }, [player]);

  const fetchQuests = async () => {
    try {
      const { data } = await axios.get('/api/quests');
      setQuests(data);
    } catch {
      toast.error('Failed to load quests');
    } finally {
      setLoading(false);
    }
  };

  // Silent auto-gen on page load (no error toasts, just tries)
  const handleAutoGenerate = async () => {
    setAiLoading(true);
    try {
      const { data } = await axios.post('/api/quests/ai-generate', {
        count: 3,
        forceRegenerate: false,
      });
      toast.success(`⚡ The System has issued ${data.quests.length} new quests!`, { duration: 4000 });
      await fetchQuests();
    } catch (err) {
      // 400 = already generated today, silently ignore
      if (err.response?.status !== 400) {
        console.warn('Auto-gen failed:', err.response?.data?.message);
      }
    } finally {
      setAiLoading(false);
    }
  };

  const generateAIQuests = async (force = false) => {
    setAiLoading(true);
    try {
      const { data } = await axios.post('/api/quests/ai-generate', {
        count: questCount,
        forceRegenerate: force,
      });
      toast.success(`🤖 ${data.message}`, { duration: 4000 });
      await fetchQuests();
    } catch (err) {
      const alreadyDone = err.response?.data?.alreadyGenerated;
      if (alreadyDone) {
        toast(
          (t) => (
            <div>
              <p className="font-semibold mb-2">Quests already generated today!</p>
              <button
                onClick={() => { toast.dismiss(t.id); generateAIQuests(true); }}
                className="bg-mana text-white px-3 py-1 rounded text-sm"
              >
                Regenerate anyway
              </button>
            </div>
          ),
          { duration: 6000 }
        );
      } else {
        toast.error(err.response?.data?.message || 'AI generation failed');
      }
    } finally {
      setAiLoading(false);
    }
  };

  const saveGoals = async () => {
    try {
      await axios.post('/api/quests/goals', { goals });
      toast.success('Goals saved! AI will use these next time.');
      setShowGoalsModal(false);
    } catch {
      toast.error('Failed to save goals');
    }
  };

  const createQuest = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post('/api/quests', form);
      setQuests((prev) => [data, ...prev]);
      setShowManualForm(false);
      setForm({ title: '', description: '', type: 'daily', difficulty: 'E', statReward: 'strength' });
      toast.success('Quest created!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const completeQuest = async (quest) => {
    setCompleting(quest._id);
    try {
      const { data } = await axios.post(`/api/quests/${quest._id}/complete`);
      toast.success(
        `+${data.xpGained} XP${data.levelUps.length ? ` 🎉 LEVEL UP → ${data.player.level}!` : ''}`,
        { duration: 4000 }
      );
      if (data.newAchievements?.length) {
        data.newAchievements.forEach((a) =>
          toast.success(`${a.icon} Achievement: ${a.title}!`, { duration: 5000 })
        );
      }
      setQuests((prev) =>
        prev.map((q) => (q._id === quest._id ? { ...q, completed: true } : q))
      );
      refreshPlayer();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setCompleting(null);
    }
  };

  const deleteQuest = async (id) => {
    try {
      await axios.delete(`/api/quests/${id}`);
      setQuests((prev) => prev.filter((q) => q._id !== id));
    } catch {
      toast.error('Failed to delete');
    }
  };

  const filtered = quests.filter((q) => {
    if (filter === 'all') return true;
    if (filter === 'active') return !q.completed;
    if (filter === 'completed') return q.completed;
    if (filter === 'ai') return q.aiGenerated;
    return q.type === filter;
  });

  const activeCount = quests.filter((q) => !q.completed).length;
  const aiCount = quests.filter((q) => q.aiGenerated && !q.completed).length;
  const completedToday = quests.filter((q) => q.completed).length;

  return (
    <div className="p-8 min-h-full">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <p className="font-mono text-mana/50 text-xs tracking-widest uppercase mb-1">Quest Board</p>
          <h1 className="font-display text-3xl font-black text-white tracking-wide">Daily Quests</h1>
          <p className="font-body text-slate-500 mt-1">
            <span className="text-mana-light font-semibold">{activeCount}</span> active ·{' '}
            <span className="text-soul font-semibold">{aiCount}</span> AI-assigned ·{' '}
            <span className="text-success font-semibold">{completedToday}</span> completed
          </p>
        </div>
        <button
          onClick={() => setShowManualForm(!showManualForm)}
          className="btn-ghost text-sm"
        >
          ＋ Manual Quest
        </button>
      </div>

      {/* AI Quest Generator Card */}
      <div className="glass-panel p-6 mb-6 border-soul/30 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-5 pointer-events-none"
          style={{ background: 'radial-gradient(circle at top right, #a855f7, transparent 60%)' }}
        />
        <div className="relative">
          {/* Title row */}
          <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xl">🤖</span>
                <h2 className="font-display font-bold text-soul-light tracking-wide text-lg">
                  AI Quest Generator
                </h2>
                <span className="font-mono text-xs bg-soul/20 text-soul px-2 py-0.5 rounded border border-soul/30">
                  Arise
                </span>
              </div>
              <p className="font-body text-sm text-slate-400 max-w-xl">
                The System analyzes your <span className="text-red-400">weakest stats</span>,{' '}
                <span className="text-soul-light">personal goals</span>, and adds{' '}
                <span className="text-rune-light">random challenges</span> — 3 quests tailored to you, every day.
              </p>
            </div>
          </div>

          {/* Mode breakdown badges */}
          <div className="flex flex-wrap gap-2 mb-5">
            {[
              { label: '40% Weakest Stats', color: 'text-red-400 border-red-400/30 bg-red-400/5', icon: '📉' },
              { label: '35% Your Goals', color: 'text-soul-light border-soul/30 bg-soul/5', icon: '🎯' },
              { label: '25% Wild Card', color: 'text-rune-light border-rune/30 bg-rune/5', icon: '🎲' },
            ].map(({ label, color, icon }) => (
              <span
                key={label}
                className={`font-mono text-xs px-3 py-1 rounded-full border ${color}`}
              >
                {icon} {label}
              </span>
            ))}
            <span className="font-mono text-xs px-3 py-1 rounded-full border text-amber-400 border-amber-400/30 bg-amber-400/5">
              ⚡ Auto-generates on login
            </span>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-slate-500">Quests per day:</span>
              <div className="flex gap-1">
                {[3, 5, 7, 10].map((n) => (
                  <button
                    key={n}
                    onClick={() => setQuestCount(n)}
                    className={`w-8 h-8 rounded-lg font-mono text-sm font-bold transition-all ${
                      questCount === n
                        ? 'bg-soul text-white'
                        : 'border border-mana/20 text-slate-500 hover:border-soul/40 hover:text-soul-light'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setShowGoalsModal(true)}
              className="btn-ghost text-sm py-2"
            >
              🎯 Set Goals {player?.goals?.length ? `(${player.goals.length})` : ''}
            </button>

            <button
              onClick={() => generateAIQuests(false)}
              disabled={aiLoading}
              className="flex items-center gap-2 bg-soul hover:bg-soul-light text-white font-body font-semibold px-5 py-2 rounded-lg transition-all duration-200 hover:shadow-lg hover:shadow-soul/30 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ml-auto"
            >
              {aiLoading ? (
                <>
                  <span className="animate-spin inline-block">⟳</span> Generating...
                </>
              ) : (
                <>⚡ Generate Now</>
              )}
            </button>
          </div>

          {/* Loading animation */}
          {aiLoading && (
            <div className="mt-4 flex items-center gap-3 border-t border-soul/10 pt-4">
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-2 h-2 rounded-full bg-soul animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </div>
              <p className="font-mono text-xs text-soul/60 animate-pulse">
                The System is analyzing hunter data and forging quests...
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Manual Quest Form */}
      {showManualForm && (
        <div className="glass-panel p-6 mb-6 border-mana/30">
          <h2 className="font-display text-lg font-bold text-white mb-5">Register Quest Manually</h2>
          <form onSubmit={createQuest} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="font-mono text-xs text-mana/60 tracking-widest uppercase block mb-2">
                  Quest Title
                </label>
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full bg-void/80 border border-mana/20 rounded-lg px-4 py-2.5 text-white font-body focus:outline-none focus:border-mana/60 transition-all"
                  placeholder="Push-ups × 50"
                  required
                />
              </div>
              <div>
                <label className="font-mono text-xs text-mana/60 tracking-widest uppercase block mb-2">
                  Description
                </label>
                <input
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full bg-void/80 border border-mana/20 rounded-lg px-4 py-2.5 text-white font-body focus:outline-none focus:border-mana/60 transition-all"
                  placeholder="Optional"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="font-mono text-xs text-mana/60 tracking-widest uppercase block mb-2">Type</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="w-full bg-void/80 border border-mana/20 rounded-lg px-4 py-2.5 text-white font-body focus:outline-none"
                >
                  {TYPES.map((t) => (
                    <option key={t} value={t} className="capitalize">
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-mono text-xs text-mana/60 tracking-widest uppercase block mb-2">
                  Difficulty
                </label>
                <select
                  value={form.difficulty}
                  onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                  className="w-full bg-void/80 border border-mana/20 rounded-lg px-4 py-2.5 text-white font-body focus:outline-none"
                >
                  {DIFFICULTIES.map((d) => (
                    <option key={d} value={d}>
                      {d} — {XP_MAP[d]} XP
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-mono text-xs text-mana/60 tracking-widest uppercase block mb-2">Stat</label>
                <select
                  value={form.statReward}
                  onChange={(e) => setForm({ ...form, statReward: e.target.value })}
                  className="w-full bg-void/80 border border-mana/20 rounded-lg px-4 py-2.5 text-white font-body focus:outline-none capitalize"
                >
                  {STATS.map((s) => (
                    <option key={s} value={s} className="capitalize">
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex gap-3 pt-1">
              <button type="submit" className="btn-primary">
                Register Quest
              </button>
              <button type="button" onClick={() => setShowManualForm(false)} className="btn-ghost">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {['all', 'active', 'ai', 'completed', 'daily', 'weekly', 'main', 'side'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-lg font-mono text-xs tracking-wider uppercase transition-all ${
              filter === f
                ? 'bg-mana text-white'
                : 'border border-mana/20 text-slate-500 hover:text-slate-300 hover:border-mana/40'
            }`}
          >
            {f === 'ai' ? '🤖 AI' : f}
          </button>
        ))}
      </div>

      {/* Quest List */}
      {loading ? (
        <div className="text-center font-mono text-mana/50 py-20 animate-pulse">
          Loading quests...
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-5xl mb-4">⚔️</p>
          <p className="font-display text-xl text-slate-600 mb-2">No quests found</p>
          <p className="font-body text-slate-700">
            {filter === 'all' || filter === 'active'
              ? 'Click "Generate Now" — the System will forge your quests!'
              : 'Try a different filter or generate new quests.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {filtered.map((quest) => (
            <QuestCard
              key={quest._id}
              quest={quest}
              onComplete={() => completeQuest(quest)}
              onDelete={() => deleteQuest(quest._id)}
              completing={completing === quest._id}
            />
          ))}
        </div>
      )}

      {/* Goals Modal */}
      {showGoalsModal && (
        <div className="fixed inset-0 bg-void/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass-panel p-7 w-full max-w-lg border-soul/30">
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-display text-xl font-bold text-soul-light tracking-wide">
                🎯 Set Your Goals
              </h2>
              <button
                onClick={() => setShowGoalsModal(false)}
                className="text-slate-500 hover:text-white text-xl"
              >
                ✕
              </button>
            </div>
            <p className="font-body text-sm text-slate-400 mb-5">
              The AI uses your goals to craft quests that match your real ambitions. Up to 8 goals.
            </p>

            {/* Active goals */}
            <div className="mb-5">
              <p className="font-mono text-xs text-mana/60 tracking-widest uppercase mb-3">
                Active Goals ({goals.length}/8)
              </p>
              <div className="flex flex-wrap gap-2 min-h-10">
                {goals.length === 0 && (
                  <p className="text-slate-600 font-body text-sm italic">Pick goals below to get started!</p>
                )}
                {goals.map((g) => (
                  <span
                    key={g}
                    onClick={() => setGoals(goals.filter((x) => x !== g))}
                    className="flex items-center gap-1.5 bg-soul/20 border border-soul/40 text-soul-light px-3 py-1 rounded-full font-body text-sm cursor-pointer hover:bg-red-500/20 hover:border-red-500/40 hover:text-red-400 transition-all"
                  >
                    {g} <span className="text-xs opacity-60">✕</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Suggestions */}
            <div className="mb-5">
              <p className="font-mono text-xs text-mana/60 tracking-widest uppercase mb-3">Quick Add</p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_GOALS.filter((g) => !goals.includes(g)).map((g) => (
                  <button
                    key={g}
                    onClick={() => goals.length < 8 && setGoals([...goals, g])}
                    className="border border-mana/20 text-slate-400 hover:text-soul-light hover:border-soul/40 px-3 py-1 rounded-full font-body text-sm transition-all"
                  >
                    + {g}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom input */}
            <div className="flex gap-2 mb-6">
              <input
                value={goalInput}
                onChange={(e) => setGoalInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && goalInput.trim() && goals.length < 8) {
                    setGoals([...goals, goalInput.trim()]);
                    setGoalInput('');
                  }
                }}
                className="flex-1 bg-void/80 border border-mana/20 rounded-lg px-4 py-2.5 text-white font-body focus:outline-none focus:border-mana/60 transition-all text-sm"
                placeholder="Type a custom goal and press Enter..."
              />
              <button
                onClick={() => {
                  if (goalInput.trim() && goals.length < 8) {
                    setGoals([...goals, goalInput.trim()]);
                    setGoalInput('');
                  }
                }}
                className="btn-ghost py-2 px-4 text-sm"
              >
                Add
              </button>
            </div>

            <div className="flex gap-3">
              <button onClick={saveGoals} className="btn-primary flex-1">
                💾 Save Goals
              </button>
              <button onClick={() => setShowGoalsModal(false)} className="btn-ghost">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function QuestCard({ quest, onComplete, onDelete, completing }) {
  return (
    <div
      className={`glass-panel-dark p-5 flex items-center gap-4 transition-all duration-300 hover:border-mana/30 ${
        quest.completed ? 'opacity-40' : ''
      }`}
    >
      {/* Complete button */}
      <button
        onClick={onComplete}
        disabled={quest.completed || completing}
        className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center transition-all flex-shrink-0 ${
          quest.completed
            ? 'bg-success/20 border-success/50 text-success cursor-default'
            : 'border-mana/30 hover:border-mana hover:bg-mana/10 text-transparent hover:text-mana cursor-pointer'
        } ${completing ? 'animate-pulse' : ''}`}
      >
        {quest.completed ? '✓' : '○'}
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h3
            className={`font-body font-semibold text-white ${
              quest.completed ? 'line-through text-slate-500' : ''
            }`}
          >
            {quest.title}
          </h3>
          <span className={`rank-badge ${DIFF_COLORS[quest.difficulty]} text-xs`}>
            {quest.difficulty}
          </span>
          <span className="font-mono text-xs text-slate-600 capitalize">{quest.type}</span>
          {quest.aiGenerated && (
            <span className="font-mono text-xs bg-soul/10 text-soul/70 border border-soul/20 px-1.5 py-0.5 rounded">
              🤖 AI
            </span>
          )}
        </div>
        {quest.description && (
          <p className="font-body text-sm text-slate-500 mt-0.5 italic">"{quest.description}"</p>
        )}
        <div className="flex items-center gap-3 mt-1">
          <span className="font-mono text-xs text-mana/60">+{quest.xpReward} XP</span>
          <span className="font-mono text-xs text-slate-600">
            {STAT_ICONS[quest.statReward]} +{quest.statPoints} {quest.statReward}
          </span>
        </div>
      </div>

      {/* Delete */}
      <button
        onClick={onDelete}
        className="text-slate-700 hover:text-danger transition-colors p-1 flex-shrink-0"
      >
        ✕
      </button>
    </div>
  );
}
