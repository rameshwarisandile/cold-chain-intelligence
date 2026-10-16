import React, { useState, useEffect } from 'react';
import {
  AlertTriangle, Thermometer, ShieldAlert, CheckSquare, Plus, Activity,
  Clock, TrendingDown, Zap, UserCheck, ArrowRight, Check, Loader2,
} from 'lucide-react';
import api from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import {
  mockShipments, mockRescueRecommendations, mockActions, getFilteredDataForRole,
} from '../../data/mockData';
import { PageHeader } from '../../components/common/PageHeader';
import toast from 'react-hot-toast';

interface Shipment {
  id: number | string;
  shipment_code: string;
  status: string;
  risk_score?: number;
  current_temp?: number;
  product_name?: string;
  origin_city?: string;
  destination_city?: string;
}

interface Recommendation {
  id: number | string;
  title: string;
  description: string;
  selected: boolean;
  priority?: 'critical' | 'high' | 'medium' | 'low';
}

interface Action {
  id: number | string;
  title: string;
  assigned_to?: string;
  assignedTo?: string;
  deadline?: string;
  status: 'assigned' | 'accepted' | 'in_progress' | 'completed' | 'verified';
  priority?: string;
  instructions?: string;
}

const actionFlow: Action['status'][] = ['assigned', 'accepted', 'in_progress', 'completed', 'verified'];

const priorityBadge: Record<string, string> = {
  critical: 'bg-red-100 text-red-700 border-red-200',
  high: 'bg-orange-100 text-orange-700 border-orange-200',
  medium: 'bg-amber-100 text-amber-700 border-amber-200',
  low: 'bg-blue-100 text-blue-700 border-blue-200',
};

const statusBadge: Record<Action['status'], string> = {
  assigned: 'bg-slate-100 text-slate-700',
  accepted: 'bg-blue-100 text-blue-700',
  in_progress: 'bg-amber-100 text-amber-700',
  completed: 'bg-green-100 text-green-700',
  verified: 'bg-purple-100 text-purple-700',
};

