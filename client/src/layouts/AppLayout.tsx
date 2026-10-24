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
  MAIN: { dot: 'bg-blue-600', icon: 'border-blue-100 bg-blue-50 text-blue-700', active: 'bg-blue-50 text-blue-900' },
  'AI INTELLIGENCE': { dot: 'bg-indigo-600', icon: 'border-indigo-100 bg-indigo-50 text-indigo-800', active: 'bg-indigo-50 text-indigo-900' },
  RESPONSE: { dot: 'bg-blue-600', icon: 'border-blue-100 bg-blue-50 text-blue-700', active: 'bg-blue-50 text-blue-900' },
  EVIDENCE: { dot: 'bg-teal-600', icon: 'border-teal-100 bg-teal-50 text-teal-800', active: 'bg-teal-50 text-teal-900' },
  'INCIDENTS & LOSS': { dot: 'bg-amber-600', icon: 'border-amber-100 bg-amber-50 text-amber-800', active: 'bg-amber-50 text-amber-900' },
  ADVANCED: { dot: 'bg-violet-600', icon: 'border-violet-100 bg-violet-50 text-violet-800', active: 'bg-violet-50 text-violet-900' },
  REPORTS: { dot: 'bg-blue-600', icon: 'border-blue-100 bg-blue-50 text-blue-700', active: 'bg-blue-50 text-blue-900' },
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
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationsError, setNotificationsError] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const unreadCount = notifications.filter(item => !['resolved', 'dismissed'].includes(String(item.status || '').toLowerCase())).length;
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
  const currentSection = visibleNavItems.find(group => group.items.some(item => location.pathname === item.path || (item.path !== '/dashboard' && location.pathname.startsWith(`${item.path}/`))))?.section;

  const refreshAlerts = async () => {
    setNotificationsLoading(true);
    setNotificationsError(false);
    try {
      // Read enough recent alerts for the bell count to remain useful during busy shifts.
      const response = await api.get('/alerts', { params: { limit: 50 } });
      setNotifications(Array.isArray(response.data?.data) ? response.data.data : []);
    } catch {
      setNotificationsError(true);
    } finally {
      setNotificationsLoading(false);
    }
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
        <header className="workspace-header relative z-50 flex min-h-[68px] shrink-0 items-center justify-between border-b border-blue-100/80 bg-white px-4 text-slate-700 md:px-7">
          <div className="flex items-center gap-3">
            <button className="md:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg" onClick={() => { if (!featuresOpen && location.pathname !== '/dashboard') navigate('/dashboard'); if (!featuresOpen) setActiveSection('ALL'); setFeaturesOpen(o => !o); }}>
              <Menu size={22} />
            </button>
            <Link to="/dashboard" className="workspace-brand hidden items-center gap-3 font-bold tracking-[0.2em] text-slate-900 md:flex">
              <span className="workspace-brand-mark flex h-10 w-10 items-center justify-center rounded-xl text-white"><Snowflake size={21} strokeWidth={1.8} /></span>
              <span className="text-[15px] tracking-[0.14em]">CHILLNET<small className="mt-0.5 block text-[9px] font-semibold tracking-[0.19em] text-slate-500">COLD CHAIN OPERATIONS</small></span>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => { setNotifOpen(o => !o); refreshAlerts(); }}
                className="relative rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                aria-label={unreadCount ? `Notifications, ${unreadCount} active alerts` : 'Notifications'}
                aria-expanded={notifOpen}
              >
                <Bell size={20} />
                {unreadCount > 0 && <span aria-hidden="true" className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white bg-rose-600 px-1 text-[9px] font-bold leading-none text-white shadow-sm">{unreadCount > 99 ? '99+' : unreadCount}</span>}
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
                      {notificationsLoading && <div className="px-4 py-5 text-center text-xs text-slate-500">Checking shipment alerts…</div>}
                      {notificationsError && <div role="status" className="px-4 py-5 text-center text-xs text-rose-700">Alerts could not be loaded. Check your connection and try again.</div>}
                      {notifications.map(n => (
                        <button type="button" key={n.id} onClick={() => openNotification(n)} className={`block w-full border-b border-slate-100 px-4 py-3 text-left transition-colors hover:bg-slate-50 ${!['resolved', 'dismissed'].includes(String(n.status || '').toLowerCase()) ? 'bg-blue-50/60' : ''}`}>
                          <div className="flex items-start gap-2">
                            {!['resolved', 'dismissed'].includes(String(n.status || '').toLowerCase()) && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-rose-500"></span>}
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-medium text-slate-900">{n.title || n.alert_type || 'Shipment alert'}</div>
                              <div className="mt-0.5 text-xs text-slate-500">{n.shipment_code || 'Shipment'} · {n.severity || 'medium'} · {n.status || 'new'}</div>
                              <div className="mt-1 text-[10px] text-slate-400">{n.description || 'Open Smart Alerts to review this alert.'}</div>
                              <div className="mt-1 text-[10px] text-slate-400">{n.triggered_at || n.created_at ? new Date(n.triggered_at || n.created_at).toLocaleString() : 'Recently'}</div>
                            </div>
                          </div>
                        </button>
                      ))}
                      {!notificationsLoading && !notificationsError && !notifications.length && <div className="px-4 py-10 text-center"><Bell className="mx-auto text-slate-300" size={22}/><p className="mt-2 text-sm font-medium text-slate-700">No shipment alerts yet</p><p className="mt-1 text-xs text-slate-500">New temperature and route alerts will appear here when detected.</p></div>}
                    </div>
                    <Link to="/alerts" onClick={() => setNotifOpen(false)} className="block text-center text-sm font-medium text-cold-600 py-2.5 hover:bg-cold-50 transition-colors">
                      View all alerts
                    </Link>
                  </div>
                </>
              )}
            </div>

            {/* User avatar + role */}
            <div className="ml-1 flex items-center gap-2.5 border-l border-slate-200 pl-3">
              <Link to="/profile" className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-sm font-semibold text-white" title="My Profile">
                {getInitials(user?.full_name || 'User')}
              </Link>
              <div className="hidden min-w-0 flex-col items-start sm:flex">
                <Link to="/profile" className="text-sm font-semibold leading-tight text-slate-900 hover:text-blue-700">{user?.full_name || 'User'}</Link>
                <span className="mt-0.5 inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                  {user?.role_name || 'Member'}
                </span>
              </div>
            </div>
          </div>
        </header>

        <nav className="workspace-nav relative z-30 shrink-0 border-b border-slate-200 bg-white px-4 md:px-7">
          <div className="flex items-center gap-2 overflow-x-auto py-2">
            <button onClick={() => { if (!featuresOpen && location.pathname !== '/dashboard') navigate('/dashboard'); if (!featuresOpen) setActiveSection('ALL'); setFeaturesOpen(o => !o); }} className={`all-features-trigger flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${featuresOpen ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
              <span className="all-features-trigger-icon"><Snowflake size={16} /></span> All Features <ChevronDown size={15} className={`transition-transform ${featuresOpen ? 'rotate-180' : ''}`} />
            </button>
            {visibleNavItems.map(group => <button type="button" key={group.section} onClick={() => { if (location.pathname !== '/dashboard') navigate('/dashboard'); setActiveSection(group.section); setFeaturesOpen(true); }} className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold tracking-wide transition-colors hover:bg-slate-100 ${featuresOpen ? activeSection === group.section ? 'bg-blue-50 text-blue-800' : 'text-slate-500' : currentSection === group.section ? 'bg-blue-50 text-blue-800' : 'text-slate-500'}`}>{group.section}</button>)}
          </div>
          {featuresOpen && <div className="workspace-menu max-h-[68vh] overflow-y-auto rounded-b-2xl border-t border-slate-100 bg-white px-4 py-5 md:px-7">
            <div className={`feature-menu-grid grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 ${activeSection !== 'ALL' ? 'feature-menu-grid-focused' : ''}`}>
              {visibleNavItems.filter(group => activeSection === 'ALL' || group.section === activeSection).map(group => { const accent = sectionAccents[group.section]; return <section className={`feature-menu-section ${activeSection !== 'ALL' ? 'feature-menu-section-focused' : ''}`} key={group.section}><div className="feature-menu-section-title mb-2.5 flex items-center gap-2 px-2"><span className={`h-1.5 w-1.5 rounded-full ${accent.dot}`}/><h3 className="text-[10px] font-bold tracking-[0.16em] text-slate-500">{group.section}</h3></div><div className="feature-menu-items space-y-1">{group.items.map(item => { const Icon = item.icon; const active = location.pathname === item.path; return <Link key={item.path} to={item.path} onClick={() => setFeaturesOpen(false)} className={`feature-menu-link flex items-center gap-3 rounded-xl px-2.5 py-2 transition-colors ${active ? accent.active : 'text-slate-700'}`}><span className={`feature-menu-item-icon rounded-xl border p-2 ${active ? accent.icon : 'border-slate-200 bg-white text-slate-500'}`}><Icon size={17} strokeWidth={1.8}/></span><span className="text-sm font-medium">{item.label}</span></Link>; })}</div></section>; })}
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
