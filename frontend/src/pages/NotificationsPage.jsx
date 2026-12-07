import { useEffect, useState } from "react";
import { Bell, Check, ClipboardList } from "lucide-react";
import { Link, useOutletContext } from "react-router-dom";
import api from "../services/api.js";

export default function NotificationsPage() {
  const socket = useOutletContext();
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => { api.get("/notifications").then(({ data }) => setItems(data.notifications)).catch((requestError) => setError(requestError.response?.data?.message || "Could not load notifications")); }, []);
  useEffect(() => {
    if (!socket) return undefined;
    const addNotification = (notification) => setItems((current) => current.some((item) => item._id === notification._id) ? current : [notification, ...current]);
    socket.on("notification:new", addNotification);
    return () => socket.off("notification:new", addNotification);
  }, [socket]);
  async function markRead(id) {
    try {
      const { data } = await api.patch(`/notifications/${id}/read`);
      setItems((current) => current.map((item) => item._id === id ? data.notification : item));
    } catch (requestError) { setError(requestError.response?.data?.message || "Could not update notification"); }
  }
  return <div><div className="page-heading"><div><p className="eyebrow">STAY IN THE LOOP</p><h1>Notifications</h1><p className="page-subtitle">The latest updates from your workspace.</p></div><span className="member-count"><Bell size={16} /> {items.filter((item) => !item.readAt).length} unread</span></div>
    {error && <div className="form-error">{error}</div>}
    <section className="panel notification-panel">{items.map((item) => <div className={`notification-row${item.readAt ? " read" : ""}`} key={item._id}><span className="notification-icon"><ClipboardList size={17} /></span><div className="notification-copy"><strong>{item.message}</strong><small>{new Date(item.createdAt).toLocaleString()}</small>{item.task && <Link to={`/tasks/${item.task._id}`}>Open task <span>→</span></Link>}</div>{!item.readAt && <button className="icon-button" title="Mark as read" onClick={() => markRead(item._id)}><Check size={16} /></button>}</div>)}{!items.length && <div className="empty-state"><div className="empty-icon"><Bell size={20} /></div><strong>You're all caught up</strong><span>New task updates will appear here.</span></div>}</section>
  </div>;
}
