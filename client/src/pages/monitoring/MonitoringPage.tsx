import { useEffect, useMemo, useState } from 'react';
import {
  Activity, AlertTriangle, Thermometer, Droplets, Truck, Radio, MapPin, Snowflake, DoorOpen,
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { MapContainer, TileLayer, Marker, Popup, Polyline, CircleMarker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import { getMonitoringSummary, getTemperatureReadings, getGpsTracking, simulateTelemetry, triggerAnomalyScenario } from '../../services/monitoringService';
import api from '../../utils/api';
import {
  mockShipments, mockTemperatureReadings, mockTimelineEvents, mockAlerts, cityCoords, statusColors,
} from '../../data/mockData';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import toast from 'react-hot-toast';

const DefaultIcon = L.icon({ iconUrl: icon, shadowUrl: iconShadow, iconSize: [25, 41], iconAnchor: [12, 41] });
L.Marker.prototype.options.icon = DefaultIcon;

const DEMO_SHIPMENT_ID = 2;
const demoShipment = mockShipments.find(s => s.id === DEMO_SHIPMENT_ID) || mockShipments[0];

interface Reading {
  recorded_at: string;
  value: number;
}

interface FeedEvent {
  id: string;
  time: string;
  title: string;
  detail: string;
  tone: 'alert' | 'info' | 'ok';
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export default function MonitoringPage() {
  const [allShipments, setAllShipments] = useState<any[]>([]);
  const [selectedShipmentId, setSelectedShipmentId] = useState(String(DEMO_SHIPMENT_ID));
  const activeShipment = allShipments.find(item => String(item.id) === selectedShipmentId) || demoShipment;
  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const response = await api.get('/shipments', { params: { limit: 500 } });
        if (!active) return;
        const rows = Array.isArray(response.data?.data) ? response.data.data : [];
        setAllShipments(rows);
        if (rows.length) setSelectedShipmentId(current => rows.some((item: any) => String(item.id) === current) ? current : String(rows[0].id));
      } catch { /* API unavailable */ }
    };
    refresh();
    const timer = window.setInterval(refresh, 15000);
    return () => { active = false; window.clearInterval(timer); };
  }, []);
  const [summary, setSummary] = useState<any>(null);
  const [readings, setReadings] = useState<Reading[]>([]);
  const [gpsTrack, setGpsTrack] = useState<[number, number][]>([]);
  const [liveEvents, setLiveEvents] = useState<FeedEvent[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [simulating, setSimulating] = useState(false);
  const [usingDemo, setUsingDemo] = useState(true);
  const [now, setNow] = useState(Date.now());

  const loadTelemetry = async () => {
      const shipmentId = Number(selectedShipmentId) || DEMO_SHIPMENT_ID;
      const results = await Promise.allSettled([getMonitoringSummary(shipmentId), getTemperatureReadings(shipmentId), getGpsTracking(shipmentId)]);
      const summaryResponse = results[0].status === 'fulfilled' ? results[0].value : null;
      const readingsResponse = results[1].status === 'fulfilled' ? results[1].value : null;
      const gpsResponse = results[2].status === 'fulfilled' ? results[2].value : null;
      if (summaryResponse?.data) {
        setSummary(summaryResponse.data);
        setUsingDemo(false);
      }
      const list = readingsResponse?.data;
      if (Array.isArray(list)) {
        setReadings(list);
        setUsingDemo(false);
      }
      const gps = Array.isArray(gpsResponse?.data) ? gpsResponse.data.map((point: any) => [Number(point.latitude), Number(point.longitude)] as [number, number]).filter((point: [number, number]) => point.every(Number.isFinite)) : [];
      setGpsTrack(gps);
      try {
        const response = await api.get(`/timeline/${shipmentId}`);
        const rows = Array.isArray(response.data?.data) ? response.data.data : [];
        setLiveEvents(rows.map((event: any) => ({ id: `event-${event.id}`, time: event.event_time, title: event.event_title || event.event_type, detail: event.description || 'Shipment event recorded.', tone: /alert|breach|anomaly|failure/i.test(`${event.event_type} ${event.event_title}`) ? 'alert' : /deliver|status|handover/i.test(`${event.event_type} ${event.event_title}`) ? 'ok' : 'info' })));
      } catch { setLiveEvents([]); }
      setLoading(false);
  };

  useEffect(() => {
    setLoading(true); setSummary(null); setReadings([]); setGpsTrack([]); setLiveEvents(null);
    loadTelemetry();
    const interval = window.setInterval(() => {
      loadTelemetry();
      setNow(Date.now());
    }, 5000);
    return () => window.clearInterval(interval);
  }, [selectedShipmentId]);

  const runSimulation = async (triggerAnomaly = false) => {
    setSimulating(true);
    try {
      if (triggerAnomaly) await triggerAnomalyScenario(Number(selectedShipmentId) || DEMO_SHIPMENT_ID);
      else await simulateTelemetry(Number(selectedShipmentId) || DEMO_SHIPMENT_ID);
      await loadTelemetry();
      toast.success(triggerAnomaly ? 'Temperature breach scenario triggered.' : 'Telemetry sample added.');
    } catch (error: any) {
      const serverMessage = error.response?.data?.message;
      const message = serverMessage
        ? `${triggerAnomaly ? 'Breach scenario' : 'Telemetry sample'} failed: ${serverMessage}`
        : error.response
          ? `${triggerAnomaly ? 'Breach scenario' : 'Telemetry sample'} failed (HTTP ${error.response.status}).`
          : 'Could not reach the API. Start the server and try again.';
      toast.error(message, { duration: 7000 });
    } finally {
      setSimulating(false);
    }
  };

  const temperature = summary?.temperature;
  const currentTemp = Number(temperature?.current ?? activeShipment.current_temp ?? 0);
  const humidity = Number(summary?.humidity?.current ?? activeShipment.current_humidity ?? 0);
  const safeMin = Number(temperature?.safe_min ?? activeShipment.temp_min ?? 2);
  const safeMax = Number(temperature?.safe_max ?? activeShipment.temp_max ?? 6);
  const hasTemperatureReading = readings.length > 0 || activeShipment.current_temp != null;
  const inBreach = hasTemperatureReading && (temperature?.status === 'breach' || currentTemp > safeMax || currentTemp < safeMin);
  const anomalies = Number(temperature?.anomalies ?? activeShipment.active_alerts ?? 0);

  const chartData = readings.map(reading => ({
    time: new Date(reading.recorded_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    temp: Number(reading.value),
  }));

  const origin = cityCoords[activeShipment.origin_city] || [18.52, 73.85];
  const dest = cityCoords[activeShipment.destination_city] || [19.07, 72.87];
  const progress = 0.62;
  const livePos: [number, number] = gpsTrack.at(-1) || (activeShipment.current_lat != null && activeShipment.current_lng != null ? [Number(activeShipment.current_lat), Number(activeShipment.current_lng)] : [lerp(origin[0], dest[0], progress), lerp(origin[1], dest[1], progress)]);
  const markerColor = inBreach ? '#ef4444' : (statusColors[activeShipment.status] || '#0ea5e9');

  const events: FeedEvent[] = useMemo(() => {
    if (liveEvents) return liveEvents.slice(0, 10);
    if (!usingDemo) return [];
    const fromTimeline = mockTimelineEvents
      .filter(e => e.shipment_id === (Number(selectedShipmentId) || DEMO_SHIPMENT_ID))
      .map(e => ({
        id: `tl-${e.id}`,
        time: e.event_time,
        title: e.event_title,
        detail: e.description,
        tone: (e.event_type === 'alert' ? 'alert' : e.event_type === 'status_change' ? 'ok' : 'info') as FeedEvent['tone'],
      }));
    const fromAlerts = mockAlerts
      .filter(a => a.shipment_id === (Number(selectedShipmentId) || DEMO_SHIPMENT_ID))
      .map(a => ({
        id: `al-${a.id}`,
        time: a.triggered_at,
        title: a.title,
        detail: a.description,
        tone: 'alert' as const,
      }));
    return [...fromTimeline, ...fromAlerts]
      .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
      .slice(0, 10);
  }, [selectedShipmentId, liveEvents, usingDemo]);

  if (loading) {
    return (
      <div className="page-container flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3 text-slate-500">
          <div className="w-10 h-10 border-4 border-cold-200 border-t-cold-600 rounded-full animate-spin" />
          <p className="font-medium">Connecting live telemetry…</p>
        </div>
      </div>
    );
  }

  const toneClass = (tone: FeedEvent['tone']) => {
    if (tone === 'alert') return 'bg-red-50 border-red-100 text-red-600';
    if (tone === 'ok') return 'bg-green-50 border-green-100 text-green-600';
    return 'bg-slate-50 border-slate-100 text-slate-500';
  };

  return (
    <div className="page-container">
      <PageHeader
        title="Live Monitoring"
        subtitle={`${activeShipment.shipment_code} · ${activeShipment.product_name} · ${activeShipment.origin_city} → ${activeShipment.destination_city}`}
        icon={Radio}
        statusChip={{ label: usingDemo ? 'Demo telemetry · 5s refresh' : 'Live telemetry · 5s refresh', color: inBreach ? 'red' : 'green' }}
        actions={
          <div className="flex gap-2">
            <button className="btn-secondary flex items-center gap-2" onClick={() => runSimulation(true)} disabled={simulating}>
              <AlertTriangle size={16} /> Trigger Breach
            </button>
            <button className="btn-primary" onClick={() => runSimulation()} disabled={simulating}>
              {simulating ? 'Simulating…' : 'Add Telemetry'}
            </button>
          </div>
        }
      />

      <section className="card p-5">
        <div className="mb-4 flex items-end justify-between gap-3"><div><h2 className="font-semibold text-slate-800">All shipment monitoring</h2><p className="mt-1 text-sm text-slate-500">Select a shipment to inspect its detailed monitoring below.</p></div><span className="text-xs text-slate-500">{allShipments.length} shipments · updates every 15 sec</span></div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">{allShipments.map((item: any) => { const temp = item.current_temp == null ? null : Number(item.current_temp); const breach = temp != null && (temp < Number(item.temp_min) || temp > Number(item.temp_max)); return <button key={item.id} type="button" onClick={() => setSelectedShipmentId(String(item.id))} className={`rounded-xl border p-4 text-left ${String(item.id) === selectedShipmentId ? 'border-cold-400 bg-cold-50 ring-1 ring-cold-200' : 'border-slate-200'}`}><div className="flex justify-between gap-2"><div><p className="font-semibold">{item.shipment_code}</p><p className="mt-1 text-xs text-slate-500">{item.origin_city} → {item.destination_city}</p></div><StatusBadge status={item.status} /></div><div className="mt-3 grid grid-cols-3 gap-2 border-t pt-3 text-sm"><span>Temp<br/><b className={breach ? 'text-red-600' : ''}>{temp == null ? '—' : `${temp.toFixed(1)}°C`}</b></span><span>Humidity<br/><b>{item.current_humidity == null ? '—' : `${Number(item.current_humidity).toFixed(0)}%`}</b></span><span>Alerts<br/><b>{Number(item.active_alerts || 0)}</b></span></div></button>; })}</div>
        {!allShipments.length && <p className="py-6 text-center text-sm text-slate-500">No shipments available to monitor.</p>}
      </section>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={`card p-5 border-l-4 ${inBreach ? 'border-l-red-500' : 'border-l-blue-500'}`}>
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="flex items-center gap-2 text-sm font-medium"><Thermometer size={16} /> Temperature</span>
            <span className={`text-[11px] font-semibold uppercase ${inBreach ? 'text-red-600' : 'text-green-600'}`}>
              {!hasTemperatureReading ? 'Awaiting data' : inBreach ? 'Out of range' : 'In range'}
            </span>
          </div>
          <div className={`text-3xl font-bold ${inBreach ? 'text-red-600' : 'text-slate-900'}`}>{currentTemp.toFixed(1)}°C</div>
          <div className="text-xs text-slate-500 mt-2">Safe range {safeMin}°C – {safeMax}°C</div>
        </div>
        <div className="card p-5 border-l-4 border-l-cyan-500">
          <div className="flex items-center gap-2 text-slate-500 mb-2 text-sm font-medium"><Droplets size={16} /> Humidity</div>
          <div className="text-3xl font-bold text-slate-900">{humidity.toFixed(0)}%</div>
          <div className="text-xs text-slate-500 mt-2">Target &lt; 65% RH</div>
        </div>
        <div className="card p-5 border-l-4 border-l-green-500">
          <div className="flex items-center gap-2 text-slate-500 mb-2 text-sm font-medium"><Snowflake size={16} /> Reefer</div>
          <div className={`text-3xl font-bold ${inBreach ? 'text-amber-600' : 'text-green-600'}`}>{inBreach ? 'Strained' : 'Running'}</div>
          <div className="text-xs text-slate-500 mt-2">{usingDemo ? 'Simulated compressor state' : 'Unit telemetry'}</div>
        </div>
        <div className="card p-5 border-l-4 border-l-amber-500">
          <div className="flex items-center gap-2 text-slate-500 mb-2 text-sm font-medium"><DoorOpen size={16} /> Door / Anomalies</div>
          <div className={`text-3xl font-bold ${anomalies > 0 ? 'text-red-600' : 'text-slate-900'}`}>{anomalies > 0 ? `${anomalies} events` : 'Sealed'}</div>
          <div className="text-xs text-slate-500 mt-2 flex items-center gap-1">
            <Truck size={12} /> {activeShipment.vehicle_number || 'Vehicle not assigned'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-semibold text-slate-800 flex items-center gap-2">
              <MapPin size={18} className="text-cold-600" /> Live vehicle position
            </h2>
            <span className="text-xs text-slate-500">Updated {new Date(now).toLocaleTimeString()}</span>
          </div>
          <div className="h-[380px] relative">
            <MapContainer key={selectedShipmentId} center={livePos} zoom={8} style={{ height: '100%', width: '100%' }}>
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
              <Polyline positions={[origin, dest]} pathOptions={{ color: '#94a3b8', weight: 3, dashArray: '6 8' }} />
              {gpsTrack.length > 1 && <Polyline positions={gpsTrack} pathOptions={{ color: markerColor, weight: 4, opacity: 0.85 }} />}
              <CircleMarker center={origin} radius={7} pathOptions={{ color: '#0ea5e9', fillColor: '#0ea5e9', fillOpacity: 0.7 }} />
              <CircleMarker center={dest} radius={7} pathOptions={{ color: '#6366f1', fillColor: '#6366f1', fillOpacity: 0.7 }} />
              <CircleMarker
                center={livePos}
                radius={12}
                pathOptions={{ color: markerColor, fillColor: markerColor, fillOpacity: 0.35, weight: 2 }}
              />
              <Marker position={livePos}>
                <Popup>
                  <div className="text-sm">
                    <div className="font-bold text-slate-900">{activeShipment.shipment_code}</div>
                    <div className="text-slate-600">{activeShipment.product_name}</div>
                    <div className="text-slate-500 mt-1">{activeShipment.origin_city} → {activeShipment.destination_city}</div>
                    <div className="mt-1"><StatusBadge status={activeShipment.status} /></div>
                    <div className="text-xs text-slate-500 mt-1">Temp: {currentTemp.toFixed(1)}°C</div>
                  </div>
                </Popup>
              </Marker>
            </MapContainer>
          </div>
        </div>

        <div className="card p-5 flex flex-col">
          <h2 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
            <Activity size={18} className="text-navy-600" /> Event feed
          </h2>
          <div className="space-y-2.5 overflow-y-auto max-h-[340px] pr-1">
            {events.map(ev => (
              <div key={ev.id} className={`p-3 rounded-xl border ${toneClass(ev.tone)}`}>
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-800 leading-snug">{ev.title}</p>
                  <span className="text-[11px] text-slate-400 shrink-0">
                    {new Date(ev.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{ev.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-slate-800">Temperature history (24h)</h2>
          <span className="text-xs text-slate-500">{readings.length} samples</span>
        </div>
        <div className="h-[320px]">
          {!chartData.length ? <div className="flex h-full items-center justify-center text-sm text-slate-500">No temperature history recorded for this shipment in the last 24 hours.</div> :
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#64748b' }} minTickGap={24} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 15]} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} />
              <ReferenceLine y={safeMax} stroke="#ef4444" strokeDasharray="4 4" label={{ value: 'Max', fill: '#ef4444', fontSize: 11 }} />
              <ReferenceLine y={safeMin} stroke="#0ea5e9" strokeDasharray="4 4" label={{ value: 'Min', fill: '#0ea5e9', fontSize: 11 }} />
              <Line type="monotone" dataKey="temp" stroke="#0ea5e9" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
          }
        </div>
      </div>
    </div>
  );
}
