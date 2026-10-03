import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle } from 'lucide-react';
import api from '../../utils/api';

interface Escalation {
  id: number;
  shipment_code: string;
  reason: string;
  level: number;
  status: 'pending' | 'acknowledged' | 'resolved';
  to_name?: string;
  escalated_at: string;
}

export default function EscalationPage() {
  const [escalations, setEscalations] = useState<Escalation[]>([]);
  const [loading, setLoading] = useState(true);

  const loadEscalations = async () => {
    try {
      const { data } = await api.get('/escalations');
      setEscalations(data.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadEscalations(); }, []);

  const updateStatus = async (id: number, status: 'acknowledged' | 'resolved') => {
    await api.patch(`/escalations/${id}/status`, { status });
    loadEscalations();
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Escalation</h1>
        <p className="mt-1 text-sm text-slate-600">Review operational issues that require management attention.</p>
      </div>
      {loading ? <div className="p-6 text-slate-500">Loading escalations...</div> : escalations.length === 0 ? <div className="rounded-lg border border-amber-200 bg-amber-50 p-6 text-amber-900">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 shrink-0" size={20} />
          <div>
            <h2 className="font-semibold">No escalations loaded</h2>
            <p className="mt-1 text-sm">Escalations will appear here when a critical alert, overdue action, or failed recovery is recorded.</p>
          </div>
        </div>
      </div> : <div className="overflow-x-auto rounded-lg bg-white shadow"><table className="min-w-full text-sm"><thead className="bg-slate-50 text-left"><tr><th className="px-4 py-3">Shipment</th><th className="px-4 py-3">Reason</th><th className="px-4 py-3">Route</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Action</th></tr></thead><tbody className="divide-y">{escalations.map(item => <tr key={item.id}><td className="px-4 py-3 font-medium">{item.shipment_code}</td><td className="px-4 py-3">{item.reason}</td><td className="px-4 py-3">Level {item.level} to {item.to_name || 'manager'}</td><td className="px-4 py-3 capitalize">{item.status}</td><td className="px-4 py-3">{item.status === 'pending' && <button onClick={() => updateStatus(item.id, 'acknowledged')} className="text-blue-600">Acknowledge</button>}{item.status === 'acknowledged' && <button onClick={() => updateStatus(item.id, 'resolved')} className="flex items-center gap-1 text-green-600"><CheckCircle size={16} /> Resolve</button>}</td></tr>)}</tbody></table></div>}
    </div>
  );
}
