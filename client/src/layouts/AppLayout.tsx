import React, { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Package, Activity, AlertTriangle, TrendingUp, Search, Sliders,
  Bell, Shield, CheckSquare, ArrowUpCircle, Clock, Link2, Users, AlertOctagon,
  Star, Wifi, Route, BarChart2, FileText, Menu, User, Settings, LogOut, X,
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
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();

  const notifications = [
    { id: 1, title: 'Critical: CHL-002 Temp Breach', desc: 'Fresh milk at 8.5°C', time: '2m', unread: true },
    { id: 2, title: 'Rescue Mode Activated', desc: 'CHL-002 re-routed to Lonavala', time: '5m', unread: true },
    { id: 3, title: 'Risk Elevated: CHL-007', desc: 'Plasma shipment now HIGH risk', time: '12m', unread: true },
    { id: 4, title: 'Handover Pending', desc: 'CHL-002 awaiting confirmation', time: '1h', unread: false },
  ];

  const Sidebar = () => (
    <div className="w-64 sidebar-gradient text-slate-300 h-full flex flex-col">
      <div className="p-5 border-b border-white/5 flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cold-400 to-navy-500 flex items-center justify-center text-lg shadow-lg shadow-cold-500/30">
          ❄️
        </div>
        <div>
          <div className="text-lg font-bold text-white tracking-wide">CHILLNET</div>
          <div className="text-[10px] text-slate-400 uppercase tracking-widest">Cold Chain Platform</div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto sidebar-scroll p-3 space-y-5">
        {navItems.map((group) => (
          <div key={group.section}>
            <div className="text-[10px] font-bold text-slate-500 mb-1.5 px-3 uppercase tracking-wider">{group.section}</div>
            <div className="space-y-0.5">
              {group.items.map(item => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileOpen(false)}
                    className={`group flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-150 text-sm ${
                      isActive
                        ? 'bg-gradient-to-r from-cold-500/20 to-transparent text-white border-l-2 border-cold-400 shadow-inner'
                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <span className={`p-1 rounded-md transition-colors ${isActive ? 'bg-cold-500/30 text-cold-300' : 'group-hover:bg-white/10'}`}>
                      <Icon size={16} />
                    </span>
                    <span className="font-medium">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User card at bottom */}
      <div className="p-3 border-t border-white/5">
        <div className="flex items-center gap-3 px-2 py-2 rounded-xl bg-white/5">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cold-400 to-navy-500 text-white flex items-center justify-center font-bold text-sm shadow-md">
            {getInitials(user?.full_name || 'User')}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-white truncate">{user?.full_name || 'User'}</div>
            <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium ${roleBadgeColor(user?.role_name)}`}>
              {user?.role_name || 'Member'}
            </span>
          </div>
          <button onClick={logout} className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors" title="Logout">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-slate-100">
      <aside className="hidden md:block shrink-0">
        <Sidebar />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="relative w-64 max-w-sm h-full">
            <Sidebar />
          </div>
        </div>
      )}

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-16 bg-white/80 backdrop-blur border-b border-slate-200 flex items-center justify-between px-4 md:px-6 shrink-0">
          <div className="flex items-center gap-3">
            <button className="md:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-lg" onClick={() => setMobileOpen(true)}>
              <Menu size={22} />
            </button>
            <div className="hidden md:flex items-center gap-2 text-slate-500 text-sm">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              <span className="font-medium">Database telemetry connected</span>
            </div>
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
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cold-400 to-navy-500 text-white flex items-center justify-center font-bold text-sm shadow-md cursor-pointer">
                {getInitials(user?.full_name || 'User')}
              </div>
              <div className="hidden sm:block">
                <div className="text-sm font-semibold text-slate-800 leading-tight">{user?.full_name || 'User'}</div>
                <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium ${roleBadgeColor(user?.role_name).replace('/20', '/10').replace('text-', 'text-')}`}>
                  {user?.role_name || 'Member'}
                </span>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto bg-slate-50">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
