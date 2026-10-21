import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle, Clock, Plus, Search, Eye, IndianRupee, Package } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';

type Incident = { id: number; incident_code: string; title: string; incident_type: string; status: string; severity: string; detected_at: string; shipment_code?: string; estimated_loss_value?: number };
const statusTone: Record<string, string> = { open: 'bg-rose-50 text-rose-700', investigating: 'bg-amber-50 text-amber-700', resolved: 'bg-emerald-50 text-emerald-700', closed: 'bg-slate-100 text-slate-600' };
const severityTone: Record<string, string> = { critical: 'text-rose-700', high: 'text-orange-700', medium: 'text-amber-700', low: 'text-slate-500' };

export default function IncidentListPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [shipments, setShipments] = useState<any[]>([]);
  const [form, setForm] = useState({ shipment_id: '', incident_type: 'temperature_breach', severity: 'high', title: '', description: '' });

  const refresh = async () => {
    setLoading(true);
    try { const res = await api.get('/incidents', { params: { limit: 100 } }); setIncidents(res.data?.data || []); }
    catch { toast.error('Incident records could not be loaded.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { refresh(); api.get('/shipments', { params: { limit: 100 } }).then(res => { const rows = res.data?.data || []; setShipments(rows); if (rows[0]) setForm(current => ({ ...current, shipment_id: String(rows[0].id) })); }).catch(() => undefined); }, []);

  const filtered = useMemo(() => incidents.filter(item => `${item.incident_code} ${item.title} ${item.shipment_code || ''} ${item.incident_type}`.toLowerCase().includes(query.toLowerCase())), [incidents, query]);
  const totalLoss = incidents.reduce((sum, item) => sum + Number(item.estimated_loss_value || 0), 0);
  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.shipment_id) { toast.error('Create or select a shipment first.'); return; }
    try { await api.post('/incidents', { ...form, shipment_id: Number(form.shipment_id) }); toast.success('Incident recorded.'); setShowForm(false); setForm(current => ({ ...current, title: '', description: '' })); await refresh(); }
    catch { toast.error('Incident could not be saved. Check the selected type and shipment.'); }
  };

  return <div className="page-container space-y-6">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-wider text-cold-700">Operations / Recovery</p><h1 className="mt-1 text-2xl font-bold text-slate-900">Incidents &amp; Loss</h1><p className="mt-1 max-w-2xl text-sm text-slate-500">Track cold-chain failures, investigation status and recorded product loss. Open a record to document damage, recovery and evidence.</p></div><button onClick={() => setShowForm(true)} className="btn-primary inline-flex items-center gap-2"><Plus size={16}/> Report incident</button></div>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[['Open', incidents.filter(i => i.status === 'open').length, AlertCircle, 'text-rose-600'], ['Investigating', incidents.filter(i => i.status === 'investigating').length, Clock, 'text-amber-600'], ['Resolved / closed', incidents.filter(i => ['resolved', 'closed'].includes(i.status)).length, CheckCircle, 'text-emerald-600'], ['Estimated loss', `₹${totalLoss.toLocaleString('en-IN')}`, IndianRupee, 'text-cold-700']].map(([label, value, Icon, color]: any) => <div className="card flex items-center justify-between p-5" key={label}><div><p className="text-sm text-slate-500">{label}</p><p className="mt-1 text-2xl font-semibold text-slate-900">{value}</p></div><Icon className={color} size={22}/></div>)}
    </div>
    <section className="card overflow-hidden"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4"><h2 className="font-semibold text-slate-800">Incident register <span className="ml-1 text-sm font-normal text-slate-400">{filtered.length}</span></h2><div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search incidents or shipments" className="input pl-9"/></div></div>
      {loading ? <div className="p-12 text-center text-sm text-slate-500">Loading incident records…</div> : filtered.length === 0 ? <div className="p-12 text-center"><Package className="mx-auto text-slate-300" size={30}/><h3 className="mt-3 font-semibold text-slate-700">No incidents recorded</h3><p className="mt-1 text-sm text-slate-500">Incidents are temperature breaches, reefer faults, door events, route deviations, delays or handling issues.</p></div> : <div className="overflow-x-auto"><table className="w-full min-w-[800px] text-left"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>{['Incident / shipment','Type','Severity','Status','Detected','Est. loss',''].map(label => <th className="px-5 py-3 font-medium" key={label}>{label}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{filtered.map(item => <tr key={item.id} className="hover:bg-slate-50/70"><td className="px-5 py-4"><p className="font-medium text-slate-800">{item.title}</p><p className="mt-0.5 text-xs text-slate-400">{item.incident_code} · {item.shipment_code || 'Shipment'}</p></td><td className="px-5 py-4 text-sm capitalize text-slate-600">{item.incident_type.replaceAll('_', ' ')}</td><td className={`px-5 py-4 text-sm font-medium capitalize ${severityTone[item.severity] || 'text-slate-600'}`}>{item.severity}</td><td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${statusTone[item.status] || statusTone.closed}`}>{item.status}</span></td><td className="px-5 py-4 text-sm text-slate-500">{item.detected_at ? new Date(item.detected_at).toLocaleString() : '—'}</td><td className="px-5 py-4 text-sm text-slate-600">{Number(item.estimated_loss_value || 0) ? `₹${Number(item.estimated_loss_value).toLocaleString('en-IN')}` : 'Not assessed'}</td><td className="px-5 py-4"><Link to={`/incidents/${item.id}`} className="inline-flex items-center gap-1 text-sm font-medium text-cold-700 hover:text-cold-900"><Eye size={15}/> Details</Link></td></tr>)}</tbody></table></div>}
    </section>
    {showForm && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"><form onSubmit={handleCreate} className="w-full max-w-lg space-y-4 rounded-xl bg-white p-6 shadow-xl"><div><h2 className="text-lg font-semibold">Report a cold-chain incident</h2><p className="text-sm text-slate-500">Choose the affected shipment and record what happened.</p></div><label className="block text-sm">Shipment<select required value={form.shipment_id} onChange={e => setForm({...form, shipment_id:e.target.value})} className="input mt-1"><option value="">Select shipment</option>{shipments.map(s => <option key={s.id} value={s.id}>{s.shipment_code}</option>)}</select></label><label className="block text-sm">Incident type<select value={form.incident_type} onChange={e => setForm({...form, incident_type:e.target.value})} className="input mt-1">{[['temperature_breach','Temperature breach'],['reefer_failure','Reefer failure'],['door_event','Door event'],['route_deviation','Route deviation'],['delay','Delay'],['handling_issue','Handling issue']].map(([value,label]) => <option value={value} key={value}>{label}</option>)}</select></label><div className="grid grid-cols-2 gap-3"><label className="block text-sm">Severity<select value={form.severity} onChange={e => setForm({...form, severity:e.target.value})} className="input mt-1">{['low','medium','high','critical'].map(value => <option key={value}>{value}</option>)}</select></label><label className="block text-sm">Title<input required value={form.title} onChange={e => setForm({...form, title:e.target.value})} className="input mt-1"/></label></div><label className="block text-sm">What happened?<textarea value={form.description} onChange={e => setForm({...form, description:e.target.value})} rows={3} className="input mt-1"/></label><div className="flex justify-end gap-2"><button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button><button className="btn-primary">Save incident</button></div></form></div>}
  </div>;
}
