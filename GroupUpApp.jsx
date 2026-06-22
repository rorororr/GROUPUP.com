import { useState, useEffect, useRef } from "react";

const PROJECTS = [
  { id: 1, name: "Integrated Design Project", code: "IDP", emoji: "⚙️" },
  { id: 2, name: "Thermodynamics Lab", code: "THERMO", emoji: "🔬" },
  { id: 3, name: "Software Engineering Capstone", code: "SEC", emoji: "💻" },
];

const MEMBERS = [
  { id: 1, name: "Alex Chen", avatar: "AC", score: 98, tasksCompleted: 12, tasksMissed: 0,
    from: "#6366f1", to: "#3b82f6",
    fingerprint: { taskVolume: 95, onTimeRate: 100, complexityScore: 92, collaborationScore: 88, initiativeScore: 97 },
    riskLevel: "low", riskScore: 4, riskFactors: [] },
  { id: 2, name: "Priya Sharma", avatar: "PS", score: 91, tasksCompleted: 10, tasksMissed: 1,
    from: "#8b5cf6", to: "#a855f7",
    fingerprint: { taskVolume: 88, onTimeRate: 91, complexityScore: 85, collaborationScore: 94, initiativeScore: 80 },
    riskLevel: "low", riskScore: 12, riskFactors: ["1 late submission"] },
  { id: 3, name: "Jordan Lee", avatar: "JL", score: 45, tasksCompleted: 5, tasksMissed: 6,
    from: "#f43f5e", to: "#ef4444",
    fingerprint: { taskVolume: 35, onTimeRate: 33, complexityScore: 28, collaborationScore: 40, initiativeScore: 20 },
    riskLevel: "high", riskScore: 89, riskFactors: ["6 missed deadlines", "2 overdue tasks", "Low task complexity", "No initiative tasks"] },
  { id: 4, name: "Mei Tanaka", avatar: "MT", score: 78, tasksCompleted: 8, tasksMissed: 2,
    from: "#10b981", to: "#14b8a6",
    fingerprint: { taskVolume: 72, onTimeRate: 78, complexityScore: 80, collaborationScore: 75, initiativeScore: 70 },
    riskLevel: "medium", riskScore: 38, riskFactors: ["2 missed deadlines", "Slight drop in velocity"] },
];

const INITIAL_TASKS = [
  { id: 1, title: "Literature Review", assignee: "Alex Chen", deadline: "2026-06-18", status: "Completed", priority: "High" },
  { id: 2, title: "Circuit Schematic Design", assignee: "Priya Sharma", deadline: "2026-06-20", status: "Completed", priority: "High" },
  { id: 3, title: "Prototype Assembly", assignee: "Jordan Lee", deadline: "2026-06-19", status: "To Do", priority: "Critical" },
  { id: 4, title: "Data Analysis Script", assignee: "Mei Tanaka", deadline: "2026-06-24", status: "In Progress", priority: "Medium" },
  { id: 5, title: "User Testing Report", assignee: "Alex Chen", deadline: "2026-06-26", status: "In Progress", priority: "Medium" },
  { id: 6, title: "Final Presentation Slides", assignee: "Jordan Lee", deadline: "2026-06-22", status: "To Do", priority: "Critical" },
  { id: 7, title: "Budget Justification Doc", assignee: "Priya Sharma", deadline: "2026-06-28", status: "To Do", priority: "Low" },
  { id: 8, title: "System Architecture Diagram", assignee: "Mei Tanaka", deadline: "2026-06-15", status: "Completed", priority: "High" },
];

const MILESTONE_DATA = [
  { member: "Alex Chen", onTime: 12, late: 0, missed: 0, avatar: "AC", from: "#6366f1", to: "#3b82f6" },
  { member: "Priya Sharma", onTime: 9, late: 1, missed: 0, avatar: "PS", from: "#8b5cf6", to: "#a855f7" },
  { member: "Jordan Lee", onTime: 3, late: 2, missed: 4, avatar: "JL", from: "#f43f5e", to: "#ef4444" },
  { member: "Mei Tanaka", onTime: 7, late: 1, missed: 1, avatar: "MT", from: "#10b981", to: "#14b8a6" },
];

const FINGERPRINT_DIMS = [
  { key: "taskVolume", label: "Task Volume" },
  { key: "onTimeRate", label: "On-Time Rate" },
  { key: "complexityScore", label: "Complexity" },
  { key: "collaborationScore", label: "Collaboration" },
  { key: "initiativeScore", label: "Initiative" },
];

const scoreColor = (s) => s >= 80 ? "#34d399" : s >= 60 ? "#fbbf24" : "#f87171";
const scoreTw = (s) => s >= 80 ? "text-emerald-400" : s >= 60 ? "text-amber-400" : "text-rose-400";
const isOverdue = (d, s) => new Date(d) < new Date("2026-06-22") && s !== "Completed";
const getMember = (name) => MEMBERS.find(m => m.name === name) || MEMBERS[0];

const statusStyle = (s) => ({
  Completed: "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30",
  "In Progress": "bg-indigo-500/15 text-indigo-300 border border-indigo-500/30",
  "To Do": "bg-slate-600/30 text-slate-300 border border-slate-500/30",
}[s] || "");

const priorityDot = (p) => ({ Critical: "bg-rose-400", High: "bg-amber-400", Medium: "bg-indigo-400", Low: "bg-slate-500" }[p] || "bg-slate-500");

// ── ANIMATED BACKGROUND ───────────────────────────────────────────────────────
const OrganicBg = () => {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let frame;
    let t = 0;
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);

    const blobs = [
      { x: 0.15, y: 0.2, r: 0.32, color: "99,102,241", dx: 0.00008, dy: 0.00006 },
      { x: 0.85, y: 0.35, r: 0.28, color: "139,92,246", dx: -0.00007, dy: 0.00009 },
      { x: 0.5,  y: 0.8,  r: 0.25, color: "59,130,246", dx: 0.00005, dy: -0.00007 },
      { x: 0.75, y: 0.75, r: 0.22, color: "168,85,247", dx: -0.00009, dy: -0.00005 },
    ];

    const draw = () => {
      t++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      blobs.forEach(b => {
        const cx = (b.x + Math.sin(t * b.dx * 400) * 0.08) * canvas.width;
        const cy = (b.y + Math.cos(t * b.dy * 400) * 0.08) * canvas.height;
        const gr = ctx.createRadialGradient(cx, cy, 0, cx, cy, b.r * Math.min(canvas.width, canvas.height));
        gr.addColorStop(0, `rgba(${b.color},0.12)`);
        gr.addColorStop(1, `rgba(${b.color},0)`);
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.arc(cx, cy, b.r * Math.min(canvas.width, canvas.height), 0, Math.PI * 2);
        ctx.fill();
      });
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(frame); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }} />;
};

