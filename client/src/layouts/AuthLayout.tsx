import { Activity, CircleCheck, Eye, House, ShieldCheck, Snowflake, Thermometer } from 'lucide-react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import './AuthLayout.css';

const workflow = [
  { label: 'Monitor', icon: Thermometer },
  { label: 'Detect', icon: Activity },
  { label: 'Predict', icon: Eye },
  { label: 'Rescue', icon: ShieldCheck },
  { label: 'Recover', icon: CircleCheck },
];

export const AuthLayout = () => {
  const location = useLocation();
  const isRegister = location.pathname === '/register';

  return (
    <div className="auth-shell">
      <section className="auth-visual">
        <div className="auth-visual-content">
          <Link to="/" className="auth-brand"><span className="auth-brand-mark"><Snowflake size={24} /></span><span><strong>CHILLNET</strong><small>Cold Chain Intelligence Platform</small></span></Link>
          <div className="auth-topline"><span>Smarter Logistics</span><span>|</span><span>Safer Shipments</span><span>|</span><span>A Healthier Tomorrow</span></div>
          <div className="auth-hero-copy">
            <h1>{isRegister ? <>Join CHILLNET<br /><em>Smarter Cold Chain.</em><br />Safer Tomorrow.</> : <>Protect Every Shipment.<br /><em>Predict Every Risk.</em><br />Prove Every Event.</>}</h1>
            <p>{isRegister ? 'Create your account and be a part of a smarter, safer and more connected cold-chain ecosystem. Monitor, track, manage and protect temperature-sensitive shipments with AI-powered intelligence.' : 'CHILLNET is an intelligent cold-chain shipment protection platform that monitors shipment conditions, detects anomalies, predicts risk, enables rescue actions, tracks recovery and maintains a digital chain of evidence.'}</p>
            <div className="auth-workflow">{workflow.map(({ label, icon: Icon }) => <span className="auth-workflow-item" key={label}><Icon />{label}</span>)}</div>
          </div>
          <div className="auth-preview"><div><span className="auth-preview-title">Live Shipment Preview · <b>DEMO TELEMETRY</b></span><strong>CHL-10482</strong><small>Vaccines&nbsp; | &nbsp;Mumbai → Pune</small></div><div className="auth-preview-metrics"><span><Thermometer /><b>5.4°C</b>Temperature</span><span><ShieldCheck /><b>94</b>Protection Score</span><span><Eye /><b>Live</b>GPS Tracking</span></div></div>
        </div>
      </section>
      <section className="auth-panel">
        <div className="auth-panel-top"><Link className="auth-home-link" to="/"><House size={14} /> Back to Home</Link><span>{isRegister ? <>Already have an account? <Link to="/login">Login →</Link></> : <>Don't have an account? <Link to="/register">Create Account →</Link></>}</span></div>
        <div className="auth-card"><div className="auth-tabs"><Link className={!isRegister ? 'active' : ''} to="/login">Login</Link><Link className={isRegister ? 'active' : ''} to="/register">Register</Link></div><div className="auth-logo-center"><Link to="/" className="auth-brand"><span className="auth-brand-mark"><Snowflake size={24} /></span><span><strong>CHILLNET</strong><small>Cold Chain Intelligence Platform</small></span></Link></div><Outlet /></div>
      </section>
    </div>
  );
};
