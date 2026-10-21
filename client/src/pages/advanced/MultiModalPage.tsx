import { useEffect, useMemo, useState, type ComponentType, type FormEvent } from 'react';
import { Truck, Ship, Plane, Plus, Warehouse, Train, Clock, Thermometer, X, MapPin, Route } from 'lucide-react';
import api from '../../utils/api';
import { mockTransportLegs, mockShipments } from '../../data/mockData';
import { PageHeader } from '../../components/common/PageHeader';
import toast from 'react-hot-toast';

type LegStatus = 'completed' | 'active' | 'in_progress' | 'pending' | string;

interface TransportLeg {
  id: number | string;
  shipment_id?: number;
  mode: string;
  origin: string;
  destination: string;
  carrier?: string;
  status: LegStatus;
  temp_min?: number;
  temp_max?: number;
  started_at?: string | null;
  ended_at?: string | null;
  vehicle?: string;
}

interface LegForm {
  mode: string;
  origin: string;
  destination: string;
  carrier: string;
}

const MODE_META: Record<string, { label: string; icon: ComponentType<{ className?: string }>; color: string; bg: string }> = {
  road: { label: 'Road', icon: Truck, color: 'text-blue-600', bg: 'bg-blue-100' },
  truck: { label: 'Road', icon: Truck, color: 'text-blue-600', bg: 'bg-blue-100' },
  ship: { label: 'Sea', icon: Ship, color: 'text-cyan-700', bg: 'bg-cyan-100' },
  sea: { label: 'Sea', icon: Ship, color: 'text-cyan-700', bg: 'bg-cyan-100' },
  air: { label: 'Air', icon: Plane, color: 'text-indigo-600', bg: 'bg-indigo-100' },
  plane: { label: 'Air', icon: Plane, color: 'text-indigo-600', bg: 'bg-indigo-100' },
  train: { label: 'Rail', icon: Train, color: 'text-amber-700', bg: 'bg-amber-100' },
  rail: { label: 'Rail', icon: Train, color: 'text-amber-700', bg: 'bg-amber-100' },
  cold_storage: { label: 'Cold Storage', icon: Warehouse, color: 'text-cold-700', bg: 'bg-cold-100' },
};

const statusStyle = (status: string) => {
  const s = status.toLowerCase().replace(' ', '_');
  if (s === 'completed') return 'badge-green';
  if (s === 'active' || s === 'in_progress') return 'badge-blue';
  return 'badge-gray';
};

const normalizeStatus = (status: string) => status.toLowerCase().replace(/\s+/g, '_');

