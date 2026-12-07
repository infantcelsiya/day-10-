import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Activity, Bell, CheckSquare, ChevronDown, LayoutDashboard, LogOut, MessageCircle, Settings, ShieldCheck, Users, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useAuth } from "../context/AuthContext.jsx";
import { apiOrigin } from "../services/api.js";

const linkClass = ({ isActive }) => `nav-link${isActive ? " nav-link-active" : ""}`;

export default function AppLayout() {
  const { user, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [socket, setSocket] = useState(null);
  const [notice, setNotice] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const connection = io(apiOrigin, { withCredentials: true });
    let timeout;
    connection.on("notification:new", (notification) => {
      setNotice(notification.message);
      clearTimeout(timeout);
      timeout = setTimeout(() => setNotice(""), 4500);
    });
    setSocket(connection);
    return () => {
      clearTimeout(timeout);
      connection.disconnect();
    };
  }, []);

  async function handleSignOut() {
    await signOut();
    navigate("/login");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="/">
          <span className="brand-mark"><Zap size={19} fill="currentColor" /></span>
          <span>pulseworks<span className="brand-ai">.ai</span></span>
        </a>
        <div className="workspace-picker">
          <div className="workspace-icon">P</div>
          <div className="workspace-copy"><strong>Product team</strong><span>Free workspace</span></div>
          <ChevronDown size={15} />
        </div>
        <p className="nav-heading">WORKSPACE</p>
        <nav className="side-nav">
          <NavLink to="/" end className={linkClass}><LayoutDashboard size={17} /> Overview</NavLink>
          <NavLink to="/tasks" className={linkClass}><CheckSquare size={17} /> My tasks</NavLink>
          <NavLink to="/notifications" className={linkClass}><Bell size={17} /> Notifications</NavLink>
          <NavLink to="/chat" className={linkClass}><MessageCircle size={17} /> Messages</NavLink>
          {user?.role === "admin" && <NavLink to="/users" className={linkClass}><Users size={17} /> Team members</NavLink>}
        </nav>
        <p className="nav-heading nav-heading-lower">PREFERENCES</p>
        <nav className="side-nav">
          <NavLink to="/profile" className={linkClass}><ShieldCheck size={17} /> My profile</NavLink>
          <NavLink to="/settings" className={linkClass}><Settings size={17} /> Settings</NavLink>
        </nav>
        <div className="sidebar-bottom">
          <div className="plan-card">
            <div className="plan-icon"><Activity size={17} /></div>
            <strong>Make work flow</strong>
            <span>Your team workspace is ready. Keep everyone moving forward.</span>
            <div className="plan-meter"><i /></div>
            <small>Workspace active</small>
          </div>
          <button className="profile-switch" onClick={() => setMenuOpen((open) => !open)}>
            <span className="avatar">{user?.name?.slice(0, 1).toUpperCase()}</span>
            <span className="profile-switch-copy"><strong>{user?.name}</strong><small>{user?.role}</small></span>
            <ChevronDown size={15} />
          </button>
          {menuOpen && <button className="signout-menu" onClick={handleSignOut}><LogOut size={15} /> Sign out</button>}
        </div>
      </aside>
      <main className="main-panel">
        <header className="topbar">
          <div className="breadcrumb">Workspace <span>/</span> <strong>{locationTitle()}</strong></div>
          <div className="topbar-right">
            <span className="online-indicator"><i /> All systems operational</span>
            <span className="topbar-divider" />
            <span className="avatar avatar-small">{user?.name?.slice(0, 1).toUpperCase()}</span>
          </div>
        </header>
        <div className="page-content">{notice && <div className="live-toast"><Bell size={15} />{notice}</div>}<Outlet context={socket} /></div>
      </main>
    </div>
  );
}

function locationTitle() {
  const path = window.location.pathname;
  if (path.startsWith("/tasks")) return "Tasks";
  if (path === "/users") return "Team members";
  if (path === "/chat") return "Messages";
  if (path === "/notifications") return "Notifications";
  if (path === "/profile") return "My profile";
  if (path === "/settings") return "Settings";
  return "Overview";
}
