import { useState, useEffect, useRef, useCallback } from "react";

// ─── INITIAL DATA ──────────────────────────────────────────────────────────
// ─── INITIAL DATA ──────────────────────────────────────────────────────────
const INITIAL_STATS = {
  Strength:     { value: 0, color: "#ff4d4d", icon: "⚔" },
  Agility:      { value: 0, color: "#00e5ff", icon: "⚡" },
  Intelligence: { value: 0, color: "#b388ff", icon: "◈" },
  Endurance:    { value: 0, color: "#ff9100", icon: "♦" },
  Focus:        { value: 0, color: "#69ff47", icon: "◎" },
  Discipline:   { value: 0, color: "#ff4081", icon: "▲" },
  Creativity:   { value: 0, color: "#ffea00", icon: "✦" },
  Health:       { value: 0, color: "#00e676", icon: "♥" },
};

const INITIAL_HABITS = [
  { id: 1, name: "Morning Workout", icon: "🏋", stats: ["Strength", "Endurance"], xp: 120, streak: 0, completedToday: false, color: "#ff4d4d", category: "fitness" },
  { id: 2, name: "Read 30 min",     icon: "📖", stats: ["Intelligence", "Focus"],  xp: 80,  streak: 0,  completedToday: false, color: "#b388ff", category: "mind" },
  { id: 3, name: "Meditate",        icon: "🧘", stats: ["Focus", "Health"],        xp: 90,  streak: 0, completedToday: false,  color: "#69ff47", category: "mind" },
  { id: 4, name: "Code 1 hour",     icon: "💻", stats: ["Intelligence", "Discipline"], xp: 150, streak: 0, completedToday: false, color: "#00e5ff", category: "mind" },
  { id: 5, name: "Drink 3L Water",  icon: "💧", stats: ["Health", "Endurance"],    xp: 60,  streak: 0, completedToday: false,  color: "#00e676", category: "health" },
];


const RANKS = [
  { name: "Initiate",    minXP: 0,    color: "#888" },
  { name: "Awakened",   minXP: 500,  color: "#69ff47" },
  { name: "Ascendant",  minXP: 1200, color: "#00e5ff" },
  { name: "Sovereign",  minXP: 2500, color: "#b388ff" },
  { name: "Transcendent", minXP: 5000, color: "#ffea00" },
];

const AI_INSIGHTS = [
  "Focus stat is critical. Maintain your meditation streak.",
  "Strength is trending up. System efficiency increasing.",
  "Discipline is the bridge between goals and accomplishment.",
];

// ─── COMPONENTS (XPBAR, DIAMONDCHART, ETC.) ──────────────────────────────────
// Note: Keeping logic concise for mobile performance
const statKeys = Object.keys(INITIAL_STATS);
const toRad = (deg) => (deg * Math.PI) / 180;

function getPolygonPoints(stats, cx, cy, maxR) {
  const n = statKeys.length;
  return statKeys.map((key, i) => {
    const angle = toRad((360 / n) * i - 90);
    const r = (stats[key].value / 100) * maxR;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle), key };
  });
}

function DiamondChart({ stats, size = 280, animating }) {
  const cx = size / 2, cy = size / 2, maxR = size * 0.38;
  const pts = getPolygonPoints(stats, cx, cy, maxR);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ overflow: "visible" }}>
      <path d={pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ") + " Z"} fill="rgba(0,229,255,0.1)" stroke="#00e5ff" strokeWidth="2" style={{ transition: "all 0.8s ease" }} />
      {pts.map((pt, i) => (
        <g key={i}><circle cx={pt.x} cy={pt.y} r="3" fill="#fff" /><text x={cx + (maxR + 20) * Math.cos(toRad((360/statKeys.length)*i-90))} y={cy + (maxR + 20) * Math.sin(toRad((360/statKeys.length)*i-90))} fontSize="8" fill="#00e5ff" textAnchor="middle">{statKeys[i].slice(0,3)}</text></g>
      ))}
    </svg>
  );
}

function XPBar({ xp }) {
  const rank = RANKS.slice().reverse().find(r => xp >= r.minXP) || RANKS[0];
  return (
    <div style={{ marginTop: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: rank.color, marginBottom: 4 }}>
        <span>{rank.name.toUpperCase()}</span><span>{xp} XP</span>
      </div>
      <div style={{ height: 4, background: "#222", borderRadius: 2 }}><div style={{ height: "100%", width: `${(xp % 500) / 5}%`, background: rank.color, transition: "width 0.5s" }} /></div>
    </div>
  );
}