export default function MultiModalPage() {
  const [legs, setLegs] = useState<TransportLeg[]>(mockTransportLegs.filter(l => l.shipment_id === 2));
  const [shipmentId, setShipmentId] = useState<number>(2);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<LegForm>({ mode: 'road', origin: '', destination: '', carrier: '' });

  const shipment = mockShipments.find(s => s.id === shipmentId) || mockShipments[1];

  useEffect(() => {
    api.get('/shipments', { params: { limit: 1 } })
      .then(async response => {
        const found = response.data?.data?.[0];
        if (!found) return;
        setShipmentId(found.id);
        const legsResponse = await api.get(`/shipments/${found.id}/legs`);
        const list = legsResponse.data?.data;
        if (Array.isArray(list) && list.length) {
          setLegs(list);
        } else {
          setLegs(mockTransportLegs.filter(l => l.shipment_id === found.id || l.shipment_id === 2));
        }
      })
      .catch(() => {
        setLegs(mockTransportLegs.filter(l => l.shipment_id === 2));
      });
  }, []);

  const completed = legs.filter(l => normalizeStatus(l.status) === 'completed').length;
  const progressPct = legs.length ? Math.round((completed / legs.length) * 100) : 0;
  const activeIndex = legs.findIndex(l => ['active', 'in_progress'].includes(normalizeStatus(l.status)));

  const journeyNodes = useMemo(() => {
    if (!legs.length) return [];
    const nodes: string[] = [legs[0].origin];
    legs.forEach(l => {
      if (nodes[nodes.length - 1] !== l.destination) nodes.push(l.destination);
    });
    return nodes;
  }, [legs]);

  const addLeg = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.origin.trim() || !form.destination.trim()) {
      toast.error('Origin and destination are required.');
      return;
    }
    setSaving(true);
    const payload: TransportLeg = {
      id: `local-${Date.now()}`,
      shipment_id: shipmentId,
      mode: form.mode,
      origin: form.origin.trim(),
      destination: form.destination.trim(),
      carrier: form.carrier.trim() || 'Unassigned carrier',
      status: 'pending',
      temp_min: shipment.temp_min,
      temp_max: shipment.temp_max,
      started_at: null,
      ended_at: null,
    };
    try {
      await api.post(`/shipments/${shipmentId}/legs`, payload);
    } catch {
      /* local add */
    }
    setLegs(prev => [...prev, payload]);
    setShowAdd(false);
    setForm({ mode: 'road', origin: '', destination: '', carrier: '' });
    setSaving(false);
    toast.success('Transport leg added.');
  };

  return (
    <div className="page-container">
      <PageHeader
        title="Multi-Modal Journey"
        subtitle={`${shipment.shipment_code} · ${shipment.product_name} · ${shipment.origin_city} → ${shipment.destination_city}`}
        icon={Route}
        statusChip={{ label: `${completed}/${legs.length || 0} legs complete`, color: 'cold' }}
        actions={
          <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add Leg
          </button>
        }
      />

      <div className="card p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-slate-800">Journey progress</h2>
          <span className="text-sm font-bold text-cold-700">{progressPct}%</span>
        </div>
        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden mb-8">
          <div className="h-full bg-gradient-to-r from-cold-500 to-navy-600 rounded-full transition-all" style={{ width: `${progressPct}%` }} />
        </div>

        <div className="overflow-x-auto pb-2">
          <div className="flex items-center min-w-[640px]">
            {journeyNodes.map((node, i) => {
              const done = i < completed || (activeIndex >= 0 && i <= activeIndex);
              return (
                <div key={`${node}-${i}`} className="flex items-center flex-1 last:flex-none">
                  <div className="flex flex-col items-center min-w-[120px]">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                      done ? 'bg-cold-600 border-cold-600 text-white' : 'bg-white border-slate-200 text-slate-400'
                    }`}>
                      <MapPin className="w-4 h-4" />
                    </div>
                    <p className="mt-2 text-xs font-semibold text-slate-700 text-center max-w-[130px]">{node}</p>
                  </div>
                  {i < journeyNodes.length - 1 && (
                    <div className={`h-0.5 flex-1 mx-1 ${i < completed ? 'bg-cold-500' : 'bg-slate-200'}`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {legs.map((leg, idx) => {
          const meta = MODE_META[leg.mode] || MODE_META.road;
          const Icon = meta.icon;
          const active = ['active', 'in_progress'].includes(normalizeStatus(leg.status));
          return (
            <div key={leg.id} className={`card p-5 ${active ? 'ring-2 ring-cold-400' : ''}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-xl ${meta.bg} ${meta.color} flex items-center justify-center`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 font-semibold uppercase tracking-wide">Leg {idx + 1} · {meta.label}</p>
                    <h3 className="font-bold text-slate-900 leading-tight">{leg.origin}</h3>
                    <p className="text-sm text-slate-500">→ {leg.destination}</p>
                  </div>
                </div>
                <span className={statusStyle(leg.status)}>{leg.status.replace('_', ' ')}</span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-slate-500">
                <div className="flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5" />
                  <span className="truncate">{leg.vehicle || leg.carrier || '—'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Thermometer className="w-3.5 h-3.5" />
                  {leg.temp_min ?? '—'}° to {leg.temp_max ?? '—'}°C
                </div>
                <div className="flex items-center gap-1.5 col-span-2">
                  <Clock className="w-3.5 h-3.5" />
                  {leg.started_at ? new Date(leg.started_at).toLocaleString() : 'Not started'}
                  {leg.ended_at ? ` · ended ${new Date(leg.ended_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ''}
                </div>
              </div>
            </div>
          );
        })}
        {!legs.length && (
          <div className="card p-10 col-span-full text-center text-slate-400">
            No transport legs yet. Add the first leg to start the journey.
          </div>
        )}
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-slate-900">Add transport leg</h2>
              <button type="button" onClick={() => setShowAdd(false)} className="btn-ghost p-1.5">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={addLeg} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Mode of transport</label>
                <select
                  className="input"
                  value={form.mode}
                  onChange={e => setForm({ ...form, mode: e.target.value })}
                >
                  <option value="road">Truck / Road</option>
                  <option value="ship">Ship</option>
                  <option value="air">Air</option>
                  <option value="train">Train</option>
                  <option value="cold_storage">Cold Storage</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Origin</label>
                <input className="input" value={form.origin} onChange={e => setForm({ ...form, origin: e.target.value })} placeholder="e.g. Pune Cold Storage Hub" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Destination</label>
                <input className="input" value={form.destination} onChange={e => setForm({ ...form, destination: e.target.value })} placeholder="e.g. Mumbai Dairy Receiving" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Carrier / vehicle</label>
                <input className="input" value={form.carrier} onChange={e => setForm({ ...form, carrier: e.target.value })} placeholder="Optional" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Adding…' : 'Add Leg'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
