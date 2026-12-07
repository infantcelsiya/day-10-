import { useEffect, useState } from "react";
import { CalendarDays, ListFilter, Plus, Search, SlidersHorizontal } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../services/api.js";
import TaskCard from "../components/TaskCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function TasksPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      const params = new URLSearchParams();
      if (status) params.set("status", status);
      if (sort) params.set("sort", sort);
      if (search.trim()) params.set("search", search.trim());
      api.get(`/tasks?${params}`).then(({ data }) => { setTasks(data.tasks); setError(""); })
        .catch((requestError) => setError(requestError.response?.data?.message || "Could not load tasks"));
    }, 180);
    return () => clearTimeout(timer);
  }, [status, sort, search]);

  return (
    <div>
      <div className="page-heading"><div><p className="eyebrow">MAKE IT HAPPEN</p><h1>Tasks</h1><p className="page-subtitle">{user.role === "admin" ? "A clear view of everything your team is moving forward." : "Your tasks, all in one place. Keep the momentum going."}</p></div><Link className="button button-primary" to="/tasks/new"><Plus size={17} /> New task</Link></div>
      <section className="panel tasks-panel">
        <div className="task-toolbar">
          <label className="search-box"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tasks…" /></label>
          <label className="select-filter"><ListFilter size={15} /><select value={status} onChange={(event) => setStatus(event.target.value)}><option value="">All statuses</option><option value="pending">To do</option><option value="in-progress">In progress</option><option value="completed">Completed</option></select></label>
          <label className="select-filter"><SlidersHorizontal size={15} /><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="">Recently updated</option><option value="priority">Priority</option><option value="dueDate">Due date</option></select></label>
          <span className="task-count">{tasks.length} {tasks.length === 1 ? "task" : "tasks"}</span>
        </div>
        {error && <div className="form-error">{error}</div>}
        {tasks.length ? <div className="task-list">{tasks.map((task) => <TaskCard task={task} key={task._id} />)}</div> : <div className="empty-state"><div className="empty-icon"><CalendarDays size={21} /></div><strong>No matching tasks</strong><span>Try changing your filters or create a task to get started.</span><Link className="button button-secondary" to="/tasks/new"><Plus size={15} /> Create task</Link></div>}
      </section>
    </div>
  );
}
