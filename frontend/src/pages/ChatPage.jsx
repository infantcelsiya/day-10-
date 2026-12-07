import { useEffect, useRef, useState } from "react";
import { MessageCircle, Send, Users } from "lucide-react";
import { useOutletContext } from "react-router-dom";
import api from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";

export default function ChatPage() {
  const { user } = useAuth();
  const socket = useOutletContext();
  const [team, setTeam] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState(() => new Set());
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    api.get("/team").then(({ data }) => {
      setTeam(data.users);
      if (data.users.length) setSelected(data.users[0]);
    }).catch((requestError) => setError(requestError.response?.data?.message || "Could not load team members"));
  }, []);

  useEffect(() => {
    if (!socket) return undefined;
    socket.on("message:new", (message) => setMessages((current) => current.some((item) => item._id === message._id) ? current : [...current, message]));
    socket.on("connect_error", () => setError("Live messaging is unavailable. Check your connection and sign in again."));
    socket.on("presence:initial", (userIds) => setOnlineUsers(new Set(userIds)));
    socket.on("presence:update", ({ userId, online }) => setOnlineUsers((current) => {
      const next = new Set(current);
      if (online) next.add(userId);
      else next.delete(userId);
      return next;
    }));
    return () => {
      socket.off("message:new");
      socket.off("connect_error");
      socket.off("presence:initial");
      socket.off("presence:update");
    };
  }, [socket]);

  useEffect(() => {
    if (!selected) return;
    api.get(`/messages/${selected._id}`).then(({ data }) => setMessages(data.messages))
      .catch((requestError) => setError(requestError.response?.data?.message || "Could not load messages"));
  }, [selected]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  function send(event) {
    event.preventDefault();
    if (!text.trim() || !selected) return;
    socket?.emit("message:send", { recipientId: selected._id, body: text.trim() }, (result) => {
      if (result?.error) setError(result.error);
      else { setError(""); setText(""); }
    });
  }

  return (
    <div>
      <div className="page-heading"><div><p className="eyebrow">BETTER TOGETHER</p><h1>Messages</h1><p className="page-subtitle">A quick note can keep great work moving.</p></div><div className="member-count"><span className="live-dot" /> Live chat</div></div>
      {error && <div className="form-error">{error}</div>}
      <section className="panel chat-panel">
        <aside className="chat-people"><div className="chat-people-heading"><strong>Team</strong><span>{team.length}</span></div>{team.map((member) => <button key={member._id} className={`chat-person${selected?._id === member._id ? " selected" : ""}`} onClick={() => setSelected(member)}><span className="avatar">{member.name.slice(0, 1).toUpperCase()}</span><span><strong>{member.name}</strong><small>{member.role} · {onlineUsers.has(member._id) ? "online" : "offline"}</small></span>{onlineUsers.has(member._id) && <i className="online-dot" />}</button>)}{!team.length && <div className="chat-empty"><Users size={18} /><span>No teammates yet</span></div>}</aside>
        <div className="chat-conversation">
          {selected ? <><div className="chat-header"><span className="avatar">{selected.name.slice(0, 1).toUpperCase()}</span><span><strong>{selected.name}</strong><small>Workspace teammate</small></span></div>
          <div className="message-list">{messages.map((message) => {
            const own = (typeof message.sender === "string" ? message.sender : message.sender?._id) === user._id;
            return <div className={`message-line${own ? " own" : ""}`} key={message._id}><div className="message-bubble">{message.body}<small>{new Date(message.createdAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</small></div></div>;
          })}{messages.length === 0 && <div className="conversation-empty"><div className="empty-icon"><MessageCircle size={20} /></div><strong>Start a conversation</strong><span>Say hello to {selected.name.split(" ")[0]}.</span></div>}<div ref={bottomRef} /></div>
          <form className="message-composer" onSubmit={send}><input value={text} onChange={(event) => setText(event.target.value)} maxLength={2000} placeholder={`Message ${selected.name.split(" ")[0]}…`} /><button className="button button-primary" disabled={!text.trim()} aria-label="Send message"><Send size={16} /></button></form></> : <div className="conversation-empty"><div className="empty-icon"><MessageCircle size={20} /></div><strong>Your team chat lives here</strong><span>Invite teammates to start a conversation.</span></div>}
        </div>
      </section>
    </div>
  );
}
