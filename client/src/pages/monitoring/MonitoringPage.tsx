import { useEffect, useState } from 'react';
import { Activity, AlertTriangle, Thermometer, Droplets, Truck } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { getMonitoringSummary, getTemperatureReadings, simulateTelemetry, triggerAnomalyScenario } from '../../services/monitoringService';

export default function MonitoringPage() {
  const DEMO_SHIPMENT_ID = 1;
  const [summary, setSummary] = useState<any>(null);
  const [readings, setReadings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [simulating, setSimulating] = useState(false);

  const loadTelemetry = async () => {
    try {
      const [summaryResponse, readingsResponse] = await Promise.all([getMonitoringSummary(DEMO_SHIPMENT_ID), getTemperatureReadings(DEMO_SHIPMENT_ID)]);
      setSummary(summaryResponse.data);
      setReadings(readingsResponse.data || []);
      setError('');
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'Failed to load shipment telemetry');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTelemetry();
    const interval = window.setInterval(loadTelemetry, 5000);
    return () => window.clearInterval(interval);
  }, []);

  const runSimulation = async (triggerAnomaly = false) => {
    setSimulating(true);
    try {
      if (triggerAnomaly) await triggerAnomalyScenario(DEMO_SHIPMENT_ID);
      else await simulateTelemetry(DEMO_SHIPMENT_ID);
      await loadTelemetry();
    } catch (requestError: any) {
      setError(requestError?.response?.data?.message || 'Simulation failed');
    } finally {
      setSimulating(false);
    }
  };

  const temperature = summary?.temperature;
  const chartData = readings.map(reading => ({ time: new Date(reading.recorded_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), temp: Number(reading.value) }));

  if (loading) return <div className="p-6">Loading demo telemetry...</div>;
  if (error && !summary) return <div className="p-6 text-red-700">{error}</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
            Live Monitoring
          </h1>
          <p className="text-slate-500">CHL-10482 · Vaccines · Mumbai → Pune</p>
          <p className="text-xs text-cyan-700 mt-1">LIVE DEMO TELEMETRY · Updates every 5 seconds</p>
        </div>
        <div className="flex gap-2">
          <button className="btn-secondary flex items-center gap-2" onClick={() => runSimulation(true)} disabled={simulating}><AlertTriangle size={16} /> Trigger Temperature Breach</button>
          <button className="btn-primary" onClick={() => runSimulation()} disabled={simulating}>{simulating ? 'Simulating...' : 'Add Telemetry'}</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-4 border-l-4 border-l-blue-500">
          <div className="flex items-center gap-2 text-slate-500 mb-2"><Thermometer size={16} /> Temperature</div>
          <div className="text-3xl font-bold text-slate-900">{Number(temperature?.current || 0).toFixed(1)}°C</div>
          <div className="text-xs text-slate-500 mt-2">Safe Range: {temperature?.safe_min}°C - {temperature?.safe_max}°C</div>
        </div>
        <div className="card p-4 border-l-4 border-l-cyan-500">
          <div className="flex items-center gap-2 text-slate-500 mb-2"><Droplets size={16} /> Humidity</div>
          <div className="text-3xl font-bold text-slate-900">API</div>
          <div className="text-xs text-slate-500 mt-2">Telemetry stored in MySQL</div>
        </div>
        <div className="card p-4 border-l-4 border-l-green-500">
          <div className="flex items-center gap-2 text-slate-500 mb-2"><Activity size={16} /> Reefer Status</div>
          <div className="text-3xl font-bold text-green-600">Simulation</div>
          <div className="text-xs text-slate-500 mt-2">No physical sensor connected</div>
        </div>
        <div className="card p-4 border-l-4 border-l-amber-500">
          <div className="flex items-center gap-2 text-slate-500 mb-2"><Truck size={16} /> Door Status</div>
          <div className={`text-3xl font-bold ${temperature?.status === 'breach' ? 'text-red-600' : 'text-slate-900'}`}>{temperature?.status === 'breach' ? 'Breach' : 'Normal'}</div>
          <div className="text-xs text-slate-500 mt-2">Anomalies: {temperature?.anomalies || 0}</div>
        </div>
      </div>

      <div className="card p-4 h-[400px]">
        <h2 className="font-semibold text-slate-800 mb-4">Temperature History (24h)</h2>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="time" />
            <YAxis domain={[0, 15]} />
            <Tooltip />
            <ReferenceLine y={8} stroke="red" strokeDasharray="3 3" />
            <ReferenceLine y={2} stroke="blue" strokeDasharray="3 3" />
            <Line type="monotone" dataKey="temp" stroke="#3b82f6" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
