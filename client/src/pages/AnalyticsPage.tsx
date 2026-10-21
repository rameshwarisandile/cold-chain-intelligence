import { useEffect, useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Download, LoaderCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';

const COLORS = ['#0284c7', '#f97316', '#dc2626', '#16a34a', '#7c3aed'];
const unwrap = (response: any) => response?.data?.data ?? [];
const exportCsv = (filename: string, rows: any[]) => {
  if (!rows.length) { toast.error('No analytics data available to export.'); return; }
  const keys = [...new Set(rows.flatMap(row => Object.keys(row)))];
  const csv = [keys, ...rows.map(row => keys.map(key => row[key] ?? ''))].map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a'); link.href = url; link.download = filename; link.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export default function AnalyticsPage() {
  const [range, setRange] = useState('30');
  const [metrics, setMetrics] = useState<Record<string, any[]>>({});
  const [loading, setLoading] = useState(true);
  const rangeDates = useMemo(() => {
    const end = new Date(); const start = new Date(); start.setDate(end.getDate() - Number(range));
    return { startDate: start.toISOString().slice(0, 10), endDate: end.toISOString().slice(0, 10) };
  }, [range]);

  useEffect(() => {
    setLoading(true);
    const requests: [string, Promise<any>][] = [
      ['volume', api.get('/analytics/shipment-volume', { params: rangeDates })],
      ['risk', api.get('/analytics/risk-distribution')],
      ['temperature', api.get('/analytics/temperature-breaches')],
      ['incidents', api.get('/analytics/incidents')],
      ['protection', api.get('/analytics/protection-scores')],
      ['loss', api.get('/analytics/loss-trends')],
    ];
    Promise.all(requests.map(async ([key, request]) => [key, unwrap(await request)] as const))
      .then(results => setMetrics(Object.fromEntries(results)))
      .catch(() => toast.error('Could not load analytics from the server.'))
      .finally(() => setLoading(false));
  }, [rangeDates]);

  const allRows = Object.entries(metrics).flatMap(([metric, rows]) => rows.map(row => ({ metric, ...row })));
  const charts = [
    { title: 'Shipment Volume', rows: (metrics.volume || []).map(row => ({ ...row, label: new Date(row.date).toLocaleDateString() })), key: 'count', color: COLORS[0], line: false },
    { title: 'Temperature Excursions', rows: (metrics.temperature || []).map(row => ({ ...row, label: new Date(row.date).toLocaleDateString() })), key: 'count', color: COLORS[2], line: false },
    { title: 'Incident Types', rows: (metrics.incidents || []).map(row => ({ ...row, label: row.incident_type })), key: 'count', color: COLORS[1], line: false },
    { title: 'Protection Score Trend', rows: (metrics.protection || []).map(row => ({ ...row, label: new Date(row.date).toLocaleDateString(), score: Number(row.avg_score) })), key: 'score', color: COLORS[3], line: true },
    { title: 'Estimated Loss Trend', rows: (metrics.loss || []).map(row => ({ ...row, label: new Date(row.date).toLocaleDateString(), loss: Number(row.total_loss) })), key: 'loss', color: COLORS[4], line: true },
  ];
  const risks = (metrics.risk || []).map(row => ({ name: row.risk_level, count: Number(row.count) }));

  return <div className="page-container space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-bold text-slate-900">Analytics</h1><p className="text-sm text-slate-500 mt-1">Operational trends calculated from shipment, telemetry, incident, and protection records.</p></div><div className="flex gap-2"><select value={range} onChange={event => setRange(event.target.value)} className="input"><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="180">Last 6 months</option></select><button onClick={() => exportCsv('chillnet-analytics.csv', allRows)} className="btn-secondary inline-flex items-center gap-2"><Download size={16}/> Export CSV</button></div></div>
    {loading && <div className="card p-4 text-slate-500 flex items-center gap-2"><LoaderCircle size={16} className="animate-spin"/>Loading analytics...</div>}
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
      {charts.map(chart => <section key={chart.title} className="card p-4 h-80"><h2 className="font-semibold text-slate-800 mb-3">{chart.title}</h2>{chart.rows.length ? <ResponsiveContainer width="100%" height="90%">{chart.line ? <LineChart data={chart.rows}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="label"/><YAxis/><Tooltip/><Line type="monotone" dataKey={chart.key} stroke={chart.color} strokeWidth={2}/></LineChart> : <BarChart data={chart.rows}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="label"/><YAxis/><Tooltip/><Bar dataKey={chart.key} fill={chart.color}/></BarChart>}</ResponsiveContainer> : <div className="h-[85%] flex items-center justify-center text-sm text-slate-400">No records for this period</div>}</section>)}
      <section className="card p-4 h-80"><h2 className="font-semibold text-slate-800 mb-3">Risk Distribution</h2>{risks.length ? <ResponsiveContainer width="100%" height="90%"><PieChart><Pie data={risks} dataKey="count" nameKey="name" innerRadius={55} outerRadius={90} label>{risks.map((risk, index) => <Cell key={risk.name} fill={COLORS[index % COLORS.length]}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer> : <div className="h-[85%] flex items-center justify-center text-sm text-slate-400">No risk prediction records</div>}</section>
    </div>
  </div>;
}
