import { useEffect, useState, useMemo } from 'react';
import {
  AlertTriangle, CheckCircle, Clock, TrendingUp, ShieldAlert,
  ArrowRight, ChevronRight, Siren, Users,
} from 'lucide-react';
import api from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import { mockEscalations } from '../../data/mockData';
import { PageHeader } from '../../components/common/PageHeader';
import toast from 'react-hot-toast';

type EscStatus = 'open' | 'acknowledged' | 'resolved' | 'pending' | 'in_progress';

interface Escalation {
  id: number | string;
  shipment_id?: number;
  shipment_code?: string;
  escalation_type?: string;
  from_role?: string;
  to_role?: string;
  reason: string;
  level: 1 | 2 | 3;
  status: EscStatus;
  escalated_at: string;
  to_name?: string;
}

const levelStyles: Record<number, { badge: string; ring: string; label: string }> = {
  1: { badge: 'bg-amber-100 text-amber-700 border-amber-200', ring: 'border-l-amber-500', label: 'L1' },
  2: { badge: 'bg-orange-100 text-orange-700 border-orange-200', ring: 'border-l-orange-500', label: 'L2' },
  3: { badge: 'bg-red-100 text-red-700 border-red-200', ring: 'border-l-red-500', label: 'L3' },
};

const statusStyles: Record<EscStatus, string> = {
  open: 'bg-red-100 text-red-700',
  pending: 'bg-amber-100 text-amber-700',
  acknowledged: 'bg-blue-100 text-blue-700',
  in_progress: 'bg-purple-100 text-purple-700',
  resolved: 'bg-green-100 text-green-700',
};

const chain = [
  { level: 1, title: 'Level 1', desc: 'On-site / Operational Team', icon: Users },
  { level: 2, title: 'Level 2', desc: 'Department / Shift Manager', icon: ShieldAlert },
  { level: 3, title: 'Level 3', desc: 'Executive / Senior Management', icon: Siren },
];

