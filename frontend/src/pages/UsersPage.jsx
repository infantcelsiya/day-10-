import { useEffect, useState } from "react";
import { Search, ShieldCheck, UserRound, Users } from "lucide-react";
import api from "../services/api.js";

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  async function load() {
    try { const { data } = await api.get("/users"); setUsers(data.users); }
    catch (requestError) { setError(requestError.response?.data?.message || "Could not load users"); }
  }
  useEffect(() => { load(); }, []);

  async function updateMember(id, changes) {
    try {
      const { data } = await api.patch(`/users/${id}`, changes);
      setUsers((current) => current.map((member) => member._id === id ? data.user : member));
    } catch (requestError) { setError(requestError.response?.data?.message || "Could not update member"); }
  }
  const visible = users.filter((member) => `${member.name} ${member.email}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <div>
      <div className="page-heading"><div><p className="eyebrow">PEOPLE MAKE THE WORK</p><h1>Team members</h1><p className="page-subtitle">Manage the people and permissions in your workspace.</p></div><div className="member-count"><Users size={17} /> {users.length} members</div></div>
      {error && <div className="form-error">{error}</div>}
      <section className="panel users-panel">
        <div className="task-toolbar"><label className="search-box"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a teammate…" /></label></div>
        <div className="user-table-head"><span>MEMBER</span><span>ROLE</span><span>STATUS</span><span>JOINED</span><span>ACCESS</span></div>
        {visible.map((member) => <div className="user-row" key={member._id}>
          <div className="user-cell"><span className="avatar">{member.name.slice(0, 1).toUpperCase()}</span><span><strong>{member.name}</strong><small>{member.email}</small></span></div>
          <span className={`role-label ${member.role}`}><ShieldCheck size={14} />{member.role}</span>
          <span className={`member-state ${member.isActive ? "active" : "inactive"}`}><i />{member.isActive ? "Active" : "Inactive"}</span>
          <span className="joined-date">{new Date(member.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</span>
          <div className="user-actions"><select aria-label={`Set ${member.name}'s role`} value={member.role} onChange={(event) => updateMember(member._id, { role: event.target.value })}><option value="member">Member</option><option value="admin">Admin</option></select><button className={`status-toggle ${member.isActive ? "" : "is-off"}`} onClick={() => updateMember(member._id, { isActive: !member.isActive })}>{member.isActive ? "Deactivate" : "Activate"}</button></div>
        </div>)}
        {!visible.length && <div className="empty-state"><div className="empty-icon"><UserRound size={21} /></div><strong>No teammates found</strong><span>Try another name or email.</span></div>}
      </section>
    </div>
  );
}
