import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { AlertCircle, CheckCircle, Clock, XCircle, RefreshCw, ShieldAlert, ArrowRight, Check, X } from 'lucide-react';

interface Alert {
  _id: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  type: string;
  shipmentCode: string;
  description: string;
  timestamp: string;
  status: 'new' | 'acknowledged' | 'in_progress' | 'resolved' | 'dismissed';
  assignedTo?: string;
}

const AlertsPage = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [tab, setTab] = useState<'all' | 'new' | 'acknowledged' | 'in_progress' | 'resolved'>('all');
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchAlerts = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/alerts');
      // Sort critical first
      const alertsData = (data.data || []).map((item: any) => ({
        ...item,
        _id: String(item.id),
        type: item.alert_type,
        shipmentCode: item.shipment_code,
        description: item.description || item.title,
        timestamp: item.triggered_at,
      }));
      const sorted = alertsData.sort((a: Alert, b: Alert) => {
        const order = { critical: 1, high: 2, medium: 3, low: 4 };
        return order[a.severity] - order[b.severity];
      });
      setAlerts(sorted);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (autoRefresh) {
      interval = setInterval(fetchAlerts, 60000);
    }
    return () => clearInterval(interval);
  }, [autoRefresh]);

  const updateAlertStatus = async (id: string, status: string, assignedTo?: string) => {
    try {
      const endpoint = status === 'acknowledged' ? 'acknowledge' : status === 'resolved' ? 'resolve' : status === 'dismissed' ? 'dismiss' : 'assign';
      if (endpoint === 'assign') {
        await api.patch(`/alerts/${id}/assign`, { assigned_to: assignedTo });
      } else {
        await api.patch(`/alerts/${id}/${endpoint}`);
      }
      fetchAlerts();
    } catch (err) {
      console.error(err);
    }
  };

  const getSeverityClass = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-amber-100 text-amber-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredAlerts = tab === 'all' ? alerts : alerts.filter(a => a.status === tab);

  const stats = {
    new: alerts.filter(a => a.status === 'new').length,
    critical: alerts.filter(a => a.severity === 'critical').length,
    inProgress: alerts.filter(a => a.status === 'in_progress').length,
    resolved: alerts.filter(a => a.status === 'resolved' && new Date(a.timestamp).toDateString() === new Date().toDateString()).length,
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2"><ShieldAlert className="text-red-600" /> Alerts & Notifications</h1>
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 cursor-pointer text-sm font-medium">
            <input type="checkbox" checked={autoRefresh} onChange={e => setAutoRefresh(e.target.checked)} className="form-checkbox h-4 w-4 text-blue-600" />
            Auto-refresh (60s)
          </label>
          <button onClick={fetchAlerts} className="p-2 bg-gray-100 rounded-md hover:bg-gray-200"><RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} /></button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-blue-500">
          <div className="text-gray-500 text-sm font-semibold">New Alerts</div>
          <div className="text-2xl font-bold">{stats.new}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-red-500">
          <div className="text-gray-500 text-sm font-semibold">Critical</div>
          <div className="text-2xl font-bold text-red-600">{stats.critical}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-yellow-500">
          <div className="text-gray-500 text-sm font-semibold">In Progress</div>
          <div className="text-2xl font-bold">{stats.inProgress}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-green-500">
          <div className="text-gray-500 text-sm font-semibold">Resolved Today</div>
          <div className="text-2xl font-bold">{stats.resolved}</div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            {['all', 'new', 'acknowledged', 'in_progress', 'resolved'].map((t) => (
              <button
                key={t}
                onClick={() => setTab(t as any)}
                className={`w-1/5 py-4 px-1 text-center border-b-2 font-medium text-sm capitalize ${tab === t ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
              >
                {t.replace('_', ' ')}
                <span className="ml-2 bg-gray-100 text-gray-600 py-0.5 px-2 rounded-full text-xs">
                  {t === 'all' ? alerts.length : alerts.filter(a => a.status === t).length}
                </span>
              </button>
            ))}
          </nav>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Severity</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Shipment</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assigned To</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredAlerts.map(alert => (
                <tr key={alert._id} className={getSeverityClass(alert.severity).replace('text-', 'hover:bg-opacity-50 text-opacity-0 bg-opacity-10 text-black').replace('text-black', '')}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getSeverityClass(alert.severity)} uppercase`}>
                      {alert.severity}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{alert.type}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-mono">{alert.shipmentCode}</td>
                  <td className="px-6 py-4 text-sm text-gray-900 max-w-md truncate" title={alert.description}>{alert.description}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(alert.timestamp).toLocaleString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 capitalize">{alert.status.replace('_', ' ')}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{alert.assignedTo || 'Unassigned'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium flex gap-2">
                    {alert.status === 'new' && (
                      <button onClick={() => updateAlertStatus(alert._id, 'acknowledged')} className="text-blue-600 hover:text-blue-900" title="Acknowledge"><CheckCircle className="w-5 h-5" /></button>
                    )}
                    {(alert.status === 'new' || alert.status === 'acknowledged') && (
                      <button onClick={() => updateAlertStatus(alert._id, 'in_progress', 'Current User')} className="text-amber-600 hover:text-amber-900" title="Assign to me"><ArrowRight className="w-5 h-5" /></button>
                    )}
                    {alert.status !== 'resolved' && (
                      <button onClick={() => updateAlertStatus(alert._id, 'resolved')} className="text-green-600 hover:text-green-900" title="Resolve"><Check className="w-5 h-5" /></button>
                    )}
                    {alert.status !== 'dismissed' && (
                      <button onClick={() => updateAlertStatus(alert._id, 'dismissed')} className="text-gray-400 hover:text-red-900" title="Dismiss"><X className="w-5 h-5" /></button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredAlerts.length === 0 && (
            <div className="p-6 text-center text-gray-500">No alerts found.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AlertsPage;
