import { useEffect, useMemo, useState, type ComponentType } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Shield, Thermometer, Droplets, Refrigerator, DoorOpen, Route, Clock, Lightbulb, History, PackageSearch } from 'lucide-react';
import api from '../../utils/api';
import { PageHeader } from '../../components/common/PageHeader';

interface Dimension { name: string; score: number | null; icon: ComponentType<{ className?: string }> }
interface ScoreData { overall: number; dimensions: Dimension[]; history: { date: string; score: number }[] }

const dimMeta = [
  { key: 'temp_score', name: 'Temperature', icon: Thermometer },
  { key: 'humidity_score', name: 'Humidity', icon: Droplets },
  { key: 'reefer_score', name: 'Reefer unit', icon: Refrigerator },
  { key: 'door_score', name: 'Door integrity', icon: DoorOpen },
  { key: 'route_score', name: 'Route integrity', icon: Route },
  { key: 'delay_score', name: 'Delay exposure', icon: Clock },
] as const;

const toneForScore = (score: number) => score >= 80
  ? { bar: 'bg-emerald-500', text: 'text-emerald-700' }
  : score >= 60 ? { bar: 'bg-amber-500', text: 'text-amber-700' }
    : score >= 40 ? { bar: 'bg-orange-500', text: 'text-orange-700' }
      : { bar: 'bg-rose-500', text: 'text-rose-700' };

const interpret = (score: number) => {
  if (score >= 85) return { label: 'Excellent', detail: 'Recorded indicators show strong cold-chain integrity.', color: 'text-emerald-700' };
  if (score >= 70) return { label: 'Good', detail: 'Some indicators need attention. Keep monitoring the shipment.', color: 'text-green-700' };
  if (score >= 50) return { label: 'Fair', detail: 'Protection is weakening. Review the lowest-scoring dimensions.', color: 'text-amber-700' };
  return { label: 'Critical', detail: 'Recorded protection is low. Review shipment conditions and response actions.', color: 'text-rose-700' };
};

function buildFromRaw(raw: any, historyRaw: any[] = []): ScoreData | null {
  if (!raw || raw.overall_score == null) return null;
  const dimensions = dimMeta.map(d => {
    const value = raw[d.key];
    const parsed = value == null ? null : Number(value);
    return { name: d.name, score: parsed != null && Number.isFinite(parsed) ? Math.max(0, Math.min(100, parsed)) : null, icon: d.icon };
  });
  const history = Array.isArray(historyRaw) ? historyRaw.filter(item => item.overall_score != null).map((item: any) => ({
    date: new Date(item.recorded_at).toLocaleDateString(), score: Number(item.overall_score),
  })) : [];
  return { overall: Math.max(0, Math.min(100, Number(raw.overall_score))), dimensions, history };
}

function Gauge({ score }: { score: number }) {
  const size = 224; const stroke = 17; const r = (size - stroke) / 2; const circ = Math.PI * r;
  const bounded = Math.max(0, Math.min(100, score)); const offset = circ - (bounded / 100) * circ;
  const tone = bounded >= 80 ? '#16a34a' : bounded >= 60 ? '#d97706' : bounded >= 40 ? '#ea580c' : '#e11d48';
  const path = `M ${stroke / 2} ${size / 2} A ${r} ${r} 0 0 1 ${size - stroke / 2} ${size / 2}`;
  return <div className="protection-gauge relative" style={{ width: size, height: size / 2 + 28 }}>
    <svg width={size} height={size / 2 + 8} viewBox={`0 0 ${size} ${size / 2 + 8}`} role="img" aria-label={`Overall protection score ${Math.round(bounded)} out of 100`}>
      <path d={path} fill="none" stroke="#e2e8f0" strokeWidth={stroke} strokeLinecap="round" />
      <path d={path} fill="none" stroke={tone} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset} />
    </svg>
    <div className="absolute inset-x-0 bottom-0 text-center"><div className="text-5xl font-bold leading-none tracking-tight text-slate-950">{Math.round(bounded)}</div><div className="mt-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">out of 100</div></div>
  </div>;
}

