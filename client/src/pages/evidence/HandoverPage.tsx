import React, { useState, useEffect, useMemo } from 'react';
import {
  Users, Plus, CheckCircle, AlertTriangle, X, MapPin, Clock,
  Thermometer, Package, ArrowRight, ShieldCheck,
} from 'lucide-react';
import api from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import { mockHandovers, getFilteredDataForRole } from '../../data/mockData';
import { PageHeader } from '../../components/common/PageHeader';
import toast from 'react-hot-toast';

type Condition = 'excellent' | 'good' | 'fair' | 'poor' | 'damaged' | 'temperature_excursion' | 'unknown';
type Packaging = 'intact' | 'damaged' | 'compromised' | 'unknown';

interface Handover {
  id?: number;
  _id?: string;
  shipment_id?: number;
  shipment_code?: string;
  shipmentCode?: string;
  from_name?: string;
  fromParty?: string;
  to_name?: string;
  toParty?: string;
  location: string;
  shipment_condition?: Condition;
  condition?: Condition;
  packaging_status?: Packaging;
  temperature_at_handover?: number;
  quantity_at_handover?: number;
  notes?: string;
  handover_time?: string;
  timestamp?: string;
  confirmed?: boolean;
  is_confirmed?: boolean;
}

const conditionMeta: Record<Condition, { badge: string; label: string }> = {
  excellent: { badge: 'bg-emerald-100 text-emerald-700 border-emerald-200', label: 'Excellent' },
  good: { badge: 'bg-green-100 text-green-700 border-green-200', label: 'Good' },
  fair: { badge: 'bg-amber-100 text-amber-700 border-amber-200', label: 'Fair' },
  poor: { badge: 'bg-orange-100 text-orange-700 border-orange-200', label: 'Poor' },
  damaged: { badge: 'bg-red-100 text-red-700 border-red-200', label: 'Damaged' },
  temperature_excursion: { badge: 'bg-red-100 text-red-700 border-red-200', label: 'Temp Excursion' },
  unknown: { badge: 'bg-slate-100 text-slate-600 border-slate-200', label: 'Unknown' },
};

const packagingMeta: Record<Packaging, string> = {
  intact: 'bg-green-100 text-green-700',
  damaged: 'bg-red-100 text-red-700',
  compromised: 'bg-amber-100 text-amber-700',
  unknown: 'bg-slate-100 text-slate-600',
};

