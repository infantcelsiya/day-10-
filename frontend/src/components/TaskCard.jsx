import { CalendarDays, ChevronRight, Circle } from "lucide-react";
import { Link } from "react-router-dom";

const statusNames = { pending: "To do", "in-progress": "In progress", completed: "Completed" };

export default function TaskCard({ task, compact = false }) {
  const due = task.dueDate ? new Date(task.dueDate) : null;
  return (
    <Link to={`/tasks/${task._id}`} className={`task-row${compact ? " task-row-compact" : ""}`}>
      <span className={`task-status-dot status-${task.status}`}><Circle size={13} /></span>
      <span className="task-main">
        <strong>{task.title}</strong>
        {!compact && <small>{task.description || "No description added"}</small>}
      </span>
      <span className={`priority-pill priority-${task.priority}`}>{task.priority}</span>
      <span className={`status-pill pill-${task.status}`}>{statusNames[task.status]}</span>
      {due && <span className="task-due"><CalendarDays size={13} />{due.toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span>}
      {!due && <span className="task-due muted">No due date</span>}
      <ChevronRight className="task-chevron" size={16} />
    </Link>
  );
}
