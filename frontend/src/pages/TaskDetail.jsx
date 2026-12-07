import { useEffect, useState } from "react";
import { ArrowLeft, CalendarDays, FileText, Pencil, Sparkles, Trash2, UploadCloud, UserRound } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function TaskDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [task, setTask] = useState(null);
  const [summary, setSummary] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function loadTask() {
    try {
      const { data } = await api.get(`/tasks/${id}`);
      setTask(data.task);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load this task");
    }
  }
  useEffect(() => { loadTask(); }, [id]);

  async function updateStatus(event) {
    try {
      const { data } = await api.patch(`/tasks/${id}`, { status: event.target.value });
      setTask(data.task);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not update task status");
    }
  }

  async function createSummary() {
    setBusy(true); setError("");
    try {
      const { data } = await api.post(`/tasks/${id}/summary`);
      setSummary(data.summary);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not generate summary");
    } finally { setBusy(false); }
  }

  async function uploadFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const body = new FormData();
    body.append("file", file);
    setBusy(true); setError("");
    try {
      const { data } = await api.post(`/tasks/${id}/attachment`, body);
      setTask(data.task);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not upload attachment");
    } finally { setBusy(false); event.target.value = ""; }
  }

  async function deleteTask() {
    if (!window.confirm("Delete this task? This action cannot be undone.")) return;
    try { await api.delete(`/tasks/${id}`); navigate("/tasks"); }
    catch (requestError) { setError(requestError.response?.data?.message || "Could not delete task"); }
  }

  if (!task) return <div>{error ? <div className="form-error">{error}</div> : <div className="loading-inline"><span className="spinner" /> Loading task…</div>}</div>;
  const canEdit = user.role === "admin" || task.createdBy?._id === user._id || task.assignedTo?._id === user._id;

  return (
    <div className="narrow-page">
      <Link className="back-link" to="/tasks"><ArrowLeft size={16} /> All tasks</Link>
      {error && <div className="form-error">{error}</div>}
      <div className="detail-heading"><div><p className="eyebrow">TASK DETAILS</p><h1>{task.title}</h1><p className="page-subtitle">Created by {task.createdBy?.name || "a teammate"} · Updated {new Date(task.updatedAt).toLocaleDateString()}</p></div><div className="detail-actions">{canEdit && <Link className="button button-secondary" to={`/tasks/${id}/edit`}><Pencil size={15} /> Edit</Link>}{user.role === "admin" && <button className="icon-button danger-icon" title="Delete task" onClick={deleteTask}><Trash2 size={17} /></button>}</div></div>
      <section className="panel detail-panel">
        <div className="detail-badges"><span className={`priority-pill priority-${task.priority}`}>{task.priority} priority</span><select className={`status-select pill-${task.status}`} value={task.status} onChange={updateStatus}><option value="pending">To do</option><option value="in-progress">In progress</option><option value="completed">Completed</option></select></div>
        <h3 className="detail-section-title">Description</h3><p className="detail-description">{task.description || "No description has been added."}</p>
        <div className="detail-meta-grid"><div className="detail-meta"><CalendarDays size={16} /><span><small>Due date</small><strong>{task.dueDate ? new Date(task.dueDate).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" }) : "Not set"}</strong></span></div><div className="detail-meta"><UserRound size={16} /><span><small>Assigned to</small><strong>{task.assignedTo?.name || "Unassigned"}</strong></span></div></div>
        <div className="detail-section">
          <div className="section-title-row"><div><h3 className="detail-section-title">Attachments</h3><p className="detail-hint">PDF or image, up to 5 MB</p></div><label className="button button-secondary upload-button"><UploadCloud size={15} /> Upload<input type="file" accept=".jpg,.jpeg,.png,.webp,.pdf" onChange={uploadFile} disabled={busy || !canEdit} /></label></div>
          {task.attachment?.url ? <a className="attachment-link" href={task.attachment.url} target="_blank" rel="noreferrer"><FileText size={17} /><span>{task.attachment.name || "Task attachment"}</span><small>Open file ↗</small></a> : <div className="attachment-empty">No attachments yet</div>}
        </div>
        <div className="detail-section ai-section">
          <div className="section-title-row"><div><h3 className="detail-section-title"><Sparkles size={17} /> AI task summary</h3><p className="detail-hint">A quick brief, ready when you need it.</p></div><button className="button button-ai" onClick={createSummary} disabled={busy || !task.description}>{busy ? "Working…" : "Generate summary"}</button></div>
          {summary && <div className="summary-output">{summary}</div>}
        </div>
      </section>
    </div>
  );
}