export default function ProtectionScorePage() {
  const [shipments, setShipments] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [scoreData, setScoreData] = useState<ScoreData | null>(null);
  const [shipmentsLoading, setShipmentsLoading] = useState(true);
  const [scoreLoading, setScoreLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    api.get('/shipments', { params: { limit: 100 } })
      .then(response => { const rows = Array.isArray(response.data?.data) ? response.data.data : []; setShipments(rows); if (rows.length) setSelectedId(String(rows[0].id)); })
      .catch(() => setLoadError(true))
      .finally(() => setShipmentsLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedId) { setScoreData(null); return; }
    let cancelled = false;
    setScoreLoading(true); setScoreData(null); setLoadError(false);
    Promise.all([api.get(`/protection-score/${selectedId}`), api.get(`/protection-score/${selectedId}/history`)]).
      then(([scoreResponse, historyResponse]) => { if (!cancelled) setScoreData(buildFromRaw(scoreResponse.data?.data, historyResponse.data?.data)); })
      .catch(() => { if (!cancelled) setLoadError(true); })
      .finally(() => { if (!cancelled) setScoreLoading(false); });
    return () => { cancelled = true; };
  }, [selectedId]);

  const selectedShipment = shipments.find(shipment => String(shipment.id) === selectedId);
  const meaning = scoreData ? interpret(scoreData.overall) : null;
  const recommendations = useMemo(() => {
    if (!scoreData) return [];
    return scoreData.dimensions.flatMap(d => {
      if (d.score == null || d.score >= 75) return [];
      if (d.score < 40) return [`${d.name} is critically low (${d.score}/100). Review the shipment and start the relevant response workflow.`];
      if (d.score < 60) return [`${d.name} needs improvement (${d.score}/100). Check recent telemetry and tighten controls.`];
      return [`Monitor ${d.name} (${d.score}/100) and review it at the next operational checkpoint.`];
    }).slice(0, 4);
  }, [scoreData]);

  return <div className="page-container">
    <PageHeader title="Protection score" subtitle="A recorded integrity score across shipment temperature, humidity, reefer, door, route and delay signals." icon={Shield}
      actions={<label className="flex min-w-56 flex-col gap-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500 sm:min-w-64"><span>Shipment</span><select aria-label="Select shipment" className="input bg-white normal-case tracking-normal" value={selectedId} onChange={event => setSelectedId(event.target.value)} disabled={shipmentsLoading || !shipments.length}><option value="">{shipmentsLoading ? 'Loading shipments…' : 'Select a shipment'}</option>{shipments.map(shipment => <option key={shipment.id} value={shipment.id}>{shipment.shipment_code} · {shipment.product_name}</option>)}</select></label>}
      statusChip={meaning ? { label: meaning.label, color: scoreData!.overall >= 70 ? 'green' : scoreData!.overall >= 50 ? 'amber' : 'red' } : undefined} />

    {loadError && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">Protection data could not be loaded. Check the API connection and try again.</div>}
    {!shipmentsLoading && !shipments.length && !loadError && <div className="card flex flex-col items-center px-6 py-14 text-center"><span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600"><PackageSearch size={25} /></span><h2 className="mt-4 text-lg font-semibold text-slate-900">No shipments available</h2><p className="mt-2 max-w-md text-sm leading-6 text-slate-500">Protection scores are linked to shipments. Create or assign a shipment to review its recorded condition.</p></div>}
    {shipmentsLoading && <div className="card flex min-h-60 items-center justify-center text-sm text-slate-500"><span className="mr-3 h-5 w-5 animate-spin rounded-full border-2 border-blue-100 border-t-blue-600" />Loading shipments and protection data…</div>}
    {!shipmentsLoading && shipments.length > 0 && scoreLoading && <div className="card flex min-h-60 items-center justify-center text-sm text-slate-500"><span className="mr-3 h-5 w-5 animate-spin rounded-full border-2 border-blue-100 border-t-blue-600" />Loading recorded protection score…</div>}
    {!shipmentsLoading && selectedShipment && !scoreLoading && !scoreData && !loadError && <div className="card flex flex-col items-center px-6 py-14 text-center"><span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500"><Shield size={25} /></span><h2 className="mt-4 text-lg font-semibold text-slate-900">No protection score recorded</h2><p className="mt-2 max-w-lg text-sm leading-6 text-slate-500">There is no saved protection assessment for <strong className="font-semibold text-slate-700">{selectedShipment.shipment_code}</strong> yet. Scores will appear here after assessment data is recorded.</p></div>}

    {scoreData && !scoreLoading && <>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(320px,0.8fr)_minmax(0,1.6fr)]">
        <section className="card flex flex-col items-center justify-center overflow-hidden p-6 sm:p-8"><div className="mb-4 text-center"><p className="text-xs font-semibold uppercase tracking-[0.15em] text-slate-400">Overall integrity</p><p className="mt-1 text-sm font-medium text-slate-700">{selectedShipment?.shipment_code}</p></div><Gauge score={scoreData.overall} />{meaning && <p className="mt-6 max-w-xs text-center text-sm leading-6 text-slate-600"><span className={`font-semibold ${meaning.color}`}>{meaning.label}.</span> {meaning.detail}</p>}</section>
        <section className="card p-6 sm:p-7"><div className="mb-6 flex items-start justify-between gap-4"><div><h2 className="text-lg font-semibold tracking-tight text-slate-900">Condition dimensions</h2><p className="mt-1 text-sm text-slate-500">Individual signals contributing to shipment integrity.</p></div><span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-500">0–100</span></div><div className="space-y-5">{scoreData.dimensions.map(dim => { const Icon = dim.icon; const tone = dim.score == null ? null : toneForScore(dim.score); return <div key={dim.name}><div className="mb-2 flex items-center justify-between gap-3"><span className="flex items-center gap-2.5 text-sm font-medium text-slate-700"><Icon className="h-[17px] w-[17px] text-slate-400" />{dim.name}</span><span className={`text-sm font-semibold tabular-nums ${tone?.text || 'text-slate-400'}`}>{dim.score == null ? 'Not recorded' : `${dim.score}/100`}</span></div><div className="h-2.5 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full transition-[width] duration-500 ${tone?.bar || 'bg-slate-300'}`} style={{ width: `${dim.score ?? 0}%` }} /></div></div>; })}</div></section>
      </div>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(300px,0.9fr)]">
        <section className="card p-6 sm:p-7"><div className="mb-5 flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><History size={18} /></span><div><h2 className="font-semibold text-slate-900">Score history</h2><p className="mt-0.5 text-xs text-slate-500">Recorded assessments over time</p></div></div>{scoreData.history.length ? <div className="h-64"><ResponsiveContainer width="100%" height="100%"><LineChart data={scoreData.history} margin={{ top: 8, right: 10, bottom: 0, left: -12 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e9eef5" /><XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} /><YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} /><Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12, boxShadow: '0 8px 24px rgba(15,23,42,.08)' }} /><Line type="monotone" dataKey="score" name="Protection score" stroke="#2563eb" strokeWidth={3} dot={{ r: 4, fill: '#2563eb', stroke: '#fff', strokeWidth: 2 }} activeDot={{ r: 6 }} /></LineChart></ResponsiveContainer></div> : <div className="flex h-56 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-5 text-center"><History size={22} className="text-slate-300" /><p className="mt-3 text-sm font-medium text-slate-700">No score history yet</p><p className="mt-1 text-xs text-slate-500">The trend will appear after multiple assessments are recorded.</p></div>}</section>
        <section className="card p-6 sm:p-7"><div className="mb-5 flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600"><Lightbulb size={18} /></span><div><h2 className="font-semibold text-slate-900">Recommended actions</h2><p className="mt-0.5 text-xs text-slate-500">Based on recorded dimension scores</p></div></div>{recommendations.length ? <ul className="space-y-3">{recommendations.map((recommendation, index) => <li key={index} className="flex gap-3 rounded-xl border border-amber-100 bg-amber-50/70 p-3.5 text-sm leading-5 text-slate-700"><span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-100 text-[11px] font-bold text-amber-700">{index + 1}</span>{recommendation}</li>)}</ul> : scoreData.dimensions.some(dimension => dimension.score != null) ? <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-4 text-sm leading-6 text-emerald-800">All recorded dimensions are in a healthy range. Continue monitoring live shipment conditions.</div> : <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-600">Recommendations will appear when dimension-level assessment data is recorded.</div>}</section>
      </div>
    </>}
  </div>;
}