function HabitCard({ habit, onComplete }) {
  return (
    <div onClick={() => !habit.completedToday && onComplete(habit.id)} style={{ background: habit.completedToday ? "rgba(105,255,71,0.1)" : "#111", border: `1px solid ${habit.completedToday ? "#69ff47" : "#333"}`, borderRadius: 12, padding: 15, marginBottom: 10, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div>
        <div style={{ fontSize: 14, fontWeight: "bold", color: habit.completedToday ? "#69ff47" : "#fff" }}>{habit.icon} {habit.name}</div>
        <div style={{ fontSize: 9, color: "#666" }}>+{habit.xp} XP | {habit.stats.join(", ")}</div>
      </div>
      <div style={{ textAlign: "right" }}>
        <div style={{ color: "#ff9100", fontSize: 12 }}>🔥 {habit.streak}</div>
        <div style={{ fontSize: 8, color: "#444" }}>STREAK</div>
      </div>
    </div>
  );
}

// ─── MAIN APP ───────────────────────────────────────────────────────────────
export default function App() {
  // 1. SMART LOADING FROM LOCALSTORAGE
  const [stats, setStats] = useState(() => {
    const saved = localStorage.getItem("levelUp_stats");
    return saved ? JSON.parse(saved) : JSON.parse(JSON.stringify(INITIAL_STATS));
  });

  const [habits, setHabits] = useState(() => {
    const saved = localStorage.getItem("levelUp_habits");
    return saved ? JSON.parse(saved) : INITIAL_HABITS;
  });

  const [totalXP, setTotalXP] = useState(() => {
    const saved = localStorage.getItem("levelUp_xp");
    return saved ? parseInt(saved) : 0;
  });

  const [tab, setTab] = useState("dashboard");
  const [animating, setAnimating] = useState(false);

  // 2. AUTO-SAVE EFFECT
  useEffect(() => {
    localStorage.setItem("levelUp_stats", JSON.stringify(stats));
    localStorage.setItem("levelUp_habits", JSON.stringify(habits));
    localStorage.setItem("levelUp_xp", totalXP.toString());
  }, [stats, habits, totalXP]);

  const handleComplete = (id) => {
    setAnimating(true);
    const habit = habits.find(h => h.id === id);
    
    setHabits(prev => prev.map(h => h.id === id ? { ...h, completedToday: true, streak: h.streak + 1 } : h));
    setTotalXP(prev => prev + habit.xp);
    
    setStats(prev => {
      const newStats = { ...prev };
      habit.stats.forEach(s => { newStats[s].value = Math.min(100, newStats[s].value + 3); });
      return newStats;
    });

    setTimeout(() => setAnimating(false), 800);
  };

  const handleReset = () => {
    if(window.confirm("PROTOCOL RESET: This will wipe all progress. Confirm?")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#050505", color: "#fff", fontFamily: "monospace", padding: 20 }}>
      <header style={{ borderBottom: "1px solid #222", paddingBottom: 15, marginBottom: 20 }}>
        <h1 style={{ color: "#00e5ff", fontSize: 18, letterSpacing: 2 }}>LEVEL_UP_OS v1.0</h1>
        <XPBar xp={totalXP} />
      </header>

      <nav style={{ display: "flex", gap: 10, marginBottom: 20 }}>
        <button onClick={() => setTab("dashboard")} style={{ flex: 1, background: tab === "dashboard" ? "#00e5ff" : "#111", color: tab === "dashboard" ? "#000" : "#00e5ff", border: "1px solid #00e5ff", padding: 8, fontSize: 10 }}>STATS</button>
        <button onClick={() => setTab("habits")} style={{ flex: 1, background: tab === "habits" ? "#00e5ff" : "#111", color: tab === "habits" ? "#000" : "#00e5ff", border: "1px solid #00e5ff", padding: 8, fontSize: 10 }}>HABITS</button>
      </nav>

      {tab === "dashboard" ? (
        <div style={{ textAlign: "center" }}>
          <DiamondChart stats={stats} animating={animating} />
          <div style={{ marginTop: 20, textAlign: "left", background: "#111", padding: 15, borderRadius: 10 }}>
            <div style={{ fontSize: 10, color: "#444", marginBottom: 10 }}>SYSTEM_LOGS //</div>
            {statKeys.map(k => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 5 }}>
                <span style={{ color: INITIAL_STATS[k].color }}>{k.toUpperCase()}</span>
                <span>{stats[k].value}%</span>
              </div>
            ))}
            <button onClick={handleReset} style={{ marginTop: 20, width: "100%", background: "transparent", border: "1px solid #ff4d4d", color: "#ff4d4d", padding: 5, fontSize: 9 }}>WIPE ALL DATA</button>
          </div>
        </div>
      ) : (
        <div>
          {habits.map(h => <HabitCard key={h.id} habit={h} onComplete={handleComplete} />)}
        </div>
      )}
    </div>
  );
}
