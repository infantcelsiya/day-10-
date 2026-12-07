import { Bell, LockKeyhole, ShieldCheck } from "lucide-react";

export default function SettingsPage() {
  return <div className="narrow-page"><div className="page-heading"><div><p className="eyebrow">MAKE IT YOURS</p><h1>Settings</h1><p className="page-subtitle">Your workspace preferences and account security.</p></div></div>
    <section className="panel settings-panel"><div className="settings-row"><span className="settings-icon"><Bell size={17} /></span><div><strong>Workspace notifications</strong><small>Task assignment updates are delivered in-app and in real time.</small></div><span className="setting-status">On</span></div><div className="settings-row"><span className="settings-icon"><LockKeyhole size={17} /></span><div><strong>Secure sign-in</strong><small>Your session is protected with an HttpOnly authentication cookie.</small></div><span className="setting-status">Protected</span></div><div className="settings-row"><span className="settings-icon"><ShieldCheck size={17} /></span><div><strong>Role-based access</strong><small>Workspace permissions are checked by the server for every protected action.</small></div><span className="setting-status">Enabled</span></div><div className="settings-note">For security, account email and password changes are managed by your workspace administrator.</div></section>
  </div>;
}
