import { useEffect, useMemo, useState, type ComponentType } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import {
  Shield, Thermometer, Droplets, Refrigerator, DoorOpen, Route, Clock, Lightbulb, History,
} from 'lucide-react';
import api from '../../utils/api';
import { mockProtectionScores, mockShipments } from '../../data/mockData';
import { PageHeader } from '../../components/common/PageHeader';

interface Dimension {
  name: string;
  score: number;
  icon: ComponentType<{ className?: string }>;
}

interface ScoreData {
  overall: number;
  dimensions: Dimension[];
  history: { date: string; score: number }[];
}

const fallbackScore = mockProtectionScores.find(s => s.shipment_id === 2) || mockProtectionScores[0];

const dimMeta = [
  { key: 'temp_score', name: 'Temperature', icon: Thermometer },
  { key: 'humidity_score', name: 'Humidity', icon: Droplets },
  { key: 'reefer_score', name: 'Reefer', icon: Refrigerator },
  { key: 'door_score', name: 'Door', icon: DoorOpen },
  { key: 'route_score', name: 'Route', icon: Route },
  { key: 'delay_score', name: 'Delay', icon: Clock },
] as const;

const barColor = (score: number) => {
  if (score >= 80) return 'bg-green-500';
  if (score >= 60) return 'bg-amber-500';
  if (score >= 40) return 'bg-orange-500';
  return 'bg-red-500';
};

const textColor = (score: number) => {
  if (score >= 80) return 'text-green-600';
  if (score >= 60) return 'text-amber-600';
  if (score >= 40) return 'text-orange-600';
  return 'text-red-600';
};

const interpret = (score: number) => {
  if (score >= 85) return { label: 'Excellent', detail: 'Cold-chain integrity is strong across all dimensions.', color: 'text-green-600' };
  if (score >= 70) return { label: 'Good', detail: 'Minor risks detected. Continue monitoring weaker dimensions.', color: 'text-emerald-600' };
  if (score >= 50) return { label: 'Fair', detail: 'Protection is degrading. Intervene on the lowest-scoring dimensions.', color: 'text-amber-600' };
  return { label: 'Poor', detail: 'High spoilage risk. Activate rescue and quality protocols.', color: 'text-red-600' };
};

const Gauge = ({ score }: { score: number }) => {
  const size = 220;
  const stroke = 16;
  const r = (size - stroke) / 2;
  const circ = Math.PI * r;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = circ - (clamped / 100) * circ;
  const color = clamped >= 80 ? '#22c55e' : clamped >= 60 ? '#f59e0b' : clamped >= 40 ? '#f97316' : '#ef4444';

  return (
    <div className="relative" style={{ width: size, height: size / 2 + 24 }}>
      <svg width={size} height={size / 2 + 8} viewBox={`0 0 ${size} ${size / 2 + 8}`}>
        <path
          d={`M ${stroke / 2} ${size / 2} A ${r} ${r} 0 0 1 ${size - stroke / 2} ${size / 2}`}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth={stroke}
          strokeLinecap="round"
        />
        <path
          d={`M ${stroke / 2} ${size / 2} A ${r} ${r} 0 0 1 ${size - stroke / 2} ${size / 2}`}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-x-0 bottom-0 text-center">
        <div className="text-5xl font-bold text-slate-900 leading-none">{Math.round(score)}</div>
        <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mt-1">Overall score</div>
      </div>
    </div>
  );
};

