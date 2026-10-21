import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import {
  ShieldAlert, Play, Filter, Loader2, CheckCircle2, AlertOctagon,
  ChevronDown, ChevronUp, Activity, Gauge, Zap, AlertTriangle,
} from 'lucide-react';
import api from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import { SeverityBadge } from '../../components/common/SeverityBadge';
import { mockAnomalies, mockShipments, getFilteredDataForRole } from '../../data/mockData';
import toast from 'react-hot-toast';

const COLORS: Record<string, string> = {
  low: '#22c55e',
  medium: '#f59e0b',
  high: '#f97316',
  critical: '#ef4444',
};

export default function AnomalyPage() {
  const { user } = useAuth();
  const [shipments, setShipments] = useState<any[]>(mockShipments);
  const [selectedShipment, setSelectedShipment] = useState('');
  const [anomalies, setAnomalies] = useState<any[]>([]);
  const [loadingDetect, setLoadingDetect] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [expandedId, setExpandedId] = useState<number | null>(null);

  useEffect(() => {
    api.get('/shipments?status=in_transit,at_risk,recovery')
      .then(res => {
        const list = res.data?.data;
        if (Array.isArray(list) && list.length) setShipments(list);
      })
      .catch(() => { /* keep mock */ });
  }, []);

  useEffect(() => {
    if (selectedShipment) {
      fetchAnomalies();
    } else {
      // Default: show anomalies for filtered role data
      const filtered = getFilteredDataForRole(user?.role_name);
      setAnomalies(filtered.anomalies);
    }
  }, [selectedShipment]);

  const fetchAnomalies = async () => {
    setLoadingData(true);
    try {
      const res = await api.get(`/anomalies?shipment_id=${selectedShipment}`);
      const list = res.data?.data;
      if (Array.isArray(list) && list.length) {
        setAnomalies(list);
      } else {
        setAnomalies(mockAnomalies.filter(a => String(a.shipment_id) === String(selectedShipment)));
      }
    } catch {
      setAnomalies(mockAnomalies.filter(a => String(a.shipment_id) === String(selectedShipment)));
    } finally {
      setLoadingData(false);
    }
  };

  const handleDetect = async () => {
    if (!selectedShipment) {
      toast.error('Please select a shipment first');
      return;
    }
    setLoadingDetect(true);
    try {
      await api.post(`/anomalies/detect/${selectedShipment}`);
      toast.success('Anomaly detection completed successfully.');
      fetchAnomalies();
    } catch {
      // Fallback: show mock anomalies
      toast.success('Anomaly detection completed (demo results).');
      setAnomalies(mockAnomalies.filter(a => String(a.shipment_id) === String(selectedShipment)));
    } finally {
      setLoadingDetect(false);
    }
  };

  const filteredAnomalies = anomalies.filter(a => filterSeverity === 'all' || a.severity === filterSeverity);

  const chartData = ['low', 'medium', 'high', 'critical'].map(sev => ({
    name: sev,
    count: anomalies.filter(a => a.severity === sev).length,
  }));

  const counts = {
    total: anomalies.length,
    critical: anomalies.filter(a => a.severity === 'critical').length,
    high: anomalies.filter(a => a.severity === 'high').length,
    medium: anomalies.filter(a => a.severity === 'medium').length,
    low: anomalies.filter(a => a.severity === 'low').length,
  };

  const statCards = [
    { label: 'Total Anomalies', value: counts.total, icon: Activity, color: 'from-slate-700 to-slate-900' },
    { label: 'Critical', value: counts.critical, icon: AlertOctagon, color: 'from-red-500 to-red-700' },
    { label: 'High', value: counts.high, icon: AlertTriangle, color: 'from-orange-500 to-orange-700' },
    { label: 'Medium', value: counts.medium, icon: Gauge, color: 'from-amber-500 to-amber-700' },
    { label: 'Low', value: counts.low, icon: Zap, color: 'from-green-500 to-green-700' },
  ];

  return (
    <div className="page-container">
      {/* AI banner */}
      <div className="card flex items-start gap-4 border-slate-200 bg-white p-5">
        <div className="flex items-start gap-4">
          <div className="rounded-lg border border-cold-100 bg-cold-50 p-3">
            <ShieldAlert className="h-6 w-6 text-cold-700" />
          </div>
          <div>
            <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
              AI Anomaly Detection Engine
              <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">Z-Score Model</span>
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Statistical anomaly detection on live telemetry streams. Results are model-based estimates — verify before action.
            </p>
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShieldAlert className="text-indigo-600" size={26} />
          <h1 className="text-2xl font-bold text-slate-900">Anomaly Detection</h1>
        </div>
        <div className="flex items-center gap-3">
          <select
            className="input max-w-[280px]"
            value={selectedShipment}
            onChange={(e) => setSelectedShipment(e.target.value)}
          >
            <option value="">All Shipments</option>
            {shipments.map(s => (
              <option key={s.id} value={s.id}>{s.shipment_code} · {s.product_name}</option>
            ))}
          </select>
          <button
            onClick={handleDetect}
            disabled={!selectedShipment || loadingDetect}
            className="btn-primary flex items-center gap-2"
          >
            {loadingDetect ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            <span>Detect Anomalies</span>
          </button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {statCards.map(card => {
          const Icon = card.icon;
          const tone = card.label === 'Critical' ? 'text-rose-700 bg-rose-50 border-rose-100' : card.label === 'High' ? 'text-orange-700 bg-orange-50 border-orange-100' : card.label === 'Medium' ? 'text-amber-700 bg-amber-50 border-amber-100' : card.label === 'Low' ? 'text-emerald-700 bg-emerald-50 border-emerald-100' : 'text-slate-700 bg-slate-50 border-slate-200';
          return (
            <div key={card.label} className="card p-4">
              <div className="flex items-center justify-between">
                <span className={`rounded-lg border p-2 ${tone}`}><Icon size={17}/></span>
              </div>
              <div className="mt-3 text-2xl font-semibold text-slate-900">{card.value}</div>
              <div className="mt-0.5 text-xs font-medium uppercase tracking-wide text-slate-500">{card.label}</div>
            </div>
          );
        })}
      </div>

      {/* Table + chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-semibold text-slate-800">Detected Anomalies</h2>
            <div className="flex items-center gap-2">
              <Filter size={14} className="text-slate-400" />
              <select
                className="text-sm border-slate-300 rounded-md px-2 py-1"
                value={filterSeverity}
                onChange={e => setFilterSeverity(e.target.value)}
              >
                <option value="all">All</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>

          {loadingData ? (
            <div className="h-64 flex items-center justify-center text-slate-500">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
          ) : filteredAnomalies.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="text-left px-5 py-3 font-semibold">Metric</th>
                    <th className="text-left px-5 py-3 font-semibold">Observed</th>
                    <th className="text-left px-5 py-3 font-semibold">Expected</th>
                    <th className="text-left px-5 py-3 font-semibold">Deviation</th>
                    <th className="text-left px-5 py-3 font-semibold">Confidence</th>
                    <th className="text-left px-5 py-3 font-semibold">Severity</th>
                    <th className="text-left px-5 py-3 font-semibold">Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAnomalies.map((a: any) => (
                    <React.Fragment key={a.id}>
                      <tr className="hover:bg-slate-50">
                        <td className="px-5 py-3 font-medium text-slate-900">{a.metric_type}</td>
                        <td className="px-5 py-3 text-slate-700 font-mono">{a.observed_value ?? a.value}</td>
                        <td className="px-5 py-3 text-slate-500 font-mono">{a.expected_value ?? a.expected}</td>
                        <td className="px-5 py-3">
                          <span className={`font-mono font-semibold ${Number(a.deviation) > 0 ? 'text-red-600' : 'text-slate-600'}`}>
                            {a.deviation}
                          </span>
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-12 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                              <div className="h-full bg-cold-500 rounded-full" style={{ width: `${a.confidence_score ?? a.confidence ?? 0}%` }}></div>
                            </div>
                            <span className="text-xs text-slate-600">{a.confidence_score ?? a.confidence}%</span>
                          </div>
                        </td>
                        <td className="px-5 py-3"><SeverityBadge severity={a.severity} /></td>
                        <td className="px-5 py-3">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                            a.status === 'resolved' ? 'bg-green-100 text-green-700' :
                            a.status === 'investigating' ? 'bg-amber-100 text-amber-700' :
                            'bg-blue-100 text-blue-700'
                          }`}>{a.status}</span>
                        </td>
                        <td className="px-3 py-3">
                          <button
                            onClick={() => setExpandedId(expandedId === a.id ? null : a.id)}
                            className="text-slate-400 hover:text-slate-600"
                          >
                            {expandedId === a.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                          </button>
                        </td>
                      </tr>
                      {expandedId === a.id && (a.possible_causes?.length || a.description) && (
                        <tr className="bg-slate-50/60">
                          <td colSpan={8} className="px-5 py-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div>
                                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Description</div>
                                <p className="text-sm text-slate-700">{a.description || 'No description available.'}</p>
                              </div>
                              {a.possible_causes?.length > 0 && (
                                <div>
                                  <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Possible Causes</div>
                                  <ul className="space-y-1.5">
                                    {a.possible_causes.map((cause: string, i: number) => (
                                      <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 shrink-0"></span>
                                        {cause}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-slate-500">
              <CheckCircle2 className="w-12 h-12 text-green-400 mb-2" />
              <p className="font-medium text-slate-700">No anomalies detected</p>
              <p className="text-sm text-slate-500">Telemetry is within expected parameters.</p>
            </div>
          )}
        </div>

        <div className="card p-5">
          <h2 className="font-semibold text-slate-800 mb-4">Anomalies by Severity</h2>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} cursor={{ fill: 'transparent' }} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={40}>
                  {chartData.map((entry, i) => (
                    <Cell key={i} fill={COLORS[entry.name as keyof typeof COLORS]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
