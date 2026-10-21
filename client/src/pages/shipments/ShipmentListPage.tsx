import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Plus, Search, RefreshCw, SlidersHorizontal, Eye } from 'lucide-react';
import { StatusBadge } from '../../components/common/StatusBadge';
import { getShipments } from '../../services/shipmentService';

export default function ShipmentListPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [shipments, setShipments] = useState<any[]>([]);
  const [search, setSearch] = useState(() => new URLSearchParams(location.search).get('search') || '');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');

  const loadShipments = () => {
    setLoading(true);
    getShipments({ search: search || undefined, status: status || undefined, origin: origin || undefined, destination: destination || undefined })
      .then(response => { setShipments(response.data || []); setError(''); })
      .catch(() => setError('Unable to load shipments. Check the API connection.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { const timer = window.setTimeout(loadShipments, 250); return () => window.clearTimeout(timer); }, [search, status, origin, destination]);

  const formatEta = (value?: string) => value ? new Date(value).toLocaleString([], { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Not scheduled';

  return (
    <div className="page-container">
      <div className="flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-end">
        <div><p className="text-xs font-semibold tracking-widest text-cold-700 uppercase">Operations / Cold chain</p><h1 className="text-3xl font-bold text-slate-900 mt-1">Shipments</h1><p className="text-sm text-slate-500 mt-1">Manage, monitor and protect temperature-sensitive shipments across their complete logistics journey.</p></div>
        <Link to="/shipments/create" className="btn-primary flex items-center gap-2"><Plus size={16} /> Create Shipment</Link>
      </div>

      <div className="card">
        <div className="p-4 border-b border-slate-200 flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input type="text" value={search} onChange={event => setSearch(event.target.value)} placeholder="Search shipment ID, product, origin, destination..." className="input pl-10" />
          </div>
          <div className="flex flex-wrap gap-2">
            <select value={status} onChange={event => setStatus(event.target.value)} className="input w-auto"><option value="">All status</option><option value="created">Planned</option><option value="loading">Ready for pickup</option><option value="in_transit">In transit</option><option value="at_risk">At risk</option><option value="delayed">Delayed</option><option value="delivered">Delivered</option></select>
            <input value={origin} onChange={event => setOrigin(event.target.value)} placeholder="Origin" className="input w-32" />
            <input value={destination} onChange={event => setDestination(event.target.value)} placeholder="Destination" className="input w-32" />
            <button onClick={loadShipments} className="btn-secondary flex items-center gap-2" title="Refresh shipments"><RefreshCw size={16} /> Refresh</button>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 font-medium">Shipment ID</th>
                <th className="px-6 py-3 font-medium">Product</th>
                <th className="px-6 py-3 font-medium">Route</th>
                <th className="px-6 py-3 font-medium">Mode</th>
                <th className="px-6 py-3 font-medium">Condition</th>
                <th className="px-6 py-3 font-medium">Protection</th>
                <th className="px-6 py-3 font-medium">ETA</th>
                <th className="px-6 py-3 font-medium">Status</th>
                <th className="px-6 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {shipments.map(s => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-semibold text-cold-700">{s.shipment_code}</td>
                  <td className="px-6 py-4"><div className="font-medium text-slate-800">{s.product_name}</div><div className="text-xs text-slate-500">{s.category_name || 'Uncategorized'} · {s.quantity} {s.unit || 'kg'}</div></td>
                  <td className="px-6 py-4 text-slate-500">{s.origin_city} → {s.destination_city}</td>
                  <td className="px-6 py-4">Road</td>
                  <td className="px-6 py-4"><div>{s.current_temp == null ? '—' : `${Number(s.current_temp).toFixed(1)}°C`}</div><div className="text-xs text-slate-500">{s.current_humidity == null ? 'No humidity' : `${Number(s.current_humidity).toFixed(0)}% RH`}</div></td>
                  <td className="px-6 py-4"><span className={`font-semibold ${Number(s.risk_score) >= 70 ? 'text-red-600' : Number(s.risk_score) >= 40 ? 'text-amber-600' : 'text-emerald-600'}`}>{s.risk_score == null ? '—' : `${Math.max(0, 100 - Number(s.risk_score)).toFixed(0)}`}</span><div className="text-xs text-slate-500">protection</div></td>
                  <td className="px-6 py-4 text-xs text-slate-600">{formatEta(s.expected_delivery)}</td>
                  <td className="px-6 py-4"><StatusBadge status={s.status} /></td>
                  <td className="px-6 py-4">
                    <button onClick={() => navigate(`/shipments/${s.id}`)} className="text-cold-700 hover:text-cold-900 inline-flex items-center gap-1 font-medium"><Eye size={15} /> Open</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {loading && <div className="p-8 text-center text-slate-500">Loading shipments...</div>}
          {error && <div className="p-8 text-center text-red-600">{error}</div>}
          {!loading && !error && shipments.length === 0 && <div className="p-10 text-center text-slate-500"><SlidersHorizontal className="mx-auto mb-2 text-slate-400" size={24} /><p className="font-medium">No shipments match these filters.</p><p className="text-sm mt-1">Try clearing a filter or create a new shipment.</p></div>}
        </div>
      </div>
    </div>
  );
}