function buildFromRaw(score: any, historyRaw?: any[]): ScoreData {
  const dimensions: Dimension[] = dimMeta.map(d => ({
    name: d.name,
    score: Number(score[d.key] ?? 0),
    icon: d.icon,
  }));
  const history = Array.isArray(historyRaw) && historyRaw.length
    ? historyRaw.map((item: any) => ({
      date: new Date(item.recorded_at).toLocaleDateString(),
      score: Number(item.overall_score),
    }))
    : Array.from({ length: 8 }).map((_, i) => ({
      date: new Date(Date.now() - (7 - i) * 3600_000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      score: Math.max(10, Math.min(100, Number(score.overall_score || 0) + Math.round((Math.random() - 0.4) * 12))),
    }));
  return { overall: Number(score.overall_score || 0), dimensions, history };
}

export default function ProtectionScorePage() {
  const [scoreData, setScoreData] = useState<ScoreData>(() => buildFromRaw(fallbackScore));
  const [shipmentLabel, setShipmentLabel] = useState(mockShipments[1]?.shipment_code || 'CHL-20241001-002');

  useEffect(() => {
    api.get('/shipments', { params: { limit: 1 } })
      .then(async response => {
        const shipment = response.data?.data?.[0];
        if (!shipment) return;
        setShipmentLabel(shipment.shipment_code || shipmentLabel);
        try {
          const [scoreResponse, historyResponse] = await Promise.all([
            api.get(`/protection-score/${shipment.id}`),
            api.get(`/protection-score/${shipment.id}/history`),
          ]);
          const score = scoreResponse.data?.data;
          if (score && score.overall_score != null) {
            setScoreData(buildFromRaw(score, historyResponse.data?.data));
            return;
          }
        } catch {
          /* fallback */
        }
        const mock = mockProtectionScores.find(s => s.shipment_id === shipment.id) || fallbackScore;
        setScoreData(buildFromRaw(mock));
      })
      .catch(() => setScoreData(buildFromRaw(fallbackScore)));
  }, []);

  const meaning = interpret(scoreData.overall);

  const recommendations = useMemo(() => {
    const recs: string[] = [];
    scoreData.dimensions.forEach(d => {
      if (d.score < 40) recs.push(`Critical: ${d.name} protection is at ${d.score}. Escalate to rescue and inspect equipment immediately.`);
      else if (d.score < 60) recs.push(`Improve ${d.name}: current score ${d.score}. Tighten controls and increase sensor polling.`);
      else if (d.score < 75) recs.push(`Watch ${d.name} (${d.score}). Schedule a preventive check on the next stop.`);
    });
    if (!recs.length) recs.push('All dimensions are healthy. Maintain current SOP and continue 15-minute telemetry sampling.');
    return recs.slice(0, 4);
  }, [scoreData.dimensions]);

  return (
    <div className="page-container">
      <PageHeader
        title="Protection Score"
        subtitle={`${shipmentLabel} · composite integrity across temperature, humidity, reefer, door, route, and delay`}
        icon={Shield}
        statusChip={{ label: meaning.label, color: scoreData.overall >= 70 ? 'green' : scoreData.overall >= 50 ? 'amber' : 'red' }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card p-6 flex flex-col items-center justify-center">
          <Gauge score={scoreData.overall} />
          <p className="mt-6 text-center text-sm text-slate-600 max-w-xs">
            Interpretation: <span className={`font-semibold ${meaning.color}`}>{meaning.label}</span>. {meaning.detail}
          </p>
        </div>

        <div className="card p-6 lg:col-span-2">
          <h3 className="text-lg font-bold text-slate-800 mb-5">Dimension scores</h3>
          <div className="space-y-4">
            {scoreData.dimensions.map(dim => {
              const Icon = dim.icon;
              return (
                <div key={dim.name}>
                  <div className="flex justify-between items-center text-sm mb-1.5">
                    <span className="font-medium text-slate-700 flex items-center gap-2">
                      <Icon className="w-4 h-4 text-slate-400" />
                      {dim.name}
                    </span>
                    <span className={`font-semibold ${textColor(dim.score)}`}>{dim.score}/100</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                    <div className={`${barColor(dim.score)} h-2.5 rounded-full transition-all duration-500`} style={{ width: `${dim.score}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <History className="w-5 h-5 text-slate-500" /> Score history
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={scoreData.history}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} />
                <Line type="monotone" dataKey="score" stroke="#0ea5e9" strokeWidth={3} dot={{ r: 4, fill: '#0ea5e9' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-500" /> Recommendations
          </h3>
          <ul className="space-y-3">
            {recommendations.map((rec, i) => (
              <li key={i} className="p-3 rounded-xl bg-amber-50/70 border border-amber-100 text-sm text-slate-700 leading-relaxed">
                {rec}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
