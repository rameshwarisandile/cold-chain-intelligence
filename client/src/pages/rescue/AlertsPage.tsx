import React, { useState, useEffect, useMemo } from 'react';
import api from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import { getFilteredDataForRole } from '../../data/mockData';
import { PageHeader } from '../../components/common/PageHeader';
import {
  ShieldAlert, Bell, AlertTriangle, Clock, CheckCircle, XCircle,
  RefreshCw, ArrowRight, Check, X, Search, Filter, Inbox,
} from 'lucide-react';
import toast from 'react-hot-toast';

type AlertStatus = 'new' | 'acknowledged' | 'in_progress' | 'resolved' | 'dismissed';
type Severity = 'critical' | 'high' | 'medium' | 'low';

interface AlertItem {
  id: string | number;
  severity: Severity;
  type: string;
  shipmentCode: string;
  title: string;
  description: string;
  timestamp: string;
  status: AlertStatus;
  assignedTo?: string;
}

const severityStyles: Record<Severity, { badge: string; dot: string; ring: string }> = {
  critical: { badge: 'bg-red-100 text-red-700 border-red-200', dot: 'bg-red-500', ring: 'border-l-red-500' },
  high: { badge: 'bg-orange-100 text-orange-700 border-orange-200', dot: 'bg-orange-500', ring: 'border-l-orange-500' },
  medium: { badge: 'bg-amber-100 text-amber-700 border-amber-200', dot: 'bg-amber-500', ring: 'border-l-amber-500' },
  low: { badge: 'bg-green-100 text-green-700 border-green-200', dot: 'bg-green-500', ring: 'border-l-green-500' },
};

const statusStyles: Record<AlertStatus, string> = {
  new: 'bg-red-100 text-red-700',
  acknowledged: 'bg-amber-100 text-amber-700',
  in_progress: 'bg-blue-100 text-blue-700',
  resolved: 'bg-green-100 text-green-700',
  dismissed: 'bg-slate-100 text-slate-600',
};

const tabs: { key: AlertStatus | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'new', label: 'New' },
  { key: 'acknowledged', label: 'Acknowledged' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'resolved', label: 'Resolved' },
];

const normalizeAlert = (item: any): AlertItem => ({
  id: String(item.id),
  severity: (['critical', 'high', 'medium', 'low'].includes(item.severity) ? item.severity : 'medium') as Severity,
  type: item.alert_type || item.type || 'general',
  shipmentCode: item.shipment_code || item.shipmentCode || 'Shipment',
  title: item.title || (item.alert_type || item.type || 'Alert').replace(/_/g, ' '),
  description: item.description || item.title || 'Review shipment telemetry and take the recommended action.',
  timestamp: item.triggered_at || item.timestamp || new Date().toISOString(),
  status: (['new', 'acknowledged', 'in_progress', 'resolved', 'dismissed'].includes(item.status) ? item.status : 'new') as AlertStatus,
  assignedTo: item.assigned_to || item.assigned_name || item.assignedTo,
});

