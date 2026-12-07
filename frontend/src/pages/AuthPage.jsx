import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, Check, LockKeyhole, Sparkles, Zap } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

export default function AuthPage({ register = false }) {
  const { user, loading, signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!loading && user) return <Navigate to="/" replace />;

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (register) await signUp(form);
      else await signIn({ email: form.email, password: form.password });
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (requestError) {
      const message = requestError.response?.data?.message;
      if (message) setError(message);
      else if (requestError.request) setError("No response from the API. Confirm the backend is running on port 5000 and MongoDB is connected.");
      else setError("We couldn't process your request. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-story">
        <a className="brand auth-brand" href="/"><span className="brand-mark"><Zap size={19} fill="currentColor" /></span><span>pulseworks<span className="brand-ai">.ai</span></span></a>
        <div className="story-content">
          <div className="story-badge"><Sparkles size={14} /> YOUR TEAM, IN SYNC</div>
          <h1>Make good work<br /><span>flow together.</span></h1>
          <p>One calm place to plan, make progress, and bring your team's best ideas to life.</p>
          <div className="story-checks"><span><Check size={15} /> Know what matters today</span><span><Check size={15} /> Keep every teammate in the loop</span><span><Check size={15} /> Turn busywork into momentum</span></div>
        </div>
        <div className="story-foot"><span>Thoughtful work happens together.</span><span>© 2025 Pulseworks</span></div>
        <div className="story-orb story-orb-one" /><div className="story-orb story-orb-two" />
      </section>
      <section className="auth-main">
        <div className="auth-topline">{register ? "Already part of a workspace?" : "New to Pulseworks?"} <Link to={register ? "/login" : "/register"}>{register ? "Sign in" : "Create account"} <ArrowRight size={14} /></Link></div>
        <div className="auth-card">
          <div className="auth-icon"><LockKeyhole size={20} /></div>
          <p className="eyebrow">{register ? "GET STARTED" : "WELCOME BACK"}</p>
          <h2>{register ? "Create your account" : "Sign in to your workspace"}</h2>
          <p className="auth-description">{register ? "Bring your team together and make progress visible." : "Your team's next great idea is waiting."}</p>
          <form onSubmit={submit}>
            {error && <div className="form-error">{error}</div>}
            {register && <label className="field-label">Your name<input required minLength={2} maxLength={80} autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Alex Morgan" /></label>}
            <label className="field-label">Work email<input required type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@company.com" /></label>
            <label className="field-label">Password<input required type="password" minLength={register ? 8 : undefined} autoComplete={register ? "new-password" : "current-password"} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder={register ? "At least 8 characters" : "Enter your password"} /></label>
            <button className="button button-primary auth-submit" disabled={busy}>{busy ? "One moment…" : register ? "Create account" : "Sign in"} <ArrowRight size={16} /></button>
          </form>
          <div className="auth-secure"><span /><LockKeyhole size={13} /> Your workspace is private and secure</div>
        </div>
        <div className="auth-bottom">A little more focus. A lot more flow.</div>
      </section>
    </div>
  );
}
