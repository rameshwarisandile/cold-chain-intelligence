import { useState, useEffect } from 'react';
import { Package, AlertTriangle, Activity, TrendingDown } from 'lucide-react';
import { StatCard } from '../components/common/StatCard';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import { getDashboardStats, getDashboardCharts } from '../services/dashboardService';
import { getShipments } from '../services/shipmentService';

let DefaultIcon = L.icon({ iconUrl: icon, shadowUrl: iconShadow, iconSize: [25,41], iconAnchor: [12,41] });
L.Marker.prototype.options.icon = DefaultIcon;

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [charts, setCharts] = useState<any>(null);
  const [shipments, setShipments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getDashboardStats(), getDashboardCharts(), getShipments({ limit: 20 })]).then(([statsResponse, chartsResponse, shipmentsResponse]) => {
      setStats(statsResponse.data);
      setCharts(chartsResponse.data);
      setShipments(shipmentsResponse.data || []);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-6">Loading dashboard...</div>;

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <span className="text-xs font-medium text-cyan-700 bg-cyan-50 border border-cyan-100 rounded px-3 py-2">Database telemetry connected</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Active Shipments" value={stats?.active_shipments || "0"} icon={Package} change={5} color="blue" />
        <StatCard label="At Risk" value={stats?.at_risk_shipments || "0"} icon={AlertTriangle} change={-12} color="red" />
        <StatCard label="Critical Alerts" value={stats?.critical_alerts || "0"} icon={Activity} change={0} color="amber" />
        <StatCard label="Est. Loss Prevented" value={`₹${stats?.estimated_loss_inr || "0"}`} icon={TrendingDown} change={15} color="green" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded shadow p-0 overflow-hidden h-[400px]">
          <div className="p-4 border-b border-slate-200">
            <h2 className="font-semibold text-slate-800">Live Shipments Map</h2>
          </div>
          <MapContainer center={[20.5937, 78.9629]} zoom={5} style={{ height: 'calc(100% - 57px)', width: '100%' }}>
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {shipments.filter(shipment => shipment.current_lat && shipment.current_lng).map(shipment => <Marker key={shipment.id} position={[Number(shipment.current_lat), Number(shipment.current_lng)]}><Popup>{shipment.shipment_code}: {shipment.origin_city} to {shipment.destination_city}</Popup></Marker>)}
          </MapContainer>
        </div>

        <div className="bg-white rounded shadow p-4 h-[400px] flex flex-col">
          <h2 className="font-semibold text-slate-800 border-b border-slate-200 pb-2 mb-2">Recent Alerts</h2>
          <div className="flex-1 overflow-y-auto space-y-3">
            {(charts?.recent_alerts || []).map((alert: any) => (
              <div key={alert.id} className="p-3 bg-red-50 rounded-lg border border-red-100 flex items-start gap-3">
                <AlertTriangle className="text-red-500 shrink-0 mt-0.5" size={16} />
                <div>
                  <div className="text-sm font-medium text-red-900">{alert.title || alert.alert_type}</div>
                  <div className="text-xs text-red-700 mt-1">{alert.shipment_code} · {alert.description || 'Operational alert'}</div>
                  <div className="text-xs text-slate-500 mt-1">{alert.triggered_at ? new Date(alert.triggered_at).toLocaleString() : 'Recent'}</div>
                </div>
              </div>
            ))}
            {!charts?.recent_alerts?.length && <div className="p-8 text-center text-slate-500">No active alerts.</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