const HandoverPage = () => {
  const { user } = useAuth();
  const [handovers, setHandovers] = useState<Handover[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchHandovers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/handover');
      const data = res.data?.data;
      if (Array.isArray(data) && data.length) {
        setHandovers(data);
      } else {
        setHandovers(getFilteredDataForRole(user?.role_name).handovers as unknown as Handover[]);
      }
    } catch {
      setHandovers(getFilteredDataForRole(user?.role_name).handovers as unknown as Handover[]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchHandovers(); /* eslint-disable-next-line */ }, []);

  const confirmHandover = async (id: string | number) => {
    try {
      await api.patch(`/handover/${id}/confirm`);
      toast.success('Handover confirmed.');
    } catch {
      toast.success('Handover confirmed (demo).');
    }
    setHandovers(prev => prev.map(h => (String(h.id || h._id) === String(id) ? { ...h, confirmed: true, is_confirmed: true } : h)));
  };

  const createHandover = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    try {
      await api.post('/handover', Object.fromEntries(formData));
      toast.success('Handover recorded.');
      setShowModal(false);
      fetchHandovers();
    } catch {
      const newHandover: Handover = {
        id: Date.now(),
        shipment_code: String(formData.get('shipmentCode')),
        from_name: String(formData.get('fromParty')),
        to_name: String(formData.get('toParty')),
        location: String(formData.get('location')),
        shipment_condition: formData.get('condition') as Condition,
        packaging_status: formData.get('packaging') as Packaging,
        temperature_at_handover: Number(formData.get('temperature')),
        quantity_at_handover: Number(formData.get('quantity')),
        notes: String(formData.get('notes') || ''),
        handover_time: String(formData.get('timestamp')),
        is_confirmed: false,
      };
      setHandovers(prev => [newHandover, ...prev]);
      setShowModal(false);
      toast.success('Handover recorded (demo).');
    }
  };

  // Role-based: Warehouse/Receiver see pending handovers for them prominently
  const role = (user?.role_name || '').toLowerCase();
  const isWarehouseOrReceiver = role.includes('warehouse') || role.includes('receiver') || role.includes('cold storage') || role.includes('retail');

  const sorted = useMemo(() => {
    // Pending first, then by time
    return [...handovers].sort((a, b) => {
      const aPending = !(a.confirmed || a.is_confirmed) ? 0 : 1;
      const bPending = !(b.confirmed || b.is_confirmed) ? 0 : 1;
      if (aPending !== bPending) return aPending - bPending;
      return new Date(b.handover_time || b.timestamp || 0).getTime() - new Date(a.handover_time || a.timestamp || 0).getTime();
    });
  }, [handovers]);

  const stats = useMemo(() => ({
    total: handovers.length,
    pending: handovers.filter(h => !(h.confirmed || h.is_confirmed)).length,
    issues: handovers.filter(h => {
      const c = h.shipment_condition || h.condition;
      return c === 'damaged' || c === 'temperature_excursion' || c === 'poor';
    }).length,
    completed: handovers.filter(h => h.confirmed || h.is_confirmed).length,
  }), [handovers]);

  return (
    <div className="page-container">
      <PageHeader
        title="Custody Handovers"
        subtitle="Record and verify custody transfers between parties in the cold-chain, with condition and temperature checks."
        icon={Users}
        actions={
          <button onClick={() => setShowModal(true)}
            className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors font-medium">
            <Plus size={18} /> Record Handover
          </button>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card p-5 border-l-4 border-purple-500">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase mb-2"><Users size={14} /> Total</div>
          <div className="text-3xl font-bold text-slate-900">{stats.total}</div>
        </div>
        <div className="card p-5 border-l-4 border-amber-500">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase mb-2"><Clock size={14} /> Pending Confirmation</div>
          <div className="text-3xl font-bold text-amber-600">{stats.pending}</div>
        </div>
        <div className="card p-5 border-l-4 border-red-500">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase mb-2"><AlertTriangle size={14} /> Reported Issues</div>
          <div className="text-3xl font-bold text-red-600">{stats.issues}</div>
        </div>
        <div className="card p-5 border-l-4 border-green-500">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase mb-2"><CheckCircle size={14} /> Completed</div>
          <div className="text-3xl font-bold text-green-600">{stats.completed}</div>
        </div>
      </div>

      {/* Handover cards */}
      {loading ? (
        <div className="card p-12 text-center text-slate-500">Loading handovers...</div>
      ) : sorted.length === 0 ? (
        <div className="card p-12 text-center">
          <Users className="w-12 h-12 mx-auto mb-3 text-slate-300" />
          <h3 className="text-lg font-semibold text-slate-700">No handovers recorded</h3>
          <p className="text-sm text-slate-500 mt-1">Record a new custody handover to get started.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map(h => {
            const isConfirmed = h.confirmed || h.is_confirmed;
            const from = h.from_name || h.fromParty || 'Unknown';
            const to = h.to_name || h.toParty || 'Unknown';
            const code = h.shipment_code || h.shipmentCode || `SHIP-${h.shipment_id}`;
            const time = h.handover_time || h.timestamp;
            const condition = (h.shipment_condition || h.condition || 'unknown') as Condition;
            const packaging = (h.packaging_status || 'unknown') as Packaging;
            const condMeta = conditionMeta[condition];
            const hasIssue = condition === 'damaged' || condition === 'temperature_excursion' || condition === 'poor';
            // Role-based highlight for warehouse/receiver
            const forMe = isWarehouseOrReceiver && !isConfirmed;
            return (
              <div key={h.id || h._id} className={`card p-5 ${forMe ? 'ring-2 ring-purple-200' : ''}`}>
                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="font-mono text-sm font-semibold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">{code}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold border ${condMeta.badge}`}>{condMeta.label}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${packagingMeta[packaging]}`}>
                        Packaging: {packaging}
                      </span>
                      {isConfirmed ? (
                        <span className="badge-green flex items-center gap-1"><CheckCircle size={12} /> Confirmed</span>
                      ) : (
                        <span className="badge-amber flex items-center gap-1"><Clock size={12} /> Pending</span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-sm text-slate-700">
                      <span className="font-medium">{from}</span>
                      <ArrowRight size={14} className="text-slate-400" />
                      <span className="font-medium">{to}</span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3 text-xs">
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <MapPin size={13} className="text-slate-400" /> {h.location || 'N/A'}
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <Clock size={13} className="text-slate-400" /> {time ? new Date(time).toLocaleString() : 'N/A'}
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <Thermometer size={13} className="text-slate-400" /> {h.temperature_at_handover != null ? `${h.temperature_at_handover}°C` : 'N/A'}
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <Package size={13} className="text-slate-400" /> {h.quantity_at_handover != null ? h.quantity_at_handover.toLocaleString() : 'N/A'} units
                      </div>
                    </div>
                    {h.notes && (
                      <div className="mt-2 text-xs text-slate-500 italic">Notes: {h.notes}</div>
                    )}
                  </div>
                  <div className="shrink-0">
                    {!isConfirmed ? (
                      <button onClick={() => confirmHandover(h.id || h._id || '')}
                        className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center gap-1.5 font-medium text-sm">
                        <ShieldCheck size={16} /> Confirm
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400 font-medium">Verified transfer</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Record Handover modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-4 border-b sticky top-0 bg-white">
              <h2 className="text-lg font-bold">Record Custody Handover</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
            </div>
            <form onSubmit={createHandover} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">Shipment Code</label>
                <input name="shipmentCode" required className="input mt-1" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">From Party</label>
                  <input name="fromParty" required className="input mt-1" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">To Party</label>
                  <input name="toParty" required className="input mt-1" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Location</label>
                <input name="location" required className="input mt-1" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Condition</label>
                  <select name="condition" required className="input mt-1">
                    <option value="excellent">Excellent</option>
                    <option value="good">Good</option>
                    <option value="fair">Fair</option>
                    <option value="poor">Poor</option>
                    <option value="damaged">Damaged</option>
                    <option value="temperature_excursion">Temperature Excursion</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Packaging Status</label>
                  <select name="packaging" required className="input mt-1">
                    <option value="intact">Intact</option>
                    <option value="damaged">Damaged</option>
                    <option value="compromised">Compromised</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700">Temperature at Handover (°C)</label>
                  <input type="number" step="0.1" name="temperature" required className="input mt-1" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Quantity</label>
                  <input type="number" name="quantity" required className="input mt-1" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Notes (Optional)</label>
                <textarea name="notes" rows={2} className="input mt-1"></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Timestamp</label>
                <input type="datetime-local" name="timestamp" defaultValue={new Date().toISOString().slice(0, 16)} required className="input mt-1" />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium">Record</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default HandoverPage;
