import React, { useState, useEffect, useMemo } from 'react';
import {
  CheckCircle, Clock, Plus, Search, Filter, X, UserCheck,
  AlertTriangle, Calendar, ArrowRight, Check, Flag,
} from 'lucide-react';
import api from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import { mockActions, getFilteredDataForRole } from '../../data/mockData';
import { PageHeader } from '../../components/common/PageHeader';
import toast from 'react-hot-toast';

type ActionStatus = 'assigned' | 'accepted' | 'in_progress' | 'completed' | 'verified';
type Priority = 'critical' | 'high' | 'medium' | 'low';

interface ActionItem {
  id: number | string;
  title: string;
  shipment: string;
  shipment_id?: number;
  assigned_to?: string;
  assignedTo: string;
  priority: Priority;
  deadline: string;
  status: ActionStatus;
  instructions?: string;
}

const columns: { key: ActionStatus; label: string; color: string; accent: string }[] = [
  { key: 'assigned', label: 'Assigned', color: 'bg-slate-100 text-slate-700', accent: 'border-t-slate-400' },
  { key: 'accepted', label: 'Accepted', color: 'bg-blue-100 text-blue-700', accent: 'border-t-blue-500' },
  { key: 'in_progress', label: 'In Progress', color: 'bg-amber-100 text-amber-700', accent: 'border-t-amber-500' },
  { key: 'completed', label: 'Completed', color: 'bg-green-100 text-green-700', accent: 'border-t-green-500' },
  { key: 'verified', label: 'Verified', color: 'bg-purple-100 text-purple-700', accent: 'border-t-purple-500' },
];

const priorityBadge: Record<Priority, string> = {
  critical: 'bg-red-100 text-red-700 border-red-200',
  high: 'bg-orange-100 text-orange-700 border-orange-200',
  medium: 'bg-amber-100 text-amber-700 border-amber-200',
  low: 'bg-blue-100 text-blue-700 border-blue-200',
};

const nextStatusMap: Record<ActionStatus, ActionStatus | null> = {
  assigned: 'accepted',
  accepted: 'in_progress',
  in_progress: 'completed',
  completed: 'verified',
  verified: null,
};

