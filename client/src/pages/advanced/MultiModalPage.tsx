import { useEffect, useMemo, useState, type ComponentType, type FormEvent } from 'react';
import { Truck, Ship, Plane, Plus, Warehouse, Train, Clock, Thermometer, X, MapPin, Route } from 'lucide-react';
import api from '../../utils/api';
import { PageHeader } from '../../components/common/PageHeader';
import toast from 'react-hot-toast';

type LegStatus = 'completed' | 'active' | 'in_progress' | 'pending' | string;

interface TransportLeg {
  id: number | string;
  shipment_id?: number;
  leg_order?: number;
  mode: string;
  origin: string;
  destination: string;
  carrier?: string;
  carrier_name?: string;
  status: LegStatus;
  temp_min?: number;
  temp_max?: number;
  temperature_requirement?: number;
  started_at?: string | null;
  ended_at?: string | null;
  completed_at?: string | null;
  vehicle?: string;
  vehicle_number?: string;
  notes?: string;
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
  sea: { label: 'Sea', icon: Ship, color: 'text-cyan-700', bg: 'bg-cyan-100' },
  air: { label: 'Air', icon: Plane, color: 'text-indigo-600', bg: 'bg-indigo-100' },
  plane: { label: 'Air', icon: Plane, color: 'text-indigo-600', bg: 'bg-indigo-100' },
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

function normalizeLeg(row: any): TransportLeg {
  return {
    ...row,
    id: row.id,
    mode: row.mode === 'ship' ? 'sea' : row.mode === 'train' ? 'rail' : row.mode,
    origin: row.origin || 'Origin not recorded',
    destination: row.destination || 'Destination not recorded',
    carrier: row.carrier_name || row.carrier || row.vehicle_number || row.vehicle || '',
    vehicle: row.vehicle_number || row.vehicle || '',
    status: row.status || 'pending',
    started_at: row.started_at || null,
    ended_at: row.completed_at || row.ended_at || null,
    temperature_requirement: row.temperature_requirement == null ? undefined : Number(row.temperature_requirement),
  };
}

function processSteps(mode: string) {
  switch (mode) {
    case 'sea': return ['Port loading', 'Ocean transit', 'Port arrival & handover'];
    case 'air': return ['Cargo acceptance', 'Flight transit', 'Arrival & clearance'];
    case 'rail': return ['Rail loading', 'Rail transit', 'Terminal handover'];
    case 'cold_storage': return ['Facility check-in', 'Temperature-monitored storage', 'Release & handover'];
    default: return ['Pickup & dispatch', 'Road transit', 'Destination handover'];
  }
}

export default function MultiModalPage() {
  const [legs, setLegs] = useState<TransportLeg[]>([]);
  const [shipment, setShipment] = useState<any>(null);
  const [shipmentId, setShipmentId] = useState<number | null>(null);
  const [selectedLegId, setSelectedLegId] = useState<number | string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<LegForm>({ mode: 'road', origin: '', destination: '', carrier: '' });

  useEffect(() => {
    api.get('/shipments', { params: { limit: 1 } })
      .then(async response => {
        const found = response.data?.data?.[0];
        if (!found) return;
        setShipment(found);
        setShipmentId(found.id);
        const legsResponse = await api.get(`/shipments/${found.id}/legs`);
        const list = Array.isArray(legsResponse.data?.data) ? legsResponse.data.data.map(normalizeLeg) : [];
        setLegs(list);
        setSelectedLegId(list.find((leg: TransportLeg) => ['active', 'in_progress'].includes(normalizeStatus(leg.status)))?.id ?? list[0]?.id ?? null);
      })
      .catch(() => toast.error('Journey legs could not be loaded. Check the API connection.'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (selectedLegId != null && !legs.some(leg => String(leg.id) === String(selectedLegId))) setSelectedLegId(legs[0]?.id ?? null);
  }, [legs, selectedLegId]);

  const completed = legs.filter(l => normalizeStatus(l.status) === 'completed').length;
  const progressPct = legs.length ? Math.round((completed / legs.length) * 100) : 0;
  const activeIndex = legs.findIndex(l => ['active', 'in_progress'].includes(normalizeStatus(l.status)));
  const selectedLeg = legs.find(leg => String(leg.id) === String(selectedLegId));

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
    const payload = {
      leg_order: legs.length + 1,
      mode: form.mode === 'ship' ? 'sea' : form.mode === 'train' ? 'rail' : form.mode,
      origin: form.origin.trim(),
      destination: form.destination.trim(),
      carrier_name: form.carrier.trim() || null,
      temperature_requirement: shipment?.target_temp ?? null,
      notes: null,
    };
    try {
      if (!shipmentId) throw new Error('No shipment is selected for this journey.');
      const response = await api.post(`/shipments/${shipmentId}/legs`, payload);
      const createdId = response.data?.legId;
      const legsResponse = await api.get(`/shipments/${shipmentId}/legs`);
      const refreshedLegs = Array.isArray(legsResponse.data?.data) ? legsResponse.data.data.map(normalizeLeg) : [];
      setLegs(refreshedLegs);
      const newLeg = refreshedLegs.find((leg: TransportLeg) => String(leg.id) === String(createdId)) || refreshedLegs.at(-1);
      setSelectedLegId(newLeg?.id ?? null);
      setShowAdd(false);
      setForm({ mode: 'road', origin: '', destination: '', carrier: '' });
      toast.success('Transport leg added. Select a leg below to review its process.');
    } catch (error: any) {
      toast.error(error?.response?.data?.message || error?.message || 'Transport leg could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-container">
      <PageHeader
        title="Multi-Modal Journey"
        subtitle={shipment ? `${shipment.shipment_code} / ${shipment.product_name} / ${shipment.origin_city} to ${shipment.destination_city}` : "Select a shipment to view its transport legs."}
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

        {loading ? <div className="flex h-24 items-center justify-center gap-3 text-sm text-slate-500"><span className="h-5 w-5 animate-spin rounded-full border-2 border-blue-100 border-t-blue-600" />Loading journey legs…</div> : <div className="overflow-x-auto pb-2">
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
        </div>}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {legs.map((leg, idx) => {
          const meta = MODE_META[leg.mode] || MODE_META.road;
          const Icon = meta.icon;
          const active = ['active', 'in_progress'].includes(normalizeStatus(leg.status));
          return (
            <button type="button" key={leg.id} aria-pressed={String(selectedLegId) === String(leg.id)} onClick={() => setSelectedLegId(leg.id)} className={`card w-full p-5 text-left transition-all ${String(selectedLegId) === String(leg.id) ? 'border-blue-300 ring-2 ring-blue-100 shadow-md' : active ? 'ring-1 ring-cold-200' : 'hover:border-slate-300'}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-xl ${meta.bg} ${meta.color} flex items-center justify-center`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 font-semibold uppercase tracking-wide">Leg {leg.leg_order || idx + 1} / {meta.label}</p>
                    <h3 className="font-bold text-slate-900 leading-tight">{leg.origin}</h3>
                    <p className="text-sm text-slate-500">→ {leg.destination}</p>
                  </div>
                </div>
                <span className={statusStyle(leg.status)}>{normalizeStatus(leg.status).replace(/_/g, ' ')}</span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-xs text-slate-500">
                <div className="flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5" />
                  <span className="truncate">{leg.vehicle || leg.carrier || '—'}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Thermometer className="w-3.5 h-3.5" />
                  {leg.temp_min != null && leg.temp_max != null ? `${leg.temp_min}° to ${leg.temp_max}°C` : leg.temperature_requirement != null ? `Target ${leg.temperature_requirement}°C` : 'No setpoint recorded'}
                </div>
                <div className="flex items-center gap-1.5 col-span-2">
                  <Clock className="w-3.5 h-3.5" />
                  {leg.started_at ? new Date(leg.started_at).toLocaleString() : 'Not started'}
                  {leg.ended_at ? ` · ended ${new Date(leg.ended_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : ''}
                </div>
              </div>
              <span className={`mt-4 inline-flex items-center gap-1 text-xs font-semibold ${String(selectedLegId) === String(leg.id) ? 'text-blue-700' : 'text-slate-400'}`}>{String(selectedLegId) === String(leg.id) ? 'Viewing leg process' : 'View this leg process'} <span aria-hidden="true">→</span></span>
            </button>
          );
        })}
        {!legs.length && (
          <div className="card p-10 col-span-full text-center text-slate-400">
            No transport legs yet. Add the first leg to start the journey.
          </div>
        )}
      </div>

      {selectedLeg && (() => {
        const meta = MODE_META[selectedLeg.mode] || MODE_META.road;
        const ModeIcon = meta.icon;
        const stageLabels = processSteps(selectedLeg.mode);
        const status = normalizeStatus(selectedLeg.status);
        const isComplete = status === 'completed';
        const isMoving = ['active', 'in_progress', 'in_transit'].includes(status);
        const currentStage = isComplete ? stageLabels.length : isMoving ? (selectedLeg.started_at ? 1 : 0) : -1;
        return <section className="card overflow-hidden" aria-live="polite">
          <div className="flex flex-col gap-4 border-b border-slate-100 bg-gradient-to-r from-blue-50/80 to-white p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-center gap-3"><span className={`flex h-10 w-10 items-center justify-center rounded-xl ${meta.bg} ${meta.color}`}><ModeIcon className="h-5 w-5" /></span><div><p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-700">Selected leg process</p><h2 className="mt-0.5 font-semibold text-slate-900">Leg {selectedLeg.leg_order || legs.findIndex(leg => leg.id === selectedLeg.id) + 1}: {selectedLeg.origin} <span className="text-slate-400">→</span> {selectedLeg.destination}</h2></div></div>
            <span className={statusStyle(selectedLeg.status)}>{status.replace(/_/g, ' ')}</span>
          </div>
          <div className="p-5 sm:p-6">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {stageLabels.map((label, index) => {
                const done = isComplete || currentStage > index;
                const current = !isComplete && currentStage === index;
                return <div key={label} className={`relative rounded-xl border p-4 ${done ? 'border-emerald-200 bg-emerald-50/60' : current ? 'border-blue-200 bg-blue-50/70' : 'border-slate-200 bg-slate-50/70'}`}>
                  {index < stageLabels.length - 1 && <span aria-hidden="true" className="absolute -right-3 top-1/2 z-10 hidden h-px w-3 bg-slate-200 sm:block" />}
                  <div className="flex items-center gap-2"><span className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${done ? 'bg-emerald-600 text-white' : current ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-500'}`}>{done ? '✓' : index + 1}</span><span className="text-sm font-semibold text-slate-800">{label}</span></div>
                  <p className={`mt-2 pl-8 text-xs ${done ? 'text-emerald-700' : current ? 'text-blue-700' : 'text-slate-400'}`}>{done ? 'Completed' : current ? 'In progress' : 'Upcoming'}</p>
                  {index === 0 && selectedLeg.started_at && <p className="mt-1 pl-8 text-[11px] text-slate-500">Started {new Date(selectedLeg.started_at).toLocaleString()}</p>}
                  {index === stageLabels.length - 1 && selectedLeg.ended_at && <p className="mt-1 pl-8 text-[11px] text-slate-500">Completed {new Date(selectedLeg.ended_at).toLocaleString()}</p>}
                </div>;
              })}
            </div>
            <div className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 text-sm sm:grid-cols-3">
              <div><p className="text-xs text-slate-400">Transport mode</p><p className="mt-1 font-medium text-slate-700">{meta.label}</p></div>
              <div><p className="text-xs text-slate-400">Carrier / vehicle</p><p className="mt-1 font-medium text-slate-700">{selectedLeg.carrier || selectedLeg.vehicle || 'Not assigned'}</p></div>
              <div><p className="text-xs text-slate-400">Temperature control</p><p className="mt-1 inline-flex items-center gap-1.5 font-medium text-slate-700"><Thermometer size={14} className="text-blue-600" />{selectedLeg.temperature_requirement != null ? `Target ${selectedLeg.temperature_requirement}°C` : selectedLeg.temp_min != null && selectedLeg.temp_max != null ? `${selectedLeg.temp_min}° to ${selectedLeg.temp_max}°C` : 'No setpoint recorded'}</p></div>
            </div>
            {selectedLeg.notes && <p className="mt-4 rounded-lg bg-slate-50 p-3 text-sm leading-5 text-slate-600">{selectedLeg.notes}</p>}
          </div>
        </section>;
      })()}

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
