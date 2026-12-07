import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, CheckCircle2, CircleDashed, Clock3, Plus, Sparkles, Target } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import TaskCard from "../components/TaskCard.jsx";

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/dashboard").then(({ data: result }) => setData(result))
      .catch((requestError) => setError(requestError.response?.data?.message || "Could not load your dashboard"));
  }, []);

  const counts = data?.counts || { total: 0, pending: 0, inProgress: 0, completed: 0 };
  const date = new Date();
  const greeting = date.getHours() < 12 ? "Good morning" : date.getHours() < 18 ? "Good afternoon" : "Good evening";

  return (
    <div>
      <div className="welcome-row">
        <div><p className="eyebrow">{date.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }).toUpperCase()}</p><h1>{greeting}, {user?.name?.split(" ")[0]} <span className="wave">✦</span></h1><p className="page-subtitle">A little progress adds up. Here's where things stand today.</p></div>
        <Link className="button button-primary" to="/tasks/new"><Plus size={17} /> New task</Link>
      </div>
      {error && <div className="form-error">{error}</div>}
      <div className="stats-grid">
        <StatCard label="Total tasks" value={counts.total} icon={<Target size={18} />} tone="violet" note="Across your workspace" />
        <StatCard label="To do" value={counts.pending} icon={<CircleDashed size={18} />} tone="blue" note="Ready when you are" />
        <StatCard label="In progress" value={counts.inProgress} icon={<Clock3 size={18} />} tone="amber" note="Moving forward now" />
        <StatCard label="Completed" value={counts.completed} icon={<CheckCircle2 size={18} />} tone="green" note="Nice work, team" />
      </div>
      <div className="dashboard-grid">
        <section className="panel recent-panel">
          <div className="section-title-row"><div><p className="eyebrow">KEEP THE MOMENTUM</p><h2>Recent tasks</h2></div><Link className="text-link" to="/tasks">View all <ArrowRight size={15} /></Link></div>
          {data?.recentTasks?.length ? <div className="task-list">{data.recentTasks.map((task) => <TaskCard task={task} key={task._id} compact />)}</div> : <div className="empty-state"><div className="empty-icon"><Target size={21} /></div><strong>No tasks on your list yet</strong><span>Create your first task and get things moving.</span><Link className="button button-secondary" to="/tasks/new"><Plus size={15} /> Create a task</Link></div>}
        </section>
        <aside className="dashboard-aside">
          <section className="focus-card">
            <div className="focus-orbit"><Sparkles size={21} /></div><p className="eyebrow">A THOUGHT FOR TODAY</p><h3>Small steps make big things happen.</h3><p>Keep your tasks clear and your team connected. You're doing great.</p><Link to="/tasks" className="focus-link">See your tasks <ArrowUpRight size={15} /></Link>
          </section>
          <section className="panel workspace-panel"><div className="workspace-title"><span className="workspace-mini">P</span><div><strong>Product team</strong><small>Workspace overview</small></div></div><div className="progress-copy"><span>Team progress</span><strong>{counts.total ? Math.round((counts.completed / counts.total) * 100) : 0}%</strong></div><div className="progress-track"><i style={{ width: `${counts.total ? Math.round((counts.completed / counts.total) * 100) : 0}%` }} /></div><small className="progress-caption">{counts.completed} of {counts.total} tasks completed</small></section>
        </aside>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, tone, note }) {
  return <div className="panel stat-card"><div className={`stat-icon tone-${tone}`}>{icon}</div><span className="stat-label">{label}</span><strong className="stat-value">{value}</strong><span className="stat-note">{note}</span></div>;
}
