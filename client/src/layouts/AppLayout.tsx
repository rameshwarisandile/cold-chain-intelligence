import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, Activity, AlertTriangle, TrendingUp, Search, Sliders, Bell, Shield, CheckSquare, ArrowUpCircle, Clock, Link as LinkIcon, Users, AlertOctagon, Star, Wifi, Route, BarChart2, FileText, Menu, User, Settings, LogOut } from 'lucide-react';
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
    { label: 'Chain of Evidence', path: '/evidence', icon: LinkIcon },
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

export default function AppLayout() {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();

  const Sidebar = () => (
    <div className="w-64 bg-slate-900 text-slate-300 h-full overflow-y-auto flex flex-col">
      <div className="p-4 text-xl font-bold border-b border-slate-700 text-white flex items-center gap-2">
        <span>❄️</span> CHILLNET
      </div>
      <nav className="p-4 space-y-6 flex-1">
        {navItems.map((group, idx) => (
          <div key={idx}>
            <div className="text-xs font-semibold text-slate-500 mb-2">{group.section}</div>
            <div className="space-y-1">
              {group.items.map(item => {
                const Icon = item.icon;
                const isActive = location.pathname.startsWith(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${isActive ? 'bg-blue-600 text-white' : 'hover:bg-slate-800 hover:text-white'}`}
                    onClick={() => setMobileOpen(false)}
                  >
                    <Icon size={18} />
                    <span className="text-sm">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
      <div className="p-4 border-t border-slate-700">
        <div className="flex flex-col space-y-2">
          <Link to="/profile" className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-slate-800 hover:text-white transition-colors">
            <User size={18} />
            <span className="text-sm">Profile</span>
          </Link>
          <Link to="/settings" className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-slate-800 hover:text-white transition-colors">
            <Settings size={18} />
            <span className="text-sm">Settings</span>
          </Link>
          <button onClick={logout} className="flex items-center gap-3 px-3 py-2 rounded-md text-left hover:bg-red-900/40 hover:text-red-200 transition-colors w-full">
            <LogOut size={18} />
            <span className="text-sm">Logout</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-100">
      <aside className="hidden md:block">
        <Sidebar />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="relative w-64 max-w-sm h-full bg-slate-900">
            <Sidebar />
          </div>
        </div>
      )}

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 shrink-0">
          <div className="flex items-center">
            <button className="md:hidden mr-4" onClick={() => setMobileOpen(true)}>
              <Menu size={24} className="text-slate-600" />
            </button>
            <div className="font-semibold text-slate-800 md:hidden">❄️ CHILLNET</div>
          </div>
          <div className="flex items-center gap-4">
            <button className="relative p-2 text-slate-600 hover:bg-slate-100 rounded-full transition-colors">
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm cursor-pointer">
              {(user?.full_name || 'User').split(' ').map(name => name[0]).join('').slice(0, 2).toUpperCase()}
            </div>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