const ActionsPage = () => {
  const { user } = useAuth();
  const [actions, setActions] = useState<ActionItem[]>([]);
  const [filterStatus, setFilterStatus] = useState<ActionStatus | ''>('');
  const [filterPriority, setFilterPriority] = useState<Priority | ''>('');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [verifyId, setVerifyId] = useState<string | number | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchActions = async () => {
    setLoading(true);
    try {
      const res = await api.get('/actions');
      const data = res.data?.data;
      if (Array.isArray(data) && data.length) {
        setActions(data.map((a: any) => ({
          ...a,
          assignedTo: a.assigned_to || a.assignedTo,
        })));
      } else {
        setActions(getFilteredDataForRole(user?.role_name).actions as unknown as ActionItem[]);
      }
    } catch {
      setActions(getFilteredDataForRole(user?.role_name).actions as unknown as ActionItem[]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchActions(); /* eslint-disable-next-line */ }, []);

  const updateStatus = async (id: string | number, status: ActionStatus) => {
    if (status === 'verified') setVerifyId(null);
    try {
      await api.patch(`/actions/${id}`, { status });
      toast.success(`Action marked as ${status.replace('_', ' ')}.`);
    } catch {
      toast.success(`Action marked as ${status.replace('_', ' ')} (demo).`);
    }
    setActions(prev => prev.map(a => (String(a.id) === String(id) ? { ...a, status } : a)));
  };

  const createAction = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    try {
      await api.post('/actions', Object.fromEntries(formData));
      toast.success('Action created.');
      setShowModal(false);
      fetchActions();
    } catch {
      toast.success('Action created (demo).');
      setShowModal(false);
      setActions(prev => [...prev, {
        id: Date.now(),
        title: String(formData.get('title')),
        shipment: String(formData.get('shipment')),
        assignedTo: String(formData.get('assignedTo')),
        priority: formData.get('priority') as Priority,
        deadline: String(formData.get('deadline')),
        status: 'assigned',
      }]);
    }
  };

  const filtered = useMemo(() => {
    return actions.filter(a =>
      (!filterStatus || a.status === filterStatus) &&
      (!filterPriority || a.priority === filterPriority) &&
      (!search || (a.shipment || '').toLowerCase().includes(search.toLowerCase()) || a.title.toLowerCase().includes(search.toLowerCase()))
    );
  }, [actions, filterStatus, filterPriority, search]);

  const grouped = useMemo(() => {
    const map: Record<ActionStatus, ActionItem[]> = {
      assigned: [], accepted: [], in_progress: [], completed: [], verified: [],
    };
    filtered.forEach(a => { if (map[a.status]) map[a.status].push(a); });
    return map;
  }, [filtered]);

  const currentUserName = user?.full_name || '';

  const isOverdue = (deadline: string) => {
    if (!deadline) return false;
    return new Date(deadline).getTime() < Date.now();
  };

  const stats = useMemo(() => ({
    total: actions.length,
    inProgress: actions.filter(a => a.status === 'in_progress').length,
    overdue: actions.filter(a => isOverdue(a.deadline) && a.status !== 'verified' && a.status !== 'completed').length,
    completed: actions.filter(a => a.status === 'completed' || a.status === 'verified').length,
  }), [actions]);

  return (
    <div className="page-container">
      <PageHeader
        title="Action Tracking"
        subtitle="Manage and track rescue and operational actions across your cold-chain shipments."
        icon={CheckCircle}
        actions={
          <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
            <Plus size={18} /> Create Action
          </button>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card p-5 border-l-4 border-slate-500">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Total Actions</p>
          <p className="mt-1 text-3xl font-bold text-slate-900">{stats.total}</p>
        </div>
        <div className="card p-5 border-l-4 border-amber-500">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">In Progress</p>
          <p className="mt-1 text-3xl font-bold text-amber-600">{stats.inProgress}</p>
        </div>
        <div className="card p-5 border-l-4 border-red-500">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Overdue</p>
          <p className="mt-1 text-3xl font-bold text-red-600">{stats.overdue}</p>
        </div>
        <div className="card p-5 border-l-4 border-green-500">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Completed</p>
          <p className="mt-1 text-3xl font-bold text-green-600">{stats.completed}</p>
        </div>
      </div>

      {/* Filter bar */}
      <div className="card p-3 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by shipment or title..."
            className="pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm w-full focus:outline-none focus:ring-2 focus:ring-cold-200 focus:border-cold-400"
          />
        </div>
        <div className="relative">
          <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value as ActionStatus | '')}
            className="pl-9 pr-8 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-cold-200 focus:border-cold-400 appearance-none cursor-pointer">
            <option value="">All Statuses</option>
            {columns.map(c => <option key={c.key} value={c.key}>{c.label}</option>)}
          </select>
        </div>
        <div className="relative">
          <Flag size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <select value={filterPriority} onChange={e => setFilterPriority(e.target.value as Priority | '')}
            className="pl-9 pr-8 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-cold-200 focus:border-cold-400 appearance-none cursor-pointer">
            <option value="">All Priorities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      {/* Kanban board */}
      {loading && actions.length === 0 ? (
        <div className="card p-12 text-center text-slate-500">Loading actions...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
          {columns.map(col => (
            <div key={col.key} className={`card border-t-4 ${col.accent} p-3 flex flex-col`}>
              <div className="flex items-center justify-between px-1 pb-3 border-b border-slate-100">
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${col.color}`}>{col.label}</span>
                <span className="text-xs font-semibold text-slate-400">{grouped[col.key].length}</span>
              </div>
              <div className="mt-3 space-y-3 flex-1">
                {grouped[col.key].map(action => {
                  const assigned = action.assignedTo || action.assigned_to || 'Unassigned';
                  const isMine = currentUserName && assigned.toLowerCase().includes(currentUserName.toLowerCase().split(' ')[0]);
                  const overdue = isOverdue(action.deadline) && action.status !== 'verified' && action.status !== 'completed';
                  const next = nextStatusMap[action.status];
                  return (
                    <div
                      key={action.id}
                      className={`p-3 border rounded-xl text-sm bg-white ${isMine ? 'border-cold-300 ring-1 ring-cold-100' : 'border-slate-200'} hover:shadow-md transition-shadow`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <h4 className="font-semibold text-slate-900 leading-tight">{action.title}</h4>
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase border shrink-0 ${priorityBadge[action.priority]}`}>
                          {action.priority}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 font-mono mb-1">{action.shipment || `SHIP-${action.shipment_id}`}</div>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
                        <UserCheck size={12} />
                        <span className={isMine ? 'text-cold-700 font-semibold' : ''}>{assigned}</span>
                        {isMine && <span className="text-cold-600 font-semibold">· You</span>}
                      </div>
                      <div className={`flex items-center gap-1.5 text-xs ${overdue ? 'text-red-600 font-semibold' : 'text-slate-500'}`}>
                        <Calendar size={12} />
                        {action.deadline ? new Date(action.deadline).toLocaleString() : 'No deadline'}
                        {overdue && <AlertTriangle size={12} className="ml-1" />}
                      </div>
                      {next && (
                        <button
                          onClick={() => next === 'verified' ? setVerifyId(action.id) : updateStatus(action.id, next)}
                          className="mt-2 w-full text-xs bg-cold-50 hover:bg-cold-100 text-cold-700 font-medium py-1.5 rounded-lg flex items-center justify-center gap-1 transition-colors"
                        >
                          {next === 'verified' ? 'Verify' : `Move to ${next.replace('_', ' ')}`}
                          <ArrowRight size={12} />
                        </button>
                      )}
                    </div>
                  );
                })}
                {grouped[col.key].length === 0 && (
                  <div className="text-center text-xs text-slate-400 py-6">No actions</div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Action modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-lg font-bold">Create New Action</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
            </div>
            <form onSubmit={createAction} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">Title</label>
                <input name="title" required className="input mt-1" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Shipment Code</label>
                <input name="shipment" required className="input mt-1" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Assigned To</label>
                <input name="assignedTo" required className="input mt-1" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Priority</label>
                <select name="priority" required className="input mt-1">
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Deadline</label>
                <input type="datetime-local" name="deadline" required className="input mt-1" />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="btn-primary">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Verify modal */}
      {verifyId !== null && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 rounded-xl bg-purple-100"><CheckCircle className="w-6 h-6 text-purple-600" /></div>
              <h2 className="text-lg font-bold">Verify Action Completion</h2>
            </div>
            <p className="text-slate-600 mb-6">Are you sure you want to mark this action as verified? This cannot be undone.</p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setVerifyId(null)} className="btn-secondary">Cancel</button>
              <button onClick={() => updateStatus(verifyId, 'verified')} className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center gap-1 font-medium">
                <Check size={16} /> Verify
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ActionsPage;
