import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Package, Activity, AlertTriangle, TrendingUp, Search, Sliders,
  Bell, Shield, CheckSquare, ArrowUpCircle, Clock, Link2, Users, AlertOctagon,
  Star, Wifi, Route, BarChart2, FileText, Menu, User, X, Database,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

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
];

function getInitials(name: string) {
  return (name || 'User').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
}

function roleBadgeColor(role?: string) {
  const r = (role || '').toLowerCase();
  if (r.includes('admin') || r.includes('manager')) return 'bg-indigo-500/20 text-indigo-300';
  if (r.includes('driver') || r.includes('transport')) return 'bg-cold-500/20 text-cold-300';
  if (r.includes('quality') || r.includes('qa')) return 'bg-green-500/20 text-green-300';
  if (r.includes('insurance')) return 'bg-amber-500/20 text-amber-300';
  if (r.includes('pharma') || r.includes('food')) return 'bg-pink-500/20 text-pink-300';
  return 'bg-slate-500/20 text-slate-300';
}

export default function AppLayout() {
  const [notifOpen, setNotifOpen] = useState(false);
  const [featuresOpen, setFeaturesOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('ALL');
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const notifications = [
    { id: 1, title: 'Critical: CHL-002 Temp Breach', desc: 'Fresh milk at 8.5Â°C', time: '2m', unread: true },
    { id: 2, title: 'Rescue Mode Activated', desc: 'CHL-002 re-routed to Lonavala', time: '5m', unread: true },
    { id: 3, title: 'Risk Elevated: CHL-007', desc: 'Plasma shipment now HIGH risk', time: '12m', unread: true },
    { id: 4, title: 'Handover Pending', desc: 'CHL-002 awaiting confirmation', time: '1h', unread: false },
  ];

  return (
    <div className="flex h-screen bg-slate-100">

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="min-h-16 bg-white/90 backdrop-blur border-b border-slate-200 flex items-center justify-between px-4 md:px-6 shrink-0">
          <div className="flex items-center gap-3">
            <button className="md:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg" onClick={() => { if (!featuresOpen && location.pathname !== '/dashboard') navigate('/dashboard'); if (!featuresOpen) setActiveSection('ALL'); setFeaturesOpen(o => !o); }}>
              <Menu size={22} />
            </button>
            <Link to="/dashboard" className="hidden md:flex items-center gap-2 text-slate-700 font-bold tracking-[0.2em]">
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-700 text-white flex items-center justify-center"><Activity size={19} /></span>
              <span>CHILLNET<small className="block text-[9px] text-slate-400 tracking-[0.22em] font-semibold">COLD CHAIN PLATFORM</small></span>
            </Link>
          </div>

          <div className="flex items-center gap-2">
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen(o => !o)}
                className="relative p-2 text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
              >
                <Bell size={20} />
                <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">3</span>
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
                        <div key={n.id} className={`px-4 py-3 border-b border-slate-50 hover:bg-slate-50 cursor-pointer ${n.unread ? 'bg-cold-50/40' : ''}`}>
                          <div className="flex items-start gap-2">
                            {n.unread && <span className="w-2 h-2 rounded-full bg-cold-500 mt-1.5 shrink-0"></span>}
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-medium text-slate-900">{n.title}</div>
                              <div className="text-xs text-slate-500 mt-0.5">{n.desc}</div>
                              <div className="text-[10px] text-slate-400 mt-1">{n.time} ago</div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <Link to="/alerts" onClick={() => setNotifOpen(false)} className="block text-center text-sm font-medium text-cold-600 py-2.5 hover:bg-cold-50 transition-colors">
                      View all alerts
                    </Link>
                  </div>
                </>
              )}
            </div>

            {/* User avatar + role */}
            <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200 ml-1">
              <Link to="/profile" className="w-9 h-9 rounded-full bg-gradient-to-br from-cold-400 to-navy-500 text-white flex items-center justify-center font-bold text-sm shadow-md" title="My Profile">
                {getInitials(user?.full_name || 'User')}
              </Link>
              <div className="hidden sm:block">
                <Link to="/profile" className="text-sm font-semibold text-slate-800 leading-tight hover:text-cold-700">{user?.full_name || 'User'}</Link>
                <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium ${roleBadgeColor(user?.role_name).replace('/20', '/10').replace('text-', 'text-')}`}>
                  {user?.role_name || 'Member'}
                </span>
              </div>
            </div>
          </div>
        </header>

        <nav className="relative z-30 bg-white border-b border-slate-200 px-4 md:px-6 shrink-0">
          <div className="flex items-center gap-2 overflow-x-auto py-2">
            <button onClick={() => { if (!featuresOpen && location.pathname !== '/dashboard') navigate('/dashboard'); if (!featuresOpen) setActiveSection('ALL'); setFeaturesOpen(o => !o); }} className={`shrink-0 rounded-xl px-4 py-2 text-sm font-semibold flex items-center gap-2 ${featuresOpen ? 'bg-cold-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
              <Menu size={17} /> All Features <ChevronDown size={15} className={`transition-transform ${featuresOpen ? 'rotate-180' : ''}`} />
            </button>
            {navItems.map(group => <button key={group.section} onClick={() => { if (location.pathname !== '/dashboard') navigate('/dashboard'); setActiveSection(group.section); setFeaturesOpen(true); }} className={`shrink-0 rounded-xl px-3 py-2 text-xs font-bold tracking-wide hover:bg-slate-100 hover:text-cold-700 ${activeSection === group.section ? 'text-cold-700 bg-cold-50' : 'text-slate-500'}`}>{group.section} <span className="text-slate-400">{group.items.length}</span></button>)}
          </div>
          {featuresOpen && <div className="max-h-[52vh] overflow-y-auto bg-slate-950 text-white rounded-b-2xl shadow-xl border-t border-white/10 px-4 md:px-7 py-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-5">
              {navItems.filter(group => activeSection === 'ALL' || group.section === activeSection).map(group => <section key={group.section}><h3 className="text-[11px] font-bold tracking-[0.2em] text-cold-300 mb-2">{group.section}</h3><div className="space-y-1">{group.items.map(item => { const Icon = item.icon; return <Link key={item.path} to={item.path} onClick={() => setFeaturesOpen(false)} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-white/10 ${location.pathname === item.path ? 'bg-white/10' : ''}`}><span className="rounded-lg bg-cold-500/20 text-cold-300 p-2"><Icon size={18}/></span><span className="text-sm font-semibold">{item.label}</span></Link>; })}</div></section>)}
              {activeSection === 'ALL' && <section><h3 className="text-[11px] font-bold tracking-[0.2em] text-cold-300 mb-2">ACCOUNT</h3><Link to="/profile" onClick={() => setFeaturesOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-white/10"><span className="rounded-lg bg-indigo-500/20 text-indigo-200 p-2"><User size={18}/></span><span className="text-sm font-semibold">My Profile</span></Link></section>}
            </div>
          </div>}
        </nav>

        <div className="flex-1 overflow-y-auto bg-slate-50">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