// ── SHARED COMPONENTS ─────────────────────────────────────────────────────────
const Avatar = ({ initials, from, to, size = "w-10 h-10", text = "text-sm" }) => (
  <div className={`${size} rounded-full flex items-center justify-center font-bold ${text} text-white flex-shrink-0`}
    style={{ background: `linear-gradient(135deg, ${from}, ${to})`, boxShadow: `0 2px 12px ${from}55` }}>
    {initials}
  </div>
);

const ScoreRing = ({ score, size = 52 }) => {
  const r = 20, c = 2 * Math.PI * r, fill = (score / 100) * c;
  const col = scoreColor(score);
  return (
    <svg width={size} height={size} viewBox="0 0 52 52" className="flex-shrink-0">
      <circle cx="26" cy="26" r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="4.5" />
      <circle cx="26" cy="26" r={r} fill="none" stroke={col} strokeWidth="4.5"
        strokeDasharray={`${fill} ${c}`} strokeLinecap="round" transform="rotate(-90 26 26)" />
      <text x="26" y="31" textAnchor="middle" fontSize="10" fontWeight="700" fill={col}>{score}</text>
    </svg>
  );
};

// ── RADAR CHART ───────────────────────────────────────────────────────────────
const RadarChart = ({ data, size = 175 }) => {
  const cx = size / 2, cy = size / 2, r = size * 0.35;
  const n = FINGERPRINT_DIMS.length;
  const angle = (i) => (Math.PI * 2 * i) / n - Math.PI / 2;
  const pt = (i, pct) => {
    const a = angle(i), d = (pct / 100) * r;
    return [cx + d * Math.cos(a), cy + d * Math.sin(a)];
  };
  const gridPts = (pct) => FINGERPRINT_DIMS.map((_, i) => pt(i, pct).join(",")).join(" ");
  const dataPts = FINGERPRINT_DIMS.map((d, i) => pt(i, data[d.key]).join(",")).join(" ");
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {[20, 40, 60, 80, 100].map(p => <polygon key={p} points={gridPts(p)} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />)}
      {FINGERPRINT_DIMS.map((_, i) => { const [x, y] = pt(i, 100); return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />; })}
      <polygon points={dataPts} fill="rgba(99,102,241,0.2)" stroke="#818cf8" strokeWidth="1.5" />
      {FINGERPRINT_DIMS.map((d, i) => { const [x, y] = pt(i, data[d.key]); return <circle key={i} cx={x} cy={y} r="3" fill="#818cf8" />; })}
      {FINGERPRINT_DIMS.map((d, i) => { const [lx, ly] = pt(i, 118); return <text key={i} x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fontSize="8" fill="rgba(148,163,184,0.85)" fontWeight="500">{d.label}</text>; })}
    </svg>
  );
};

// ── RISK GAUGE ────────────────────────────────────────────────────────────────
const RiskGauge = ({ score }) => {
  const col = score >= 70 ? "#f87171" : score >= 35 ? "#fbbf24" : "#34d399";
  const label = score >= 70 ? "High Risk" : score >= 35 ? "Watch" : "Healthy";
  const r = 28, arc = Math.PI * r, fill = (score / 100) * arc;
  return (
    <div className="flex flex-col items-center gap-0.5">
      <svg width="76" height="46" viewBox="0 0 76 46">
        <path d="M7,40 A31,31 0 0,1 69,40" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="5.5" strokeLinecap="round" />
        <path d="M7,40 A31,31 0 0,1 69,40" fill="none" stroke={col} strokeWidth="5.5" strokeLinecap="round" strokeDasharray={`${fill} ${arc}`} />
        <text x="38" y="37" textAnchor="middle" fontSize="11" fontWeight="700" fill={col}>{score}%</text>
      </svg>
      <span className="text-xs font-semibold" style={{ color: col }}>{label}</span>
    </div>
  );
};

// ── MODAL ─────────────────────────────────────────────────────────────────────
const AssignTaskModal = ({ members, onClose, onAdd }) => {
  const [form, setForm] = useState({ title: "", assignee: members[0].name, deadline: "", priority: "Medium" });
  const submit = () => { if (!form.title || !form.deadline) return; onAdd({ ...form, id: Date.now(), status: "To Do" }); onClose(); };
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)" }}>
      <div className="bg-slate-900 border border-white/10 rounded-3xl p-8 w-full max-w-md shadow-2xl" style={{ margin: "1rem" }}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-white font-bold text-xl">New Task</h3>
            <p className="text-slate-400 text-sm mt-0.5">Assign to a team member</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-white/8 hover:bg-white/15 flex items-center justify-center text-slate-400 hover:text-white transition-all text-lg">&times;</button>
        </div>
        <div className="space-y-4">
          {[
            { label: "Task title", type: "text", key: "title", placeholder: "e.g. Write the abstract" },
            { label: "Deadline", type: "date", key: "deadline", placeholder: "" },
          ].map(({ label, type, key, placeholder }) => (
            <div key={key}>
              <label className="block text-slate-400 text-xs font-semibold uppercase tracking-widest mb-2">{label}</label>
              <input type={type} placeholder={placeholder}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/60 transition-all"
                value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} />
            </div>
          ))}
          {[
            { label: "Assign to", key: "assignee", opts: members.map(m => m.name) },
            { label: "Priority", key: "priority", opts: ["Low", "Medium", "High", "Critical"] },
          ].map(({ label, key, opts }) => (
            <div key={key}>
              <label className="block text-slate-400 text-xs font-semibold uppercase tracking-widest mb-2">{label}</label>
              <select className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500/60 transition-all"
                value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })}>
                {opts.map(o => <option key={o} value={o} className="bg-slate-900">{o}</option>)}
              </select>
            </div>
          ))}
          <div className="flex gap-3 pt-2">
            <button onClick={onClose} className="flex-1 py-3 rounded-xl border border-white/10 text-slate-300 hover:bg-white/5 transition-all font-medium text-sm">Cancel</button>
            <button onClick={submit} className="flex-1 py-3 rounded-xl text-white font-bold text-sm transition-all"
              style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}>Add Task</button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── DASHBOARD ─────────────────────────────────────────────────────────────────