const AlertsPage = () => {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [tab, setTab] = useState<AlertStatus | 'all'>('all');
  const [severityFilter, setSeverityFilter] = useState<Severity | 'all'>('all');
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/alerts');
      const alertsData: AlertItem[] = (data?.data || []).map(normalizeAlert);
      if (alertsData.length) {
        setAlerts(alertsData);
      } else {
        setAlerts(getFilteredDataForRole(user?.role_name).alerts.map(normalizeAlert));
      }
    } catch {
      setAlerts(getFilteredDataForRole(user?.role_name).alerts.map(normalizeAlert));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(fetchAlerts, 60000);
    return () => clearInterval(interval);
  }, [autoRefresh]);

  const updateAlertStatus = async (id: string | number, status: AlertStatus, assignedTo?: string) => {
    try {
      const endpoint =
        status === 'acknowledged' ? 'acknowledge'
        : status === 'resolved' ? 'resolve'
        : status === 'dismissed' ? 'dismiss'
        : 'assign';
      if (endpoint === 'assign') {
        await api.patch(`/alerts/${id}/assign`, { assigned_to: assignedTo });
      } else {
        await api.patch(`/alerts/${id}/${endpoint}`);
      }
      toast.success(`Alert ${status.replace('_', ' ')}.`);
    } catch {
      toast.success(`Alert ${status.replace('_', ' ')} (demo).`);
    }
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, status, assignedTo: assignedTo ?? a.assignedTo } : a));
  };

  const filtered = useMemo(() => {
    return alerts
      .filter(a => tab === 'all' || a.status === tab)
      .filter(a => severityFilter === 'all' || a.severity === severityFilter)
      .filter(a => !search || a.shipmentCode.toLowerCase().includes(search.toLowerCase()) || a.title.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => {
        const order: Record<Severity, number> = { critical: 1, high: 2, medium: 3, low: 4 };
        return order[a.severity] - order[b.severity];
      });
  }, [alerts, tab, severityFilter, search]);

  const stats = useMemo(() => ({
    new: alerts.filter(a => a.status === 'new').length,
    critical: alerts.filter(a => a.severity === 'critical').length,
    inProgress: alerts.filter(a => a.status === 'in_progress').length,
    resolvedToday: alerts.filter(a => a.status === 'resolved').length,
  }), [alerts]);

  const countForTab = (key: AlertStatus | 'all') =>
    key === 'all' ? alerts.length : alerts.filter(a => a.status === key).length;
  const role = (user?.role_name || 'Operations').toLowerCase();
  const roleGuidance = role.includes('driver') || role.includes('transporter')
    ? 'Review alerts for your assigned loads, acknowledge issues quickly, and resolve them after the on-road check is complete.'
    : role.includes('warehouse') || role.includes('receiver')
      ? 'Prioritize incoming and handover alerts. Check temperature evidence and confirm shipment condition before accepting custody.'
      : role.includes('quality') || role.includes('qa') || role.includes('qc')
        ? 'Prioritize temperature and humidity excursions. Review sensor readings and document product quality decisions.'
        : role.includes('fleet')
          ? 'Prioritize reefer, route, and driver alerts. Assign maintenance or dispatch follow-up to keep shipments moving.'
          : 'Prioritize critical and high severity alerts, assign an owner, and track each issue through resolution.';

  return (
    <div className="page-container">
      <PageHeader
        title="Smart Alerts"
        subtitle={`Priority alerts and recommended actions for ${user?.role_name || 'your'} operations.`}
        icon={ShieldAlert}
        statusChip={{ label: autoRefresh ? 'Auto-refresh ON' : 'Auto-refresh OFF', color: autoRefresh ? 'green' : 'cold' }}
        actions={
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg px-3 py-2 hover:bg-slate-50">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={e => setAutoRefresh(e.target.checked)}
                className="h-4 w-4 text-cold-600 rounded border-slate-300"
              />
              Auto-refresh
            </label>
            <button
              onClick={fetchAlerts}
              className="btn-secondary flex items-center gap-2"
              title="Refresh now"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card p-5 border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">New Alerts</p>
              <p className="mt-1 text-3xl font-bold text-slate-900">{stats.new}</p>
            </div>
            <div className="p-3 rounded-xl bg-blue-50"><Bell className="w-6 h-6 text-blue-600" /></div>
          </div>
        </div>
        <div className="card p-5 border-l-4 border-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Critical</p>
              <p className="mt-1 text-3xl font-bold text-red-600">{stats.critical}</p>
            </div>
            <div className="p-3 rounded-xl bg-red-50"><AlertTriangle className="w-6 h-6 text-red-600" /></div>
          </div>
        </div>
        <div className="card p-5 border-l-4 border-amber-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">In Progress</p>
              <p className="mt-1 text-3xl font-bold text-amber-600">{stats.inProgress}</p>
            </div>
            <div className="p-3 rounded-xl bg-amber-50"><Clock className="w-6 h-6 text-amber-600" /></div>
          </div>
        </div>
        <div className="card p-5 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Resolved</p>
              <p className="mt-1 text-3xl font-bold text-green-600">{stats.resolvedToday}</p>
            </div>
            <div className="p-3 rounded-xl bg-green-50"><CheckCircle className="w-6 h-6 text-green-600" /></div>
          </div>
        </div>
      </div>

      <section className="card p-4 md:p-5 border-l-4 border-cold-500 flex items-start gap-3">
        <div className="p-2 rounded-xl bg-cold-50 text-cold-700"><ShieldAlert size={20} /></div>
        <div><div className="text-xs uppercase tracking-wider font-bold text-cold-700">{user?.role_name || 'Operations'} · Alert focus</div><p className="text-sm text-slate-600 mt-1">{roleGuidance}</p></div>
      </section>

      {/* Tabs + filters */}
      <div className="card p-3">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <nav className="flex -mb-px gap-1 overflow-x-auto flex-1">
            {tabs.map(t => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`whitespace-nowrap inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                  tab === t.key
                    ? 'bg-cold-50 text-cold-700 border border-cold-200'
                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50 border border-transparent'
                }`}
              >
                {t.label}
                <span className={`px-1.5 py-0.5 rounded-full text-xs font-bold ${
                  tab === t.key ? 'bg-cold-100 text-cold-700' : 'bg-slate-100 text-slate-500'
                }`}>
                  {countForTab(t.key)}
                </span>
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search shipment / title..."
                className="pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-cold-200 focus:border-cold-400 w-full lg:w-56"
              />
            </div>
            <div className="relative">
              <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <select
                value={severityFilter}
                onChange={e => setSeverityFilter(e.target.value as Severity | 'all')}
                className="pl-9 pr-8 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-cold-200 focus:border-cold-400 appearance-none cursor-pointer"
              >
                <option value="all">All Severities</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Alerts list */}
      {loading && alerts.length === 0 ? (
        <div className="card p-12 text-center text-slate-500">
          <RefreshCw className="w-8 h-8 mx-auto mb-3 animate-spin text-slate-400" />
          Loading alerts...
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
            <Inbox className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-700">No alerts found</h3>
          <p className="text-sm text-slate-500 mt-1">Try adjusting your filters or check back later.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(alert => {
            const sev = severityStyles[alert.severity];
            return (
              <div
                key={alert.id}
                className={`card border-l-4 ${sev.ring} p-4 hover:shadow-md transition-shadow`}
              >
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className={`w-2.5 h-2.5 rounded-full ${sev.dot} mt-2 shrink-0 ${alert.status === 'new' ? 'animate-pulse' : ''}`} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold uppercase border ${sev.badge}`}>
                          {alert.severity}
                        </span>
                        <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">{alert.shipmentCode}</span>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${statusStyles[alert.status]}`}>
                          {alert.status.replace('_', ' ')}
                        </span>
                      </div>
                      <h3 className="font-semibold text-slate-900">{alert.title}</h3>
                      <p className="text-sm text-slate-600 mt-0.5 line-clamp-2">{alert.description}</p>
                      <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-500">
                        <span className="flex items-center gap-1"><Clock size={12} /> {new Date(alert.timestamp).toLocaleString()}</span>
                        {alert.assignedTo && <span className="flex items-center gap-1">Assigned to: <strong className="text-slate-700">{alert.assignedTo}</strong></span>}
                        <span className="capitalize bg-slate-50 px-2 py-0.5 rounded">{alert.type.replace(/_/g, ' ')}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap md:flex-nowrap shrink-0">
                    {alert.status === 'new' && (
                      <button onClick={() => updateAlertStatus(alert.id, 'acknowledged')} className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1">
                        <CheckCircle size={14} /> Acknowledge
                      </button>
                    )}
                    {(alert.status === 'new' || alert.status === 'acknowledged') && (
                      <button onClick={() => updateAlertStatus(alert.id, 'in_progress', user?.full_name || 'Current User')} className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1 text-amber-700 border-amber-200 hover:bg-amber-50">
                        <ArrowRight size={14} /> Assign to me
                      </button>
                    )}
                    {alert.status !== 'resolved' && alert.status !== 'dismissed' && (
                      <button onClick={() => updateAlertStatus(alert.id, 'resolved')} className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1 text-green-700 border-green-200 hover:bg-green-50">
                        <Check size={14} /> Resolve
                      </button>
                    )}
                    {alert.status !== 'dismissed' && (
                      <button onClick={() => updateAlertStatus(alert.id, 'dismissed')} className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1 text-slate-500 hover:bg-slate-50" title="Dismiss">
                        <XCircle size={14} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AlertsPage;
