import React, { useEffect, useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Package, Activity, AlertTriangle, TrendingUp, Search, Sliders,
  Bell, Shield, CheckSquare, ArrowUpCircle, Clock, Link2, Users, AlertOctagon,
  Star, Wifi, Route, BarChart2, FileText, Menu, User, X, Database,
  ChevronDown, Snowflake,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import api from '../utils/api';
import { roleAccess } from '../utils/roleAccess';

const navItems = [
  { section: 'MAIN', items: [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Shipments', path: '/shipments', icon: Package },
    { label: 'Live Monitoring', path: '/monitoring', icon: Activity },
  ]},
  { section: 'AI INTELLIGENCE', items: [
    { label: 'Anomaly Detection', path: '/ai/anomalies', icon: AlertTriangle },
    { label: 'Risk Prediction', path: '/ai/risk', icon: TrendingUp },
    { label: 'Root Cause Analysis', path: '/ai/root-cause', icon: Search },
    { label: 'What-if Simulator', path: '/ai/what-if', icon: Sliders },
    { label: 'Dataset Intelligence', path: '/ai/datasets', icon: Database },
  ]},
  { section: 'RESPONSE', items: [
    { label: 'Smart Alerts', path: '/alerts', icon: Bell },
    { label: 'Rescue Mode', path: '/rescue', icon: Shield },
    { label: 'Actions', path: '/actions', icon: CheckSquare },
    { label: 'Escalation', path: '/escalation', icon: ArrowUpCircle },
  ]},
  { section: 'EVIDENCE', items: [
    { label: 'Shipment Timeline', path: '/timeline', icon: Clock },
    { label: 'Chain of Evidence', path: '/evidence', icon: Link2 },
    { label: 'Handover', path: '/handover', icon: Users },
  ]},
  { section: 'INCIDENTS & LOSS', items: [
    { label: 'Incidents', path: '/incidents', icon: AlertOctagon },
  ]},
  { section: 'ADVANCED', items: [
    { label: 'Protection Score', path: '/protection-score', icon: Star },
    { label: 'Sensor Trust', path: '/sensor-trust', icon: Wifi },
    { label: 'Multi-modal', path: '/multimodal', icon: Route },
  ]},
  { section: 'REPORTS', items: [
    { label: 'Analytics', path: '/analytics', icon: BarChart2 },
    { label: 'Reports', path: '/reports', icon: FileText },
  ]},
  { section: 'ACCOUNT', items: [
    { label: 'My Profile', path: '/profile', icon: User },
  ]},
];

const sectionAccents: Record<string, { dot: string; icon: string; active: string }> = {
  MAIN: { dot: 'bg-cyan-600', icon: 'border-cyan-100 bg-cyan-50 text-cyan-800', active: 'bg-cyan-50 text-cyan-900' },
  'AI INTELLIGENCE': { dot: 'bg-indigo-600', icon: 'border-indigo-100 bg-indigo-50 text-indigo-800', active: 'bg-indigo-50 text-indigo-900' },
  RESPONSE: { dot: 'bg-rose-600', icon: 'border-rose-100 bg-rose-50 text-rose-800', active: 'bg-rose-50 text-rose-900' },
  EVIDENCE: { dot: 'bg-emerald-600', icon: 'border-emerald-100 bg-emerald-50 text-emerald-800', active: 'bg-emerald-50 text-emerald-900' },
  'INCIDENTS & LOSS': { dot: 'bg-amber-600', icon: 'border-amber-100 bg-amber-50 text-amber-800', active: 'bg-amber-50 text-amber-900' },
  ADVANCED: { dot: 'bg-violet-600', icon: 'border-violet-100 bg-violet-50 text-violet-800', active: 'bg-violet-50 text-violet-900' },
  REPORTS: { dot: 'bg-sky-600', icon: 'border-sky-100 bg-sky-50 text-sky-800', active: 'bg-sky-50 text-sky-900' },
  ACCOUNT: { dot: 'bg-slate-500', icon: 'border-slate-200 bg-slate-50 text-slate-700', active: 'bg-slate-100 text-slate-900' },
};

function getInitials(name: string) {
  return (name || 'User').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
}

export default function AppLayout() {
  const [notifOpen, setNotifOpen] = useState(false);
  const [featuresOpen, setFeaturesOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('ALL');
  const [notifications, setNotifications] = useState<any[]>([]);
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const unreadCount = notifications.filter(item => !['resolved', 'dismissed'].includes(item.status)).length;
  const allowedSections = new Set(roleAccess(user));
  const visibleNavItems = navItems.map(group => ({
    ...group,
    items: group.items.filter(item => {
      if (item.path === '/profile') return true;
      const permission = item.path.startsWith('/ai/') ? 'ai'
        : item.path === '/shipments' || item.path === '/monitoring' ? (item.path === '/monitoring' ? 'monitoring' : 'shipments')
        : item.path === '/alerts' ? 'alerts'
        : ['/rescue', '/actions', '/escalation'].includes(item.path) ? 'response'
        : ['/timeline', '/evidence', '/handover'].includes(item.path) ? 'evidence'
        : item.path === '/incidents' ? 'incidents'
        : ['/protection-score', '/sensor-trust', '/multimodal'].includes(item.path) ? 'advanced'
        : ['/analytics', '/reports'].includes(item.path) ? 'reports' : 'dashboard';
      return allowedSections.has('*') || allowedSections.has(permission);
    }),
  })).filter(group => group.items.length > 0);

  const refreshAlerts = async () => {
    try {
      const response = await api.get('/alerts', { params: { limit: 10 } });
      setNotifications(Array.isArray(response.data?.data) ? response.data.data : []);
    } catch { setNotifications([]); }
  };

  useEffect(() => {
    refreshAlerts();
    const interval = window.setInterval(refreshAlerts, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  const openNotification = (_item: any) => {
    setNotifOpen(false);
    navigate('/alerts');
  };


  return (
    <div className="flex h-screen bg-transparent">

      <main className="flex h-screen min-w-0 flex-1 flex-col overflow-hidden">
        <header className="workspace-header relative z-50 flex min-h-[68px] shrink-0 items-center justify-between border-b border-slate-700 bg-[#102a43] px-4 text-slate-100 md:px-7">
          <div className="flex items-center gap-3">
            <button className="md:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg" onClick={() => { if (!featuresOpen && location.pathname !== '/dashboard') navigate('/dashboard'); if (!featuresOpen) setActiveSection('ALL'); setFeaturesOpen(o => !o); }}>
              <Menu size={22} />
            </button>
            <Link to="/dashboard" className="hidden items-center gap-3 font-bold tracking-[0.2em] text-white md:flex">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-300/20 bg-[#087f8c] text-white"><Snowflake size={20} strokeWidth={1.8} /></span>
              <span className="text-[15px] tracking-[0.14em]">CHILLNET<small className="mt-0.5 block text-[9px] font-semibold tracking-[0.19em] text-cyan-100/65">COLD CHAIN OPERATIONS</small></span>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => { setNotifOpen(o => !o); refreshAlerts(); }}
                className="relative rounded-lg p-2 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
              >
                <Bell size={20} />
                {unreadCount > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full border-2 border-white bg-rose-600 px-1 text-[9px] font-bold text-white">{unreadCount > 9 ? '9+' : unreadCount}</span>}
              </button>

              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
                      <h3 className="font-semibold text-slate-900">Notifications</h3>
                      <button onClick={() => setNotifOpen(false)} className="text-slate-400 hover:text-slate-600">
                        <X size={16} />
                      </button>
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {notifications.map(n => (
                        <button type="button" key={n.id} onClick={() => openNotification(n)} className={`block w-full border-b border-slate-100 px-4 py-3 text-left transition-colors hover:bg-slate-50 ${!['resolved', 'dismissed'].includes(n.status) ? 'bg-cold-50/50' : ''}`}>
                          <div className="flex items-start gap-2">
                            {!['resolved', 'dismissed'].includes(n.status) && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-rose-500"></span>}
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-medium text-slate-900">{n.title || n.alert_type || 'Shipment alert'}</div>
                              <div className="mt-0.5 text-xs text-slate-500">{n.shipment_code || 'Shipment'} · {n.severity || 'medium'} · {n.status || 'new'}</div>
                              <div className="mt-1 text-[10px] text-slate-400">{n.description || 'Open Smart Alerts to review this alert.'}</div>
                              <div className="mt-1 text-[10px] text-slate-400">{n.triggered_at || n.created_at ? new Date(n.triggered_at || n.created_at).toLocaleString() : 'Recently'}</div>
                            </div>
                          </div>
                        </button>
                      ))}
                      {!notifications.length && <div className="px-4 py-10 text-center"><Bell className="mx-auto text-slate-300" size={22}/><p className="mt-2 text-sm font-medium text-slate-700">No active alerts</p><p className="mt-1 text-xs text-slate-500">New shipment alerts will appear here when attention is needed.</p></div>}
                    </div>
                    <Link to="/alerts" onClick={() => setNotifOpen(false)} className="block text-center text-sm font-medium text-cold-600 py-2.5 hover:bg-cold-50 transition-colors">
                      View all alerts
                    </Link>
                  </div>
                </>
              )}
            </div>

            {/* User avatar + role */}
            <div className="ml-1 flex items-center gap-2.5 border-l border-slate-600 pl-3">
              <Link to="/profile" className="flex h-9 w-9 items-center justify-center rounded-full border border-cyan-200/20 bg-[#087f8c] text-sm font-semibold text-white" title="My Profile">
                {getInitials(user?.full_name || 'User')}
              </Link>
              <div className="hidden sm:block">
                <Link to="/profile" className="text-sm font-semibold leading-tight text-white hover:text-cyan-100">{user?.full_name || 'User'}</Link>
                <span className="mt-0.5 inline-flex items-center rounded-md border border-cyan-300/20 bg-cyan-300/10 px-2 py-0.5 text-[10px] font-medium text-cyan-100">
                  {user?.role_name || 'Member'}
                </span>
              </div>
            </div>
          </div>
        </header>

        <nav className="relative z-30 shrink-0 border-b border-[#28546d] bg-[#173b57] px-4 md:px-7">
          <div className="flex items-center gap-2 overflow-x-auto py-2">
            <button onClick={() => { if (!featuresOpen && location.pathname !== '/dashboard') navigate('/dashboard'); if (!featuresOpen) setActiveSection('ALL'); setFeaturesOpen(o => !o); }} className={`flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${featuresOpen ? 'bg-[#087f8c] text-white' : 'bg-white/10 text-slate-100 hover:bg-white/15'}`}>
              <Menu size={17} /> All Features <ChevronDown size={15} className={`transition-transform ${featuresOpen ? 'rotate-180' : ''}`} />
            </button>
            {visibleNavItems.map(group => <button key={group.section} onClick={() => { if (location.pathname !== '/dashboard') navigate('/dashboard'); setActiveSection(group.section); setFeaturesOpen(true); }} className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold tracking-wide transition-colors hover:bg-white/10 ${activeSection === group.section ? sectionAccents[group.section].active : 'text-slate-300'}`}>{group.section}</button>)}
          </div>
          {featuresOpen && <div className="workspace-menu max-h-[58vh] overflow-y-auto rounded-b-xl border-t border-slate-100 bg-white px-4 py-5 md:px-7">
            <div className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
              {visibleNavItems.filter(group => activeSection === 'ALL' || group.section === activeSection).map(group => { const accent = sectionAccents[group.section]; return <section key={group.section}><div className="mb-2 flex items-center gap-2"><span className={`h-1.5 w-1.5 rounded-full ${accent.dot}`}/><h3 className="text-[10px] font-bold tracking-[0.16em] text-slate-400">{group.section}</h3></div><div className="space-y-1">{group.items.map(item => { const Icon = item.icon; const active = location.pathname === item.path; return <Link key={item.path} to={item.path} onClick={() => setFeaturesOpen(false)} className={`flex items-center gap-3 rounded-lg px-2.5 py-2 transition-colors hover:bg-slate-50 ${active ? accent.active : 'text-slate-700'}`}><span className={`rounded-lg border p-2 ${active ? accent.icon : 'border-slate-200 bg-white text-slate-500'}`}><Icon size={17} strokeWidth={1.8}/></span><span className="text-sm font-medium">{item.label}</span></Link>; })}</div></section>; })}
            </div>
          </div>}
        </nav>

        <div className="workspace-content min-w-0 flex-1 overflow-y-auto bg-transparent">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