const DashboardPage = ({ project, members, tasks }) => {
  const completed = tasks.filter(t => t.status === "Completed").length;
  const overdue = tasks.filter(t => isOverdue(t.deadline, t.status)).length;
  const health = Math.round((completed / tasks.length) * 100);
  const highRisk = members.filter(m => m.riskLevel === "high").length;

  const healthGrad = health >= 70 ? "from-emerald-500 to-teal-400" : health >= 40 ? "from-amber-500 to-yellow-400" : "from-rose-600 to-red-400";
  const healthLabel = health >= 70 ? "On Track" : health >= 40 ? "At Risk" : "Critical";
  const healthColor = health >= 70 ? "text-emerald-400" : health >= 40 ? "text-amber-400" : "text-rose-400";

  return (
    <div className="space-y-8">
      {/* Hero card */}
      <div className="rounded-3xl p-8 border border-white/10 overflow-hidden relative" style={{ background: "linear-gradient(135deg, rgba(99,102,241,0.18) 0%, rgba(139,92,246,0.12) 50%, rgba(15,23,42,0.6) 100%)" }}>
        <div className="absolute inset-0 rounded-3xl" style={{ background: "radial-gradient(circle at 80% 20%, rgba(139,92,246,0.15) 0%, transparent 60%)" }} />
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">{project.emoji}</span>
              <span className="text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full border text-indigo-300 border-indigo-500/30 bg-indigo-500/15">{project.code}</span>
            </div>
            <h2 className="text-2xl font-black text-white mb-1">{project.name}</h2>
            <p className="text-slate-400 text-sm">Contribution tracking and accountability reporting.</p>
          </div>
          <div className="text-right flex-shrink-0">
            <div className={`text-5xl font-black ${healthColor}`}>{health}%</div>
            <div className="text-slate-400 text-xs mt-1">project health</div>
          </div>
        </div>
        <div className="relative z-10 mt-6">
          <div className="w-full h-2.5 bg-white/8 rounded-full overflow-hidden">
            <div className={`h-full rounded-full bg-gradient-to-r ${healthGrad} transition-all duration-700`} style={{ width: `${health}%` }} />
          </div>
          <div className="flex justify-between mt-2 text-xs text-slate-500">
            <span>{completed} of {tasks.length} tasks done</span>
            <span className={`font-semibold ${healthColor}`}>{healthLabel}</span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total tasks", value: tasks.length, sub: "across the team", grad: "135deg, #6366f1, #818cf8" },
          { label: "Completed", value: completed, sub: "tasks done", grad: "135deg, #10b981, #34d399" },
          { label: "Overdue", value: overdue, sub: "need attention", grad: "135deg, #f43f5e, #fb7185" },
          { label: "Flagged members", value: highRisk, sub: "low-contributor risk", grad: "135deg, #f59e0b, #fbbf24" },
        ].map(({ label, value, sub, grad }) => (
          <div key={label} className="relative rounded-2xl p-5 border border-white/8 overflow-hidden hover:border-white/15 transition-all" style={{ background: "rgba(255,255,255,0.04)" }}>
            <div className="absolute -top-6 -right-6 w-20 h-20 rounded-full opacity-15" style={{ background: `linear-gradient(${grad})` }} />
            <div className="relative z-10">
              <p className="text-slate-400 text-xs font-semibold uppercase tracking-widest mb-2">{label}</p>
              <p className="text-4xl font-black" style={{ background: `linear-gradient(${grad})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{value}</p>
              <p className="text-slate-500 text-xs mt-1">{sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Members */}
      <div>
        <div className="flex items-center gap-3 mb-5">
          <h3 className="text-white font-bold text-lg">Team accountability</h3>
          <div className="flex-1 h-px" style={{ background: "linear-gradient(90deg, rgba(255,255,255,0.08), transparent)" }} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {members.map(m => (
            <div key={m.id} className={`relative rounded-2xl p-5 border overflow-hidden flex items-center gap-4 transition-all hover:border-white/18 ${m.score < 60 ? "border-rose-500/35" : "border-white/8"}`}
              style={{ background: "rgba(255,255,255,0.04)" }}>
              <div className="absolute inset-0 rounded-2xl opacity-5" style={{ background: `linear-gradient(135deg, ${m.from}, ${m.to})` }} />
              <div className="relative z-10 flex items-center gap-4 w-full">
                <div className="relative">
                  <Avatar initials={m.avatar} from={m.from} to={m.to} size="w-12 h-12" text="text-sm" />
                  {m.score >= 90 && <div className="absolute -top-1 -right-1 w-5 h-5 bg-amber-400 rounded-full flex items-center justify-center text-xs leading-none">⭐</div>}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="text-white font-semibold text-sm">{m.name}</span>
                    {m.riskLevel === "high" && <span className="text-xs px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30 font-medium">⚠ Low contributor</span>}
                  </div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <div className="flex-1 h-1.5 bg-white/8 rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${m.score}%`, background: `linear-gradient(90deg, ${m.from}, ${m.to})` }} />
                    </div>
                    <span className={`text-sm font-bold w-10 text-right ${scoreTw(m.score)}`}>{m.score}%</span>
                  </div>
                  <div className="flex gap-3 text-xs">
                    <span className="text-emerald-400">✓ {m.tasksCompleted} done</span>
                    {m.tasksMissed > 0 && <span className="text-rose-400">✗ {m.tasksMissed} missed</span>}
                  </div>
                </div>
                <ScoreRing score={m.score} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ── TASKS ─────────────────────────────────────────────────────────────────────
const TasksPage = ({ tasks, setTasks, members }) => {
  const [showModal, setShowModal] = useState(false);
  const [view, setView] = useState("kanban");
  const columns = ["To Do", "In Progress", "Completed"];
  const addTask = (task) => setTasks(p => [...p, task]);
  const changeStatus = (id, s) => setTasks(p => p.map(t => t.id === id ? { ...t, status: s } : t));

  const TaskCard = ({ task }) => {
    const m = getMember(task.assignee);
    const over = isOverdue(task.deadline, task.status);
    return (
      <div className={`rounded-xl p-4 space-y-3 border transition-all hover:border-white/18 ${over ? "border-rose-500/35" : "border-white/8"}`}
        style={{ background: "rgba(255,255,255,0.04)" }}>
        <div className="flex items-start justify-between gap-2">
          <span className="text-white text-sm font-semibold leading-snug">{task.title}</span>
          <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${statusStyle(task.status)}`}>{task.status}</span>
        </div>
        <div className="flex items-center gap-2">
          <Avatar initials={m.avatar} from={m.from} to={m.to} size="w-6 h-6" text="text-xs" />
          <span className="text-slate-400 text-xs">{task.assignee}</span>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${priorityDot(task.priority)}`} />
            <span className="text-slate-500 text-xs">{task.priority}</span>
          </div>
          <span className={`text-xs ${over ? "text-rose-400 font-semibold" : "text-slate-500"}`}>{over ? "⚠ Overdue · " : ""}{task.deadline}</span>
        </div>
        {view === "kanban" && (
          <select className="w-full rounded-lg px-2 py-1.5 text-xs text-slate-300 focus:outline-none transition-all border border-white/8 focus:border-indigo-500/50"
            style={{ background: "rgba(255,255,255,0.05)" }}
            value={task.status} onChange={e => changeStatus(task.id, e.target.value)}>
            {columns.map(s => <option key={s} value={s} className="bg-slate-900">{s}</option>)}
          </select>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {showModal && <AssignTaskModal members={members} onClose={() => setShowModal(false)} onAdd={addTask} />}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h3 className="text-white font-bold text-lg">Task tracker</h3>
          <p className="text-slate-400 text-sm">{tasks.length} tasks across {members.length} members</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-white/5 border border-white/8 rounded-xl p-1">
            {["kanban", "list"].map(v => (
              <button key={v} onClick={() => setView(v)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all capitalize ${view === v ? "text-white" : "text-slate-400 hover:text-white"}`}
                style={view === v ? { background: "linear-gradient(135deg, #6366f1, #8b5cf6)" } : {}}>
                {v}
              </button>
            ))}
          </div>
          <button onClick={() => setShowModal(true)}
            className="flex items-center gap-2 text-white font-semibold px-5 py-2.5 rounded-xl transition-all text-sm"
            style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)", boxShadow: "0 4px 15px rgba(99,102,241,0.35)" }}>
            + Assign task
          </button>
        </div>
      </div>

      {view === "kanban" ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {columns.map(col => {
            const colTasks = tasks.filter(t => t.status === col);
            const colColor = col === "Completed" ? "text-emerald-400" : col === "In Progress" ? "text-indigo-400" : "text-slate-400";
            return (
              <div key={col} className="rounded-2xl p-4 space-y-3 border border-white/6" style={{ background: "rgba(255,255,255,0.03)" }}>
                <div className="flex items-center justify-between mb-1">
                  <span className={`font-bold text-xs uppercase tracking-widest ${colColor}`}>{col}</span>
                  <span className="bg-white/8 text-slate-300 text-xs font-bold px-2.5 py-0.5 rounded-full">{colTasks.length}</span>
                </div>
                {colTasks.length === 0 && <div className="text-slate-600 text-sm text-center py-8 border border-dashed border-white/8 rounded-xl">Nothing here yet</div>}
                {colTasks.map(t => <TaskCard key={t.id} task={t} />)}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl overflow-hidden border border-white/8" style={{ background: "rgba(255,255,255,0.03)" }}>
          <div className="grid grid-cols-12 gap-4 px-5 py-3 border-b border-white/6 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <span className="col-span-4">Task</span><span className="col-span-2">Assignee</span><span className="col-span-2">Deadline</span><span className="col-span-2">Priority</span><span className="col-span-2">Status</span>
          </div>
          {tasks.map((task, i) => {
            const m = getMember(task.assignee);
            const over = isOverdue(task.deadline, task.status);
            return (
              <div key={task.id} className={`grid grid-cols-12 gap-4 px-5 py-3.5 items-center text-sm ${i % 2 !== 0 ? "bg-white/2" : ""} ${over ? "border-l-2 border-rose-500" : ""} hover:bg-white/5 transition-colors`}>
                <span className="col-span-4 text-white font-medium">{task.title}</span>
                <div className="col-span-2 flex items-center gap-2">
                  <Avatar initials={m.avatar} from={m.from} to={m.to} size="w-6 h-6" text="text-xs" />
                  <span className="text-slate-300 text-xs truncate">{task.assignee.split(" ")[0]}</span>
                </div>
                <span className={`col-span-2 text-xs ${over ? "text-rose-400 font-semibold" : "text-slate-400"}`}>{task.deadline}</span>
                <div className="col-span-2 flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${priorityDot(task.priority)}`} />
                  <span className="text-slate-400 text-xs">{task.priority}</span>
                </div>
                <span className={`col-span-2 text-xs px-2.5 py-1 rounded-full font-medium text-center ${statusStyle(task.status)}`}>{task.status}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ── FINGERPRINT PANEL ─────────────────────────────────────────────────────────
const FingerprintPanel = ({ member: m }) => (
  <div className="relative rounded-2xl p-5 border border-white/8 overflow-hidden" style={{ background: "rgba(255,255,255,0.04)" }}>
    <div className="absolute inset-0 rounded-2xl opacity-5" style={{ background: `linear-gradient(135deg, ${m.from}, ${m.to})` }} />
    <div className="relative z-10">
      <div className="flex items-center gap-3 mb-4">
        <Avatar initials={m.avatar} from={m.from} to={m.to} size="w-10 h-10" text="text-sm" />
        <div>
          <p className="text-white font-bold text-sm">{m.name}</p>
          <p className="text-slate-400 text-xs">Contribution profile</p>
        </div>
        <div className="ml-auto"><ScoreRing score={m.score} size={44} /></div>
      </div>
      <div className="flex items-center justify-center mb-4">
        <RadarChart data={m.fingerprint} size={170} />
      </div>
      <div className="space-y-2">
        {FINGERPRINT_DIMS.map(({ key, label }) => (
          <div key={key} className="flex items-center gap-2">
            <span className="text-slate-400 text-xs w-28 flex-shrink-0">{label}</span>
            <div className="flex-1 h-1.5 bg-white/8 rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all duration-500" style={{ width: `${m.fingerprint[key]}%`, background: `linear-gradient(90deg, ${m.from}, ${m.to})` }} />
            </div>
            <span className={`text-xs font-bold w-8 text-right ${scoreTw(m.fingerprint[key])}`}>{m.fingerprint[key]}</span>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// ── INSIGHTS ENGINE PAGE ───────────────────────────────────────────────────────
const InsightsPage = () => {
  const [tab, setTab] = useState("fingerprint");
  const [expanded, setExpanded] = useState(null);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-3xl p-8 border border-white/10 overflow-hidden relative" style={{ background: "linear-gradient(135deg, rgba(99,102,241,0.18) 0%, rgba(139,92,246,0.12) 60%, rgba(15,23,42,0.5) 100%)" }}>
        <div className="absolute inset-0 rounded-3xl" style={{ background: "radial-gradient(circle at 15% 50%, rgba(99,102,241,0.18) 0%, transparent 60%)" }} />
        <div className="relative z-10 flex items-start gap-5">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0" style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)", boxShadow: "0 8px 24px rgba(99,102,241,0.4)" }}>🧬</div>
          <div>
            <span className="text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full border text-indigo-300 border-indigo-500/30 bg-indigo-500/15 inline-block mb-2">Accountability Engine</span>
            <h3 className="text-2xl font-black text-white mb-2">Contribution Intelligence</h3>
            <p className="text-slate-300 text-sm leading-relaxed max-w-xl">Beyond task counts — see exactly how each person contributed, and spot patterns that explain who's pulling their weight and who isn't.</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-white/5 border border-white/8 rounded-xl p-1 w-fit gap-1">
        {[
          { id: "fingerprint", label: "Contribution profile" },
          { id: "freerider", label: "Low-contributor detection" },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${tab === t.id ? "text-white" : "text-slate-400 hover:text-white"}`}
            style={tab === t.id ? { background: "linear-gradient(135deg, #6366f1, #8b5cf6)" } : {}}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Fingerprint tab */}
      {tab === "fingerprint" && (
        <div className="space-y-6">
          <div className="rounded-2xl p-5 border border-white/8" style={{ background: "rgba(255,255,255,0.04)" }}>
            <h4 className="text-white font-bold mb-1">What is a contribution profile?</h4>
            <p className="text-slate-400 text-sm leading-relaxed">Each member gets a unique five-dimension snapshot — not just how many tasks they did, but <em>how</em>: volume, timeliness, complexity, collaboration, and initiative. Every profile is different.</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {MEMBERS.map(m => <FingerprintPanel key={m.id} member={m} />)}
          </div>
        </div>
      )}

      {/* Free-rider tab */}
      {tab === "freerider" && (
        <div className="space-y-6">
          <div className="rounded-3xl p-7 border overflow-hidden relative" style={{ background: "linear-gradient(135deg, rgba(245,158,11,0.15) 0%, rgba(249,115,22,0.1) 60%, rgba(15,23,42,0.5) 100%)", borderColor: "rgba(245,158,11,0.25)" }}>
            <div className="absolute inset-0 rounded-3xl" style={{ background: "radial-gradient(circle at 85% 20%, rgba(245,158,11,0.1) 0%, transparent 60%)" }} />
            <div className="relative z-10 flex items-start gap-5">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0" style={{ background: "linear-gradient(135deg, #f59e0b, #f97316)", boxShadow: "0 8px 24px rgba(245,158,11,0.35)" }}>🔍</div>
              <div>
                <h3 className="text-xl font-black text-white mb-2">Low-contributor detection</h3>
                <p className="text-slate-300 text-sm leading-relaxed max-w-lg">Five signals — task velocity, deadline patterns, complexity, collaboration, and initiative — are combined into a single risk score per member. Click any card to see the breakdown.</p>
              </div>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {MEMBERS.map(m => {
              const isOpen = expanded === m.id;
              const riskBorder = m.riskLevel === "high" ? "border-rose-500/35" : m.riskLevel === "medium" ? "border-amber-500/25" : "border-white/8";
              return (
                <div key={m.id} className={`relative rounded-2xl p-5 border overflow-hidden cursor-pointer transition-all ${riskBorder} ${isOpen ? "ring-1 ring-indigo-500/40" : ""}`}
                  style={{ background: "rgba(255,255,255,0.04)" }}
                  onClick={() => setExpanded(isOpen ? null : m.id)}>
                  <div className="absolute inset-0 rounded-2xl opacity-5" style={{ background: `linear-gradient(135deg, ${m.from}, ${m.to})` }} />
                  <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-4">
                      <Avatar initials={m.avatar} from={m.from} to={m.to} size="w-11 h-11" text="text-sm" />
                      <div className="flex-1">
                        <p className="text-white font-bold">{m.name}</p>
                        <p className="text-slate-400 text-xs">{isOpen ? "Tap to collapse" : "Tap for breakdown"}</p>
                      </div>
                      <RiskGauge score={m.riskScore} />
                    </div>

                    {m.riskLevel === "high" && (
                      <div className="mb-3 flex items-center gap-2 bg-rose-500/10 border border-rose-500/25 rounded-xl px-3 py-2">
                        <span className="text-rose-400 text-sm">⚠</span>
                        <span className="text-rose-300 text-xs font-semibold">Low contributor — action recommended</span>
                      </div>
                    )}

                    {isOpen && (
                      <div className="mt-3 space-y-3 border-t border-white/8 pt-4">
                        <p className="text-slate-400 text-xs font-semibold uppercase tracking-widest">Risk signals</p>
                        {m.riskFactors.length === 0 ? (
                          <div className="flex items-center gap-2 text-emerald-400 text-sm">
                            <span>✓</span><span>No risk signals — strong contributor</span>
                          </div>
                        ) : (
                          m.riskFactors.map((f, i) => (
                            <div key={i} className="flex items-center gap-2">
                              <span className={`w-2 h-2 rounded-full flex-shrink-0 ${m.riskLevel === "high" ? "bg-rose-400" : "bg-amber-400"}`} />
                              <span className="text-slate-300 text-sm">{f}</span>
                            </div>
                          ))
                        )}
                        <div className="mt-3 bg-white/5 rounded-xl p-3">
                          <p className="text-slate-400 text-xs font-semibold uppercase tracking-widest mb-1.5">Suggested action</p>
                          <p className="text-slate-300 text-xs leading-relaxed">
                            {m.riskLevel === "high"
                              ? "Schedule a check-in, reassign critical tasks, and include this member's data in the lecturer report for grade adjustment."
                              : m.riskLevel === "medium"
                              ? "Monitor over the next few days. Consider setting interim check-ins before the next deadline."
                              : "No action needed. This contributor is performing well."}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Signal breakdown */}
          <div className="rounded-2xl p-6 border border-white/8" style={{ background: "rgba(255,255,255,0.04)" }}>
            <h4 className="text-white font-bold mb-1">How the score is calculated</h4>
            <p className="text-slate-400 text-sm mb-5">Five signals, weighted and combined.</p>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              {[
                { icon: "📉", label: "Task velocity", desc: "Completion rate vs. group average" },
                { icon: "⏱", label: "Deadline history", desc: "On-time, late, and missed patterns" },
                { icon: "🧩", label: "Complexity", desc: "Whether low-effort tasks are avoided" },
                { icon: "🤝", label: "Collaboration", desc: "Cross-task dependencies and reviews" },
                { icon: "🚀", label: "Initiative", desc: "Self-assigned and proactive work" },
              ].map(({ icon, label, desc }) => (
                <div key={label} className="rounded-xl p-4 text-center border border-white/6" style={{ background: "rgba(255,255,255,0.04)" }}>
                  <div className="text-2xl mb-2">{icon}</div>
                  <p className="text-white text-xs font-bold mb-1">{label}</p>
                  <p className="text-slate-500 text-xs leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ── MILESTONE BAR ─────────────────────────────────────────────────────────────
const MilestoneBar = ({ data }) => {
  const max = Math.max(...data.map(d => d.onTime + d.late + d.missed));
  return (
    <div className="space-y-5">
      {data.map(d => {
        const total = d.onTime + d.late + d.missed;
        return (
          <div key={d.member}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2.5">
                <Avatar initials={d.avatar} from={d.from} to={d.to} size="w-8 h-8" text="text-xs" />
                <span className="text-slate-200 text-sm font-semibold">{d.member}</span>
              </div>
              <span className="text-slate-500 text-xs">{total} tasks</span>
            </div>
            <div className="flex h-7 rounded-xl overflow-hidden border border-white/5" style={{ background: "rgba(255,255,255,0.04)", gap: "2px" }}>
              {d.onTime > 0 && <div className="flex items-center justify-center text-xs font-bold text-emerald-900" style={{ width: `${(d.onTime / max) * 100}%`, background: "linear-gradient(90deg, #10b981, #34d399)" }}>{d.onTime > 1 ? d.onTime : ""}</div>}
              {d.late > 0 && <div className="flex items-center justify-center text-xs font-bold text-amber-950" style={{ width: `${(d.late / max) * 100}%`, background: "linear-gradient(90deg, #f59e0b, #fbbf24)" }}>{d.late}</div>}
              {d.missed > 0 && <div className="flex items-center justify-center text-xs font-bold text-white" style={{ width: `${(d.missed / max) * 100}%`, background: "linear-gradient(90deg, #f43f5e, #ef4444)" }}>{d.missed}</div>}
            </div>
          </div>
        );
      })}
      <div className="flex gap-5 pt-3 border-t border-white/6">
        {[["#10b981", "#34d399", "On time"], ["#f59e0b", "#fbbf24", "Late"], ["#f43f5e", "#ef4444", "Missed"]].map(([a, b, label]) => (
          <div key={label} className="flex items-center gap-2 text-xs text-slate-400">
            <span className="w-3 h-3 rounded" style={{ background: `linear-gradient(90deg, ${a}, ${b})` }} />
            {label}
          </div>
        ))}
      </div>
    </div>
  );
};

// ── REPORT PAGE ───────────────────────────────────────────────────────────────
const ReportPage = ({ members }) => {
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [exported, setExported] = useState(false);
  const totalOnTime = MILESTONE_DATA.reduce((a, m) => a + m.onTime, 0);
  const totalLate = MILESTONE_DATA.reduce((a, m) => a + m.late, 0);
  const totalMissed = MILESTONE_DATA.reduce((a, m) => a + m.missed, 0);
  const generate = () => { setGenerating(true); setTimeout(() => { setGenerating(false); setGenerated(true); }, 2200); };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="rounded-3xl p-8 border overflow-hidden relative" style={{ background: "linear-gradient(135deg, rgba(139,92,246,0.18) 0%, rgba(99,102,241,0.12) 60%, rgba(15,23,42,0.5) 100%)", borderColor: "rgba(139,92,246,0.3)" }}>
        <div className="absolute inset-0 rounded-3xl" style={{ background: "radial-gradient(circle at 85% 30%, rgba(139,92,246,0.15) 0%, transparent 55%)" }} />
        <div className="relative z-10 flex items-start gap-5">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0" style={{ background: "linear-gradient(135deg, #8b5cf6, #6366f1)", boxShadow: "0 8px 24px rgba(139,92,246,0.4)" }}>📋</div>
          <div>
            <span className="text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full border text-violet-300 border-violet-500/30 bg-violet-500/15 inline-block mb-2">Evidence report</span>
            <h3 className="text-2xl font-black text-white mb-2">Lecturer submission</h3>
            <p className="text-slate-300 text-sm leading-relaxed max-w-lg">A structured, tamper-proof audit combining contribution profiles, risk scores, and task logs — formatted for grade adjustment submissions.</p>
          </div>
        </div>
      </div>

      {!generated ? (
        <div className="rounded-2xl p-10 border border-white/8 text-center space-y-5" style={{ background: "rgba(255,255,255,0.04)" }}>
          <div className="text-5xl">📋</div>
          <div>
            <h4 className="text-white font-bold text-lg mb-2">Build the evidence report</h4>
            <p className="text-slate-400 text-sm max-w-md mx-auto">Pulls together all task logs, contribution profiles, and risk scores into a single structured document your lecturer can act on.</p>
          </div>
          <button onClick={generate} disabled={generating}
            className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl font-bold text-base text-white transition-all hover:scale-105 active:scale-95 disabled:opacity-60 disabled:scale-100"
            style={{ background: "linear-gradient(135deg, #8b5cf6, #6366f1)", boxShadow: "0 8px 24px rgba(99,102,241,0.35)" }}>
            {generating ? <><span className="animate-spin text-xl">⚙</span> Compiling report…</> : <>Generate report</>}
          </button>
          {generating && (
            <div className="space-y-2 max-w-xs mx-auto">
              {["Scanning task logs…", "Computing contribution profiles…", "Running risk analysis…", "Compiling evidence…"].map((msg, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-slate-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" style={{ animationDelay: `${i * 0.3}s` }} />
                  {msg}
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/25 rounded-2xl px-5 py-3">
            <span className="text-emerald-400 text-xl">✓</span>
            <p className="text-emerald-300 text-sm font-semibold">Report ready — review below and export when ready</p>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {[
              { val: totalOnTime, label: "On time", a: "#10b981", b: "#34d399", bg: "rgba(16,185,129,0.08)", border: "rgba(16,185,129,0.2)" },
              { val: totalLate, label: "Submitted late", a: "#f59e0b", b: "#fbbf24", bg: "rgba(245,158,11,0.08)", border: "rgba(245,158,11,0.2)" },
              { val: totalMissed, label: "Missed", a: "#f43f5e", b: "#ef4444", bg: "rgba(244,63,94,0.08)", border: "rgba(244,63,94,0.2)" },
            ].map(({ val, label, a, b, bg, border }) => (
              <div key={label} className="rounded-2xl p-5 text-center border" style={{ background: bg, borderColor: border }}>
                <p className="text-4xl font-black" style={{ background: `linear-gradient(135deg, ${a}, ${b})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{val}</p>
                <p className="text-slate-300 text-xs mt-1.5 font-medium">{label}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl p-6 border border-white/8" style={{ background: "rgba(255,255,255,0.04)" }}>
            <h4 className="text-white font-bold mb-1">Milestone breakdown</h4>
            <p className="text-slate-400 text-sm mb-6">Full history per member.</p>
            <MilestoneBar data={MILESTONE_DATA} />
          </div>

          <div>
            <h4 className="text-white font-bold mb-4">Individual evidence cards</h4>
            <div className="grid gap-4 sm:grid-cols-2">
              {MEMBERS.map(m => {
                const md = MILESTONE_DATA.find(d => d.member === m.name);
                const total = md.onTime + md.late + md.missed;
                const reliability = Math.round((md.onTime / total) * 100);
                return (
                  <div key={m.id} className={`relative rounded-2xl p-5 border overflow-hidden ${m.riskLevel === "high" ? "border-rose-500/35" : "border-white/8"}`} style={{ background: "rgba(255,255,255,0.04)" }}>
                    <div className="absolute inset-0 rounded-2xl opacity-5" style={{ background: `linear-gradient(135deg, ${m.from}, ${m.to})` }} />
                    <div className="relative z-10">
                      <div className="flex items-center gap-3 mb-4">
                        <Avatar initials={m.avatar} from={m.from} to={m.to} size="w-11 h-11" text="text-sm" />
                        <div className="flex-1">
                          <p className="text-white font-bold">{m.name}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <p className={`text-xs font-bold ${reliability >= 80 ? "text-emerald-400" : reliability >= 60 ? "text-amber-400" : "text-rose-400"}`}>{reliability}% reliable</p>
                            <span className="text-slate-600">·</span>
                            <p className={`text-xs font-semibold ${m.riskLevel === "high" ? "text-rose-400" : m.riskLevel === "medium" ? "text-amber-400" : "text-emerald-400"}`}>
                              Risk: {m.riskScore}%
                            </p>
                          </div>
                        </div>
                        {m.riskLevel === "high" && <span className="text-xs px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30 font-semibold">⚠ Flagged</span>}
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center text-xs mb-4">
                        {[
                          { val: md.onTime, l: "On time", bg: "rgba(16,185,129,0.1)", col: "#34d399" },
                          { val: md.late, l: "Late", bg: "rgba(245,158,11,0.1)", col: "#fbbf24" },
                          { val: md.missed, l: "Missed", bg: "rgba(244,63,94,0.1)", col: "#f87171" },
                        ].map(({ val, l, bg, col }) => (
                          <div key={l} className="rounded-xl py-3" style={{ background: bg }}>
                            <p className="font-black text-xl" style={{ color: col }}>{val}</p>
                            <p className="text-xs mt-0.5" style={{ color: col, opacity: 0.7 }}>{l}</p>
                          </div>
                        ))}
                      </div>
                      {m.riskLevel === "high" && (
                        <div className="rounded-xl p-3 border border-rose-500/20" style={{ background: "rgba(244,63,94,0.07)" }}>
                          <p className="text-rose-300 text-xs font-semibold mb-1">Recommended for lecturer</p>
                          <p className="text-slate-400 text-xs leading-relaxed">Evidence supports grade penalty or reallocation. Signals: {m.riskFactors.join(", ")}.</p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-3xl p-7 border flex flex-col sm:flex-row items-center justify-between gap-5 overflow-hidden relative" style={{ background: "linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.12))", borderColor: "rgba(99,102,241,0.3)" }}>
            <div className="absolute inset-0 rounded-3xl" style={{ background: "radial-gradient(circle at 90% 50%, rgba(139,92,246,0.12) 0%, transparent 55%)" }} />
            <div className="relative z-10">
              <p className="text-white font-bold text-lg">Ready to submit?</p>
              <p className="text-slate-300 text-sm mt-1 max-w-sm">Includes contribution profiles, risk scores, timestamped logs, and evidence flags.</p>
            </div>
            <button onClick={() => { setExported(true); setTimeout(() => setExported(false), 3000); }}
              className="relative z-10 flex items-center gap-3 px-8 py-4 rounded-2xl font-bold text-base text-white transition-all hover:scale-105 active:scale-95 whitespace-nowrap flex-shrink-0"
              style={{ background: exported ? "linear-gradient(135deg, #10b981, #34d399)" : "linear-gradient(135deg, #6366f1, #8b5cf6)", boxShadow: "0 8px 24px rgba(99,102,241,0.35)" }}>
              <span className="text-xl">{exported ? "✓" : "📤"}</span>
              {exported ? "Sent to lecturer!" : "Export evidence report"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// ── ROOT ──────────────────────────────────────────────────────────────────────
export default function GroupUpApp() {
  const [activeProject, setActiveProject] = useState(PROJECTS[0]);
  const [activePage, setActivePage] = useState("dashboard");
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [projectDropdown, setProjectDropdown] = useState(false);

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: "⊞" },
    { id: "tasks", label: "Tasks", icon: "✓" },
    { id: "insights", label: "Insights", icon: "🧬" },
    { id: "report", label: "Lecturer report", icon: "📋" },
  ];

  const pageLabel = { dashboard: "Dashboard", tasks: "Tasks", insights: "Insights", report: "Lecturer report" };

  return (
    <div className="min-h-screen text-white relative overflow-x-hidden" style={{ fontFamily: "'Inter', 'Segoe UI', sans-serif", background: "#070c18" }}>
      <OrganicBg />

      {/* Subtle noise texture overlay */}
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 1, opacity: 0.03, backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")" }} />

      {/* Nav */}
      <header className="relative border-b sticky top-0" style={{ zIndex: 30, background: "rgba(7,12,24,0.85)", backdropFilter: "blur(20px)", borderColor: "rgba(255,255,255,0.07)" }}>
        <div className="h-px" style={{ background: "linear-gradient(90deg, transparent, rgba(99,102,241,0.5), transparent)" }} />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">

          {/* Logo */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-black text-white" style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)", boxShadow: "0 4px 12px rgba(99,102,241,0.4)" }}>G</div>
            <div className="hidden sm:block">
              <div className="font-black text-lg tracking-tight">Group<span style={{ color: "#818cf8" }}>Up</span></div>
              <div className="text-slate-500 text-xs -mt-0.5">Accountability engine</div>
            </div>
          </div>

          {/* Project switcher */}
          <div className="relative">
            <button onClick={() => setProjectDropdown(!projectDropdown)}
              className="flex items-center gap-2.5 rounded-xl px-4 py-2 text-sm font-semibold text-slate-200 transition-all border max-w-xs"
              style={{ background: "rgba(255,255,255,0.05)", borderColor: "rgba(255,255,255,0.1)" }}>
              <span>{activeProject.emoji}</span>
              <span className="truncate hidden sm:block">{activeProject.name}</span>
              <span className="text-xs px-1.5 py-0.5 rounded-md font-bold text-indigo-300" style={{ background: "rgba(99,102,241,0.25)" }}>{activeProject.code}</span>
              <span className="text-slate-500 flex-shrink-0 text-xs">▾</span>
            </button>
            {projectDropdown && (
              <div className="absolute top-full mt-2 left-0 rounded-2xl shadow-2xl py-2 z-50 min-w-72 border" style={{ background: "rgba(10,16,30,0.97)", backdropFilter: "blur(20px)", borderColor: "rgba(255,255,255,0.1)" }}>
                <div className="px-4 py-2 mb-1 border-b border-white/5"><span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Switch project</span></div>
                {PROJECTS.map(p => (
                  <button key={p.id} onClick={() => { setActiveProject(p); setProjectDropdown(false); }}
                    className={`w-full text-left px-4 py-3 text-sm flex items-center gap-3 transition-colors ${activeProject.id === p.id ? "text-indigo-300 bg-indigo-900/20" : "text-slate-300 hover:bg-white/5"}`}>
                    <span className="text-lg">{p.emoji}</span>
                    <div><div className="font-semibold">{p.name}</div><div className="text-xs text-slate-500">{p.code}</div></div>
                    {activeProject.id === p.id && <span className="ml-auto text-indigo-400 font-bold">✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Nav tabs */}
          <nav className="flex items-center gap-1 rounded-xl p-1 border" style={{ background: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.07)" }}>
            {navItems.map(item => (
              <button key={item.id} onClick={() => setActivePage(item.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all ${activePage !== item.id ? "text-slate-400 hover:text-white hover:bg-white/5" : "text-white"}`}
                style={activePage === item.id ? { background: "linear-gradient(135deg, #6366f1, #8b5cf6)", boxShadow: "0 2px 12px rgba(99,102,241,0.4)" } : {}}>
                <span>{item.icon}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            ))}
          </nav>

          {/* User */}
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <Avatar initials="AC" from="#6366f1" to="#3b82f6" size="w-9 h-9" text="text-xs" />
            <div className="hidden sm:block">
              <div className="text-white text-sm font-semibold">Alex Chen</div>
              <div className="text-slate-500 text-xs">Group leader</div>
            </div>
          </div>
        </div>
      </header>

      {/* Breadcrumb */}
      <div className="relative border-b" style={{ zIndex: 10, background: "rgba(255,255,255,0.015)", borderColor: "rgba(255,255,255,0.05)" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-2 text-xs text-slate-500">
          <span className="text-indigo-400 font-semibold">GroupUp</span>
          <span className="text-slate-700">›</span>
          <span className="text-indigo-400 font-semibold">{activeProject.code}</span>
          <span className="text-slate-700">›</span>
          <span className="text-slate-300 font-semibold">{pageLabel[activePage]}</span>
        </div>
      </div>

      {/* Content */}
      <main className="relative max-w-7xl mx-auto px-4 sm:px-6 py-8" style={{ zIndex: 10 }}>
        {activePage === "dashboard" && <DashboardPage project={activeProject} members={MEMBERS} tasks={tasks} />}
        {activePage === "tasks" && <TasksPage tasks={tasks} setTasks={setTasks} members={MEMBERS} />}
        {activePage === "insights" && <InsightsPage />}
        {activePage === "report" && <ReportPage members={MEMBERS} tasks={tasks} />}
      </main>

      <footer className="relative border-t mt-16 py-8" style={{ zIndex: 10, borderColor: "rgba(255,255,255,0.06)" }}>
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black text-white" style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}>G</div>
            <div>
              <span className="font-black text-sm text-white">Group<span style={{ color: "#818cf8" }}>Up</span></span>
              <div className="text-slate-600 text-xs">The platform that objectively measures individual contribution in group projects</div>
            </div>
          </div>
          <div className="text-xs text-slate-600">Contribution profiles · Low-contributor detection · Lecturer evidence reports · © 2026</div>
        </div>
      </footer>
    </div>
  );
}
