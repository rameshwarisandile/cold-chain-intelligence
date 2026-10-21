import { useState, useEffect } from 'react';
import {
  Package, AlertTriangle, Activity, TrendingDown, Clock, ShieldCheck,
  TrendingUp, TrendingUp as TrendingUpIcon, MapPin, PackageCheck,
} from 'lucide-react';
import {
  MapContainer, TileLayer, Marker, Popup, CircleMarker,
  Polyline,
} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
} from 'recharts';
import { getDashboardStats, getDashboardCharts } from '../services/dashboardService';
import { getShipments } from '../services/shipmentService';
import { getGpsTracking } from '../services/monitoringService';
import { useAuth } from '../contexts/AuthContext';
import { StatusBadge } from '../components/common/StatusBadge';
import {
  mockDashboardStats,
  mockAlerts, cityCoords, statusColors, mockShipments, getFilteredDataForRole,
} from '../data/mockData';

// Fix default marker icons
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({ iconUrl: icon, shadowUrl: iconShadow, iconSize: [25, 41], iconAnchor: [12, 41] });
L.Marker.prototype.options.icon = DefaultIcon;

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  change?: number;
  accent: string;
}

function StatCard({ label, value, icon: Icon, change, accent }: StatCardProps) {
  const positive = (change ?? 0) >= 0;
  return (
    <div className="card p-5 flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{label}</p>
        <p className="mt-1 text-3xl font-bold text-slate-900">{value}</p>
        {typeof change === 'number' && (
          <p className={`mt-1 text-xs font-semibold flex items-center gap-1 ${positive ? 'text-green-600' : 'text-red-600'}`}>
            {positive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {Math.abs(change)}% vs last week
          </p>
        )}
      </div>
      <div className={`p-3 rounded-xl ${accent} shrink-0`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(mockDashboardStats);
  const [charts, setCharts] = useState<any>({ recent_alerts: mockAlerts.slice(0, 5) });
  const [shipments, setShipments] = useState<any[]>(mockShipments);
  const [gpsTracks, setGpsTracks] = useState<Record<string, [number, number][]>>({});
  const [loading, setLoading] = useState(true);
  const [telemetryLive, setTelemetryLive] = useState(true);

  useEffect(() => {
    Promise.all([getDashboardStats(), getDashboardCharts(), getShipments({ limit: 20 })])
      .then(async ([statsRes, chartsRes, shipmentsRes]) => {
        if (statsRes?.data) setStats(statsRes.data);
        if (chartsRes?.data) setCharts(chartsRes.data);
        const list = shipmentsRes?.data;
        if (Array.isArray(list) && list.length) {
          setShipments(list);
          const tracks = await Promise.all(list.map(async (shipment: any) => {
            if (!['in_transit', 'at_risk', 'recovery', 'delayed', 'loading'].includes(shipment.status)) return [String(shipment.id), []] as const;
            try {
              const response = await getGpsTracking(Number(shipment.id));
              const points = (response?.data || []).filter((point: any) => Number.isFinite(Number(point.latitude)) && Number.isFinite(Number(point.longitude))).map((point: any) => [Number(point.latitude), Number(point.longitude)] as [number, number]);
              return [String(shipment.id), points] as const;
            } catch { return [String(shipment.id), []] as const; }
          }));
          setGpsTracks(Object.fromEntries(tracks));
        }
      })
      .catch(() => {
        // Fallback to mock data already set
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = getFilteredDataForRole(user?.role_name);
  const displayShipments = shipments.length ? shipments : filtered.shipments;
  const recentAlerts = (charts?.recent_alerts && charts.recent_alerts.length) ? charts.recent_alerts : filtered.alerts.slice(0, 5);

  const statusColorsByLabel: Record<string, string> = { in_transit: '#0ea5e9', at_risk: '#ef4444', delayed: '#f97316', recovery: '#f59e0b', delivered: '#22c55e', loading: '#6366f1', created: '#94a3b8', closed: '#64748b' };
  const statusData = Object.entries(displayShipments.reduce((counts: Record<string, number>, shipment: any) => {
    counts[shipment.status] = (counts[shipment.status] || 0) + 1;
    return counts;
  }, {})).map(([name, value]) => ({ name: name.replace(/_/g, ' ').replace(/^./, letter => letter.toUpperCase()), value, color: statusColorsByLabel[name] || '#64748b' }));
  const riskData = [
    { name: 'Low', count: displayShipments.filter(s => Number(s.risk_score || 0) < 25).length, fill: '#22c55e' },
    { name: 'Medium', count: displayShipments.filter(s => Number(s.risk_score || 0) >= 25 && Number(s.risk_score || 0) < 50).length, fill: '#f59e0b' },
    { name: 'High', count: displayShipments.filter(s => Number(s.risk_score || 0) >= 50 && Number(s.risk_score || 0) < 75).length, fill: '#f97316' },
    { name: 'Critical', count: displayShipments.filter(s => Number(s.risk_score || 0) >= 75).length, fill: '#ef4444' },
  ];

  const mapShipments = displayShipments.filter(s => (cityCoords[s.origin_city] || s.current_lat != null && s.current_lng != null || gpsTracks[String(s.id)]?.length) && ['in_transit', 'at_risk', 'recovery', 'delayed', 'loading'].includes(s.status));

  if (loading) return (
    <div className="page-container flex items-center justify-center min-h-[60vh]">
      <div className="flex flex-col items-center gap-3 text-slate-500">
        <div className="w-10 h-10 border-4 border-cold-200 border-t-cold-600 rounded-full animate-spin"></div>
        <p className="font-medium">Loading executive dashboard...</p>
      </div>
    </div>
  );

  return (
    <div className="page-container">
      {/* Greeting header */}
      <div className="rounded-3xl p-6 md:p-8 text-white shadow-xl bg-gradient-to-r from-[#0b1b3b] via-[#173d76] to-[#1573a8] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-cyan-100"><span className={`h-2 w-2 rounded-full bg-emerald-400 ${telemetryLive ? 'animate-pulse' : ''}`} />Live telemetry | {new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' })}</span>
          <h1 className="text-3xl md:text-4xl font-bold text-white mt-3">Welcome back, <span className="text-cyan-300">{user?.full_name?.split(' ')[0] || 'User'}</span></h1>
          <p className="text-sm md:text-base text-blue-100 mt-2 max-w-xl">Your cold chain is {stats.avg_protection_score}% protected. {stats.at_risk_shipments} shipments need attention right now.</p>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:gap-3 min-w-[min(100%,360px)]">
          {[[stats.active_shipments, 'IN TRANSIT', 'text-cyan-300'], [Math.max(0, stats.active_shipments - stats.at_risk_shipments), 'RECOVERED', 'text-emerald-300'], [stats.critical_alerts, 'INCIDENTS', 'text-amber-300']].map(([value, label, color]) => <div key={String(label)} className="rounded-2xl bg-white/10 border border-white/10 px-3 py-4 text-center"><div className={`text-2xl font-bold ${color}`}>{value}</div><div className="text-[10px] tracking-widest text-blue-100 mt-1">{label}</div></div>)}
        </div>
      </div>
      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard label="Active Shipments" value={stats.active_shipments} icon={Package} change={5} accent="bg-gradient-to-br from-cold-500 to-cold-700" />
        <StatCard label="At Risk" value={stats.at_risk_shipments} icon={AlertTriangle} change={-12} accent="bg-gradient-to-br from-red-500 to-red-700" />
        <StatCard label="Critical Alerts" value={stats.critical_alerts} icon={Activity} change={0} accent="bg-gradient-to-br from-amber-500 to-orange-600" />
        <StatCard label="Delayed" value={stats.delayed_shipments} icon={Clock} change={-8} accent="bg-gradient-to-br from-orange-500 to-red-500" />
        <StatCard label="Loss Prevented" value={`â‚¹${(stats.estimated_loss_inr / 100000).toFixed(1)}L`} icon={TrendingDown} change={15} accent="bg-gradient-to-br from-green-500 to-emerald-700" />
        <StatCard label="Avg Protection" value={`${stats.avg_protection_score}%`} icon={ShieldCheck} change={3} accent="bg-gradient-to-br from-navy-500 to-indigo-700" />
      </div>

      {/* Map + side panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-semibold text-slate-800 flex items-center gap-2">
              <MapPin size={18} className="text-cold-600" /> Shipment GPS Map
            </h2>
            <span className="text-xs text-slate-500">{mapShipments.length} active shipments Â· saved GPS tracks where available</span>
          </div>
          <div className="h-[420px] relative">
            <MapContainer center={[20.5937, 78.9629]} zoom={5} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; OpenStreetMap'
              />
              {mapShipments.map(s => {
                const route = gpsTracks[String(s.id)] || [];
                const lastPoint = route.at(-1);
                const cityPoint = cityCoords[s.origin_city];
                const lat = lastPoint?.[0] ?? (Number(s.current_lat) || cityPoint?.[0]);
                const lng = lastPoint?.[1] ?? (Number(s.current_lng) || cityPoint?.[1]);
                const hasGpsPosition = route.length > 0 || s.current_lat != null && s.current_lng != null;
                const color = statusColors[s.status] || '#64748b';
                return (
                  <div key={s.id}>
                    {route.length > 1 && <Polyline positions={route} pathOptions={{ color, weight: 3, opacity: 0.75 }} />}
                    <CircleMarker
                      center={[lat, lng]}
                      radius={10}
                      pathOptions={{ color, fillColor: color, fillOpacity: 0.4, weight: 2 }}
                    />
                    <Marker position={[lat, lng]}>
                      <Popup>
                        <div className="text-sm">
                          <div className="font-bold text-slate-900">{s.shipment_code}</div>
                          <div className="text-slate-600">{s.product_name}</div>
                          <div className="text-xs text-slate-500">{hasGpsPosition ? 'Last recorded GPS position' : 'Origin city; no GPS point recorded'}</div>
                          <div className="text-slate-500 mt-1">{s.origin_city} â†’ {s.destination_city}</div>
                          <div className="mt-1"><StatusBadge status={s.status} /></div>
                          <div className="text-xs text-slate-500 mt-1">Temp: {s.current_temp}Â°C</div>
                        </div>
                      </Popup>
                    </Marker>
                  </div>
                );
              })}
            </MapContainer>
          </div>
        </div>

        <div className="space-y-6">
          {/* Recent Alerts */}
          <div className="card p-5">
            <h2 className="font-semibold text-slate-800 mb-3 flex items-center justify-between">
              <span className="flex items-center gap-2"><AlertTriangle size={18} className="text-red-500" /> Recent Alerts</span>
            </h2>
            <div className="space-y-2.5 max-h-[180px] overflow-y-auto">
              {recentAlerts.map((a: any) => (
                <div key={a.id} className="flex items-start gap-2.5 p-2.5 rounded-lg bg-red-50/60 border border-red-100">
                  <AlertTriangle size={14} className="text-red-500 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-800 truncate">{a.title || a.alert_type}</div>
                    <div className="text-xs text-slate-500 truncate">{a.shipment_code} Â· {a.severity}</div>
                  </div>
                </div>
              ))}
              {!recentAlerts.length && <div className="text-sm text-slate-400 text-center py-4">No active alerts</div>}
            </div>
          </div>

          {/* Status Breakdown Donut */}
          <div className="card p-5">
            <h2 className="font-semibold text-slate-800 mb-2">Shipment Status Breakdown</h2>
            <div className="h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={2}
                  >
                    {statusData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-1.5 mt-1">
              {statusData.map(s => (
                <div key={s.name} className="flex items-center gap-1.5 text-xs text-slate-600">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: s.color }}></span>
                  <span className="truncate">{s.name}</span>
                  <span className="font-semibold ml-auto">{s.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Shipments + Risk Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-semibold text-slate-800 flex items-center gap-2">
              <PackageCheck size={18} className="text-cold-600" /> Recent Shipments
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                <tr>
                  <th className="text-left px-5 py-3 font-semibold">Shipment</th>
                  <th className="text-left px-5 py-3 font-semibold">Route</th>
                  <th className="text-left px-5 py-3 font-semibold">Temp</th>
                  <th className="text-left px-5 py-3 font-semibold">Risk</th>
                  <th className="text-left px-5 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {displayShipments.slice(0, 8).map(s => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3">
                      <div className="font-medium text-slate-900">{s.shipment_code}</div>
                      <div className="text-xs text-slate-500">{s.product_name}</div>
                    </td>
                    <td className="px-5 py-3 text-slate-600">{s.origin_city} â†’ {s.destination_city}</td>
                    <td className="px-5 py-3 text-slate-700 font-mono">{s.current_temp}Â°C</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${s.risk_score >= 70 ? 'bg-red-500' : s.risk_score >= 40 ? 'bg-amber-500' : 'bg-green-500'}`}
                            style={{ width: `${s.risk_score}%` }}
                          ></div>
                        </div>
                        <span className="text-xs text-slate-600">{s.risk_score}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3"><StatusBadge status={s.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Risk Distribution */}
        <div className="card p-5">
          <h2 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
            <TrendingUpIcon size={18} className="text-navy-600" /> Risk Distribution
          </h2>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={riskData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }}
                  cursor={{ fill: 'rgba(14,165,233,0.05)' }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={40}>
                  {riskData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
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
