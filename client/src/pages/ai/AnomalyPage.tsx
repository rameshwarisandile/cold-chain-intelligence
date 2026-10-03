import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { AlertTriangle, Info, Play, Filter, Loader2, CheckCircle2, ShieldAlert } from 'lucide-react';
import api from '../../utils/api';

export default function AnomalyPage() {
  const [shipments, setShipments] = useState<any[]>([]);
  const [selectedShipment, setSelectedShipment] = useState('');
  const [anomalies, setAnomalies] = useState<any[]>([]);
  const [loadingDetect, setLoadingDetect] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [filterSeverity, setFilterSeverity] = useState('all');

  useEffect(() => {
    api.get('/shipments?status=in_transit,at_risk,recovery')
      .then(res => setShipments(res.data || []))
      .catch(err => console.error(err));
  }, []);

  useEffect(() => {
    if (selectedShipment) {
      fetchAnomalies();
    }
  }, [selectedShipment]);

  const fetchAnomalies = async () => {
    setLoadingData(true);
    try {
      const res = await api.get(`/anomalies?shipment_id=${selectedShipment}`);
      setAnomalies(res.data || []);
    } catch (err) {
      console.error(err);
      setAnomalies([]);
    } finally {
      setLoadingData(false);
    }
  };

  const handleDetect = async () => {
    if (!selectedShipment) return;
    setLoadingDetect(true);
    try {
      await api.post(`/anomalies/detect/${selectedShipment}`);
      alert('Anomaly detection completed successfully.');
      fetchAnomalies();
    } catch (err) {
      alert('Error detecting anomalies.');
    } finally {
      setLoadingDetect(false);
    }
  };

  const filteredAnomalies = anomalies.filter(a => filterSeverity === 'all' || a.severity === filterSeverity);

  const chartData = ['low', 'medium', 'high', 'critical'].map(sev => ({
    name: sev,
    count: anomalies.filter(a => a.severity === sev).length
  }));
  
  const COLORS = {
    low: '#22c55e',
    medium: '#f59e0b',
    high: '#f97316',
    critical: '#ef4444'
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="bg-amber-100 border-l-4 border-amber-500 p-4 rounded flex items-start space-x-3">
        <span className="text-xl">🤖</span>
        <p className="text-amber-800 text-sm font-medium">
          AI Demo Mode — Anomaly detection uses z-score statistical analysis on telemetry data. Results are model-based estimates.
        </p>
      </div>

      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <ShieldAlert className="text-indigo-600" />
          Anomaly Detection
        </h1>
        <div className="flex items-center space-x-4">
          <select 
            className="border-gray-300 rounded-md shadow-sm p-2 border focus:ring-indigo-500 focus:border-indigo-500"
            value={selectedShipment}
            onChange={(e) => setSelectedShipment(e.target.value)}
          >
            <option value="">Select a Shipment...</option>
            {shipments.map(s => <option key={s.id} value={s.id}>{s.shipment_code || s.id} · {s.product_name}</option>)}
          </select>
          <button 
            onClick={handleDetect}
            disabled={!selectedShipment || loadingDetect}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md flex items-center space-x-2 disabled:opacity-50"
          >
            {loadingDetect ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
            <span>Detect Anomalies</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 bg-white rounded-lg shadow border border-slate-200 p-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-slate-800">Detected Anomalies</h2>
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-slate-500" />
              <select 
                className="text-sm border-slate-300 rounded p-1"
                value={filterSeverity}
                onChange={e => setFilterSeverity(e.target.value)}
              >
                <option value="all">All Severities</option>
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
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-3 py-2 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Metric</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Value</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Expected</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Confidence</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Severity</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {filteredAnomalies.map(a => (
                    <tr key={a.id}>
                      <td className="px-3 py-3 text-sm font-medium text-slate-900">{a.metric_type}</td>
                      <td className="px-3 py-3 text-sm text-slate-500">{a.value}</td>
                      <td className="px-3 py-3 text-sm text-slate-500">{a.expected}</td>
                      <td className="px-3 py-3 text-sm text-slate-500">{a.confidence}%</td>
                      <td className="px-3 py-3 text-sm">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          a.severity === 'critical' ? 'bg-red-100 text-red-800' :
                          a.severity === 'high' ? 'bg-orange-100 text-orange-800' :
                          a.severity === 'medium' ? 'bg-amber-100 text-amber-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {a.severity}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-sm">
                        <select className="text-sm border-slate-300 rounded p-1" defaultValue={a.status}>
                          <option value="new">New</option>
                          <option value="investigating">Investigating</option>
                          <option value="resolved">Resolved</option>
                          <option value="ignored">Ignored</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-slate-500">
              <CheckCircle2 className="w-12 h-12 text-green-400 mb-2" />
              <p>No anomalies detected for this shipment.</p>
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow border border-slate-200 p-4">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">Anomalies by Severity</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" style={{ fontSize: 12 }} />
                <YAxis style={{ fontSize: 12 }} />
                <Tooltip cursor={{ fill: 'transparent' }} />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[entry.name as keyof typeof COLORS]} />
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
