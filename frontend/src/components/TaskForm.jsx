import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import api from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function TaskForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [team, setTeam] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ title: "", description: "", priority: "medium", status: "pending", dueDate: "", assignedTo: "" });

  useEffect(() => {
    if (user?.role === "admin") api.get("/users").then(({ data }) => setTeam(data.users.filter((member) => member.isActive))).catch(() => {});
    if (id) api.get(`/tasks/${id}`).then(({ data }) => {
      const task = data.task;
      setForm({
        title: task.title,
        description: task.description || "",
        priority: task.priority,
        status: task.status,
        dueDate: task.dueDate ? task.dueDate.slice(0, 10) : "",
        assignedTo: task.assignedTo?._id || ""
      });
    }).catch((requestError) => setError(requestError.response?.data?.message || "Could not load this task"));
  }, [id, user?.role]);

  function change(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = { ...form, dueDate: form.dueDate ? new Date(`${form.dueDate}T12:00:00`).toISOString() : null };
      if (user.role !== "admin") delete payload.assignedTo;
      const { data } = id ? await api.patch(`/tasks/${id}`, payload) : await api.post("/tasks", payload);
      navigate(`/tasks/${data.task._id}`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not save this task");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="narrow-page">
      <button className="back-link" onClick={() => navigate(-1)}><ArrowLeft size={16} /> Back</button>
      <div className="page-heading"><div><p className="eyebrow">TASK MANAGEMENT</p><h1>{id ? "Edit task" : "Create a task"}</h1><p className="page-subtitle">Give your team clarity on what needs to get done.</p></div></div>
      <form className="panel task-form" onSubmit={submit}>
        {error && <div className="form-error">{error}</div>}
        <label className="field-label">Task name<input autoFocus required maxLength={120} name="title" value={form.title} onChange={change} placeholder="e.g. Finalize homepage wireframes" /></label>
        <label className="field-label">Description<textarea rows="5" maxLength={5000} name="description" value={form.description} onChange={change} placeholder="Add context, links, or acceptance criteria…" /></label>
        <div className="form-grid">
          <label className="field-label">Priority<select name="priority" value={form.priority} onChange={change}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label>
          <label className="field-label">Status<select name="status" value={form.status} onChange={change}><option value="pending">To do</option><option value="in-progress">In progress</option><option value="completed">Completed</option></select></label>
          <label className="field-label">Due date<input type="date" name="dueDate" value={form.dueDate} onChange={change} /></label>
          {user?.role === "admin" && <label className="field-label">Assign to<select name="assignedTo" value={form.assignedTo} onChange={change}><option value="">Unassigned</option>{team.map((member) => <option key={member._id} value={member._id}>{member.name}</option>)}</select></label>}
        </div>
        <div className="form-footer"><span>Created by you</span><button className="button button-primary" disabled={saving}><Save size={16} />{saving ? "Saving…" : id ? "Save changes" : "Create task"}</button></div>
      </form>
    </div>
  );
}
