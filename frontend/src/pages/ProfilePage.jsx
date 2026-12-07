import { useAuth } from "../context/AuthContext.jsx";
import { ShieldCheck, UserRound } from "lucide-react";

export default function ProfilePage() {
  const { user } = useAuth();
  return <div className="narrow-page"><div className="page-heading"><div><p className="eyebrow">YOUR SPACE</p><h1>My profile</h1><p className="page-subtitle">A little about you and your place in the team.</p></div></div>
    <section className="panel profile-panel"><div className="profile-hero"><span className="avatar avatar-large">{user.name.slice(0, 1).toUpperCase()}</span><div><h2>{user.name}</h2><span className="role-label"><ShieldCheck size={14} />{user.role}</span></div></div><div className="profile-details"><div><small>FULL NAME</small><strong>{user.name}</strong></div><div><small>EMAIL ADDRESS</small><strong>{user.email}</strong></div><div><small>WORKSPACE ROLE</small><strong className="capitalize">{user.role}</strong></div><div><small>MEMBER SINCE</small><strong>{new Date(user.createdAt).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })}</strong></div></div></section>
  </div>;
}