const RescuePage = () => {
  const { user } = useAuth();
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [selectedShipment, setSelectedShipment] = useState<string>('');
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [actions, setActions] = useState<Action[]>([]);
  const [rescueActive, setRescueActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    api.get('/shipments?status=at_risk,recovery')
      .then(res => {
        const list = res.data?.data;
        if (Array.isArray(list) && list.length) {
          setShipments(list);
        } else {
          setShipments(mockShipments.filter(s => ['at_risk', 'recovery'].includes(s.status)) as unknown as Shipment[]);
        }
      })
      .catch(() => {
        setShipments(mockShipments.filter(s => ['at_risk', 'recovery'].includes(s.status)) as unknown as Shipment[]);
      });
  }, []);

  useEffect(() => {
    if (!selectedShipment) return;
    const fetchDetails = async () => {
      setLoading(true);
      try {
        let recs: Recommendation[] = [];
        let acts: Action[] = [];
        try {
          const recRes = await api.get(`/rescue/${selectedShipment}/recommendations`);
          recs = (recRes.data?.data || []).map((r: any) => ({ ...r, selected: false }));
        } catch { /* keep empty */ }
        try {
          const actRes = await api.get(`/rescue/${selectedShipment}/actions`);
          acts = actRes.data?.data || [];
        } catch { /* keep empty */ }

        if (!recs.length) recs = mockRescueRecommendations.map((r, i) => ({ ...r, selected: false, priority: i === 0 ? 'critical' : i <= 2 ? 'high' : 'medium' }));
        if (!acts.length) {
          const mockForShip = mockActions.filter(a => String(a.shipment_id) === String(selectedShipment));
          acts = (mockForShip.length ? mockForShip : mockActions.slice(0, 3)) as unknown as Action[];
        }
        setRecommendations(recs);
        setActions(acts);
        setRescueActive(acts.length > 0);
      } catch {
        setRecommendations(mockRescueRecommendations.map((r, i) => ({ ...r, selected: false, priority: i === 0 ? 'critical' : i <= 2 ? 'high' : 'medium' })));
        setActions(mockActions.slice(0, 3) as unknown as Action[]);
        setRescueActive(true);
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [selectedShipment]);

  const toggleRecommendation = (id: number | string) => {
    setRecommendations(prev => prev.map(r => r.id === id ? { ...r, selected: !r.selected } : r));
  };

  const startRescueMode = async () => {
    setStarting(true);
    const selectedRecs = recommendations.filter(r => r.selected).map(r => r.id);
    try {
      await api.post(`/rescue/${selectedShipment}/start`, { recommendations: selectedRecs });
      const actRes = await api.get(`/rescue/${selectedShipment}/actions`);
      const acts = actRes.data?.data || mockActions.slice(0, 3);
      setActions(acts);
      setRescueActive(true);
      toast.success('Rescue mode activated.');
    } catch {
      setActions(mockActions.slice(0, 3) as unknown as Action[]);
      setRescueActive(true);
      toast.success('Rescue mode activated (demo).');
    } finally {
      setStarting(false);
    }
  };

  const updateActionStatus = async (actionId: number | string, status: Action['status']) => {
    try {
      await api.patch(`/actions/${actionId}`, { status });
      const actRes = await api.get(`/rescue/${selectedShipment}/actions`);
      if (actRes.data?.data) setActions(actRes.data.data);
    } catch {
      setActions(prev => prev.map(a => (String(a.id) === String(actionId) ? { ...a, status } : a)));
    }
    toast.success(`Action marked as ${status.replace('_', ' ')}.`);
  };

  const shipment = shipments.find(s => String(s.id) === selectedShipment);
  const currentUserName = user?.full_name || '';

  // Recovery progress: percentage of actions completed+verified
  const recoveryProgress = actions.length
    ? Math.round((actions.filter(a => a.status === 'completed' || a.status === 'verified').length / actions.length) * 100)
    : 0;

  const nextStatus = (s: Action['status']): Action['status'] | null => {
    const idx = actionFlow.indexOf(s);
    return idx >= 0 && idx < actionFlow.length - 1 ? actionFlow[idx + 1] : null;
  };

  return (
    <div className="page-container">
      <PageHeader
        title="Rescue Mode"
        subtitle="Command center for at-risk shipments. Activate recovery protocols and track rescue actions in real time."
        icon={ShieldAlert}
        statusChip={{ label: rescueActive ? 'Rescue Active' : 'Standby', color: rescueActive ? 'red' : 'cold' }}
        actions={
          <div className="flex items-center gap-2">
            <select
              value={selectedShipment}
              onChange={e => setSelectedShipment(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-cold-200 focus:border-cold-400 min-w-[220px]"
            >
              <option value="">Select at-risk shipment...</option>
              {shipments.map(s => (
                <option key={s.id} value={s.id}>
                  {s.shipment_code} — {s.product_name || ''} (risk {s.risk_score ?? '?'})
                </option>
              ))}
            </select>
          </div>
        }
      />

      {!selectedShipment || !shipment ? (
        <div className="card p-16 text-center">
          <ShieldAlert className="w-16 h-16 mx-auto mb-4 text-slate-300" />
          <h3 className="text-lg font-semibold text-slate-700">Select an at-risk shipment</h3>
          <p className="text-sm text-slate-500 mt-1">Choose a shipment from the dropdown to view rescue recommendations and active actions.</p>
        </div>
      ) : (
        <>
          {/* Top stat cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="card p-5 border-l-4 border-orange-500">
              <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase tracking-wide mb-2">
                <Thermometer size={14} /> Current Temp
              </div>
              <div className="text-3xl font-bold text-orange-600">{shipment.current_temp?.toFixed(1)}°C</div>
            </div>
            <div className="card p-5 border-l-4 border-red-500">
              <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase tracking-wide mb-2">
                <AlertTriangle size={14} /> Risk Level
              </div>
              <div className="text-3xl font-bold text-red-600">
                {shipment.risk_score ?? '--'}
                <span className="text-base text-slate-400 font-medium ml-1">/100</span>
              </div>
            </div>
            <div className="card p-5 border-l-4 border-blue-500">
              <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase tracking-wide mb-2">
                <Activity size={14} /> Status
              </div>
              <div className="text-2xl font-bold text-blue-600 uppercase">{shipment.status.replace('_', ' ')}</div>
            </div>
            <div className="card p-5 border-l-4 border-purple-500">
              <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase tracking-wide mb-2">
                <TrendingDown size={14} /> Recovery Progress
              </div>
              <div className="text-3xl font-bold text-purple-600">{recoveryProgress}%</div>
            </div>
          </div>

          {/* Recovery progress bar */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-slate-700">Recovery Monitoring</span>
              <span className="text-sm text-slate-500">{actions.filter(a => a.status === 'completed' || a.status === 'verified').length} / {actions.length} actions resolved</span>
            </div>
            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-green-500 rounded-full transition-all duration-500"
                style={{ width: `${recoveryProgress}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recommended Actions */}
            <div className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold flex items-center gap-2 text-slate-800">
                  <CheckSquare className="text-cold-600" size={20} /> Recommended Actions
                </h2>
                <span className="text-xs text-slate-400">{recommendations.filter(r => r.selected).length} selected</span>
              </div>

              {loading ? (
                <div className="text-slate-500 py-8 text-center">Loading recommendations...</div>
              ) : recommendations.length === 0 ? (
                <div className="text-slate-500 py-8 text-center">No recommendations available.</div>
              ) : (
                <div className="space-y-3">
                  {recommendations.map(rec => (
                    <label
                      key={rec.id}
                      className={`flex items-start gap-3 p-4 border rounded-xl cursor-pointer transition-all ${
                        rec.selected ? 'border-cold-300 bg-cold-50/50' : 'border-slate-200 hover:bg-slate-50'
                      } ${rescueActive ? 'opacity-60 cursor-not-allowed' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={rec.selected}
                        onChange={() => toggleRecommendation(rec.id)}
                        disabled={rescueActive}
                        className="mt-1 h-5 w-5 text-cold-600 rounded border-slate-300 focus:ring-cold-500"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-semibold text-slate-900">{rec.title}</h3>
                          {rec.priority && (
                            <span className={`px-2 py-0.5 rounded-full text-xs font-bold uppercase border ${priorityBadge[rec.priority]}`}>
                              {rec.priority}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-slate-600 mt-1">{rec.description}</p>
                      </div>
                    </label>
                  ))}

                  {!rescueActive && (
                    <button
                      onClick={startRescueMode}
                      disabled={starting}
                      className="w-full mt-4 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-red-600/20 transition-all disabled:opacity-60"
                    >
                      {starting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5" />}
                      Start Rescue Mode
                    </button>
                  )}
                  {rescueActive && (
                    <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium flex items-center gap-2">
                      <AlertTriangle size={16} /> Rescue mode is active for this shipment.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Active Rescue Actions */}
            <div className="card p-6">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-800">
                <Activity className="text-amber-600" size={20} /> Active Rescue Actions
              </h2>

              {actions.length === 0 ? (
                <div className="text-slate-500 py-12 text-center border-2 border-dashed border-slate-200 rounded-xl">
                  No active rescue actions yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {actions.map(action => {
                    const assigned = action.assigned_to || action.assignedTo || 'Unassigned';
                    const isMine = currentUserName && assigned.toLowerCase().includes(currentUserName.toLowerCase().split(' ')[0]);
                    const next = nextStatus(action.status);
                    return (
                      <div
                        key={action.id}
                        className={`p-4 border rounded-xl border-l-4 ${isMine ? 'border-l-cold-500 bg-cold-50/30' : 'border-l-slate-300'}`}
                      >
                        <div className="flex justify-between items-start gap-2 mb-2">
                          <h3 className="font-bold text-slate-900">{action.title}</h3>
                          <span className={`px-2 py-0.5 text-xs font-semibold rounded-full capitalize ${statusBadge[action.status]}`}>
                            {action.status.replace('_', ' ')}
                          </span>
                        </div>
                        {action.instructions && (
                          <p className="text-sm text-slate-600 mb-2">{action.instructions}</p>
                        )}
                        <div className="text-xs text-slate-500 space-y-0.5 mb-3">
                          <div className="flex items-center gap-1.5">
                            <UserCheck size={12} /> Assigned to: <strong className={isMine ? 'text-cold-700' : 'text-slate-700'}>{assigned}</strong>
                            {isMine && <span className="ml-1 text-cold-600 font-semibold">(You)</span>}
                          </div>
                          {action.deadline && (
                            <div className="flex items-center gap-1.5">
                              <Clock size={12} /> Deadline: {new Date(action.deadline).toLocaleString()}
                            </div>
                          )}
                        </div>
                        {/* Status flow dots */}
                        <div className="flex items-center gap-1 mb-3">
                          {actionFlow.map((s, i) => {
                            const currentIdx = actionFlow.indexOf(action.status);
                            const done = i <= currentIdx;
                            return (
                              <div key={s} className="flex items-center gap-1 flex-1">
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                                  done ? 'bg-green-500 text-white' : 'bg-slate-200 text-slate-500'
                                }`}>
                                  {done ? <Check size={12} /> : i + 1}
                                </div>
                                {i < actionFlow.length - 1 && (
                                  <div className={`flex-1 h-0.5 ${i < currentIdx ? 'bg-green-500' : 'bg-slate-200'}`} />
                                )}
                              </div>
                            );
                          })}
                        </div>
                        {next && (
                          <div className="flex justify-end">
                            <button
                              onClick={() => updateActionStatus(action.id, next)}
                              className="text-sm bg-cold-600 hover:bg-cold-700 text-white py-1.5 px-3 rounded-lg flex items-center gap-1 font-medium"
                            >
                              Mark {next.replace('_', ' ')} <ArrowRight size={14} />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default RescuePage;