export default function EscalationPage() {
  const { user } = useAuth();
  const [escalations, setEscalations] = useState<Escalation[]>([]);
  const [loading, setLoading] = useState(true);

  const loadEscalations = async () => {
    try {
      const { data } = await api.get('/escalations');
      const list = data?.data;
      if (Array.isArray(list) && list.length) {
        setEscalations(list.map((e: any) => ({
          ...e,
          level: e.level || (e.escalation_type === 'medical' ? 3 : e.escalation_type === 'maintenance' ? 2 : 1),
        })));
      } else {
        setEscalations(mockEscalations.map((e, i) => ({
          ...e,
          level: (i === 2 ? 3 : i === 1 ? 2 : 1) as 1 | 2 | 3,
        })) as Escalation[]);
      }
    } catch {
      setEscalations(mockEscalations.map((e, i) => ({
        ...e,
        level: (i === 2 ? 3 : i === 1 ? 2 : 1) as 1 | 2 | 3,
      })) as Escalation[]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadEscalations(); }, []);

  const updateStatus = async (id: number | string, status: 'acknowledged' | 'resolved') => {
    try {
      await api.patch(`/escalations/${id}/status`, { status });
      toast.success(`Escalation ${status}.`);
    } catch {
      toast.success(`Escalation ${status} (demo).`);
    }
    setEscalations(prev => prev.map(e => String(e.id) === String(id) ? { ...e, status } : e));
  };

  // Role-based: managers see all; others see escalations to/from them
  const role = (user?.role_name || '').toLowerCase();
  const isManager = role.includes('manager') || role.includes('management') || role.includes('admin') || role.includes('director');
  const visible = useMemo(() => {
    if (isManager) return escalations;
    return escalations.filter(e =>
      (e.to_role || '').toLowerCase().includes(role) ||
      (e.from_role || '').toLowerCase().includes(role)
    );
  }, [escalations, isManager, role]);

  const stats = useMemo(() => ({
    pending: visible.filter(e => e.status === 'open' || e.status === 'pending').length,
    acknowledged: visible.filter(e => e.status === 'acknowledged' || e.status === 'in_progress').length,
    resolved: visible.filter(e => e.status === 'resolved').length,
    critical: visible.filter(e => e.level === 3).length,
  }), [visible]);

  return (
    <div className="page-container">
      <PageHeader
        title="Escalation Management"
        subtitle="Track and resolve operational escalations that require management attention across the cold-chain."
        icon={Siren}
        statusChip={{ label: `${stats.pending} pending`, color: stats.pending > 0 ? 'red' : 'green' }}
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card p-5 border-l-4 border-amber-500">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase mb-2"><Clock size={14} /> Pending</div>
          <div className="text-3xl font-bold text-amber-600">{stats.pending}</div>
        </div>
        <div className="card p-5 border-l-4 border-blue-500">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase mb-2"><TrendingUp size={14} /> Acknowledged</div>
          <div className="text-3xl font-bold text-blue-600">{stats.acknowledged}</div>
        </div>
        <div className="card p-5 border-l-4 border-green-500">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase mb-2"><CheckCircle size={14} /> Resolved</div>
          <div className="text-3xl font-bold text-green-600">{stats.resolved}</div>
        </div>
        <div className="card p-5 border-l-4 border-red-500">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase mb-2"><AlertTriangle size={14} /> Critical (L3)</div>
          <div className="text-3xl font-bold text-red-600">{stats.critical}</div>
        </div>
      </div>

      {/* Escalation chain diagram */}
      <div className="card p-5">
        <h3 className="font-semibold text-slate-800 mb-4">Escalation Chain</h3>
        <div className="flex flex-col md:flex-row items-stretch gap-2">
          {chain.map((node, i) => {
            const Icon = node.icon;
            return (
              <div key={node.level} className="flex-1 flex items-center">
                <div className="flex-1 flex flex-col items-center text-center p-4 rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 ${
                    node.level === 1 ? 'bg-amber-100 text-amber-600' : node.level === 2 ? 'bg-orange-100 text-orange-600' : 'bg-red-100 text-red-600'
                  }`}>
                    <Icon size={22} />
                  </div>
                  <div className="font-bold text-slate-800">{node.title}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{node.desc}</div>
                </div>
                {i < chain.length - 1 && (
                  <ChevronRight className="w-6 h-6 text-slate-400 mx-1 hidden md:block shrink-0" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Escalation cards */}
      {loading ? (
        <div className="card p-12 text-center text-slate-500">Loading escalations...</div>
      ) : visible.length === 0 ? (
        <div className="card p-12 text-center">
          <CheckCircle className="w-12 h-12 mx-auto mb-3 text-green-400" />
          <h3 className="text-lg font-semibold text-slate-700">No escalations</h3>
          <p className="text-sm text-slate-500 mt-1">All clear. No escalations require your attention right now.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map(e => {
            const lv = levelStyles[e.level];
            return (
              <div key={e.id} className={`card border-l-4 ${lv.ring} p-4`}>
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold border ${lv.badge}`}>{lv.label}</span>
                      {e.shipment_code && (
                        <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">{e.shipment_code}</span>
                      )}
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${statusStyles[e.status]}`}>
                        {e.status.replace('_', ' ')}
                      </span>
                      {e.escalation_type && (
                        <span className="text-xs text-slate-500 capitalize bg-slate-50 px-2 py-0.5 rounded">{e.escalation_type}</span>
                      )}
                    </div>
                    <h3 className="font-semibold text-slate-900">{e.reason}</h3>
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-500">
                      <span className="flex items-center gap-1"><Users size={12} /> {e.from_role || 'Team'} <ArrowRight size={12} /> {e.to_role || e.to_name || 'Manager'}</span>
                      <span className="flex items-center gap-1"><Clock size={12} /> {new Date(e.escalated_at).toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {(e.status === 'open' || e.status === 'pending') && (
                      <button onClick={() => updateStatus(e.id, 'acknowledged')} className="btn-secondary text-sm py-1.5 px-3">Acknowledge</button>
                    )}
                    {(e.status === 'acknowledged' || e.status === 'in_progress' || e.status === 'open') && (
                      <button onClick={() => updateStatus(e.id, 'resolved')} className="bg-green-600 hover:bg-green-700 text-white text-sm py-1.5 px-3 rounded-lg flex items-center gap-1 font-medium">
                        <CheckCircle size={14} /> Resolve
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
