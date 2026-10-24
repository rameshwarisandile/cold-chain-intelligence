import React, { useState, useEffect } from 'react';
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip,
} from 'recharts';
import {
  AlertCircle, Activity, History, ArrowRight, Thermometer, Droplets,
  Refrigerator, DoorOpen, Route, Clock, Target,
} from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { PageHeader } from '../../components/common/PageHeader';

const getScoreColor = (score: number) => {
  if (score >= 80) return 'text-red-500';
  if (score >= 60) return 'text-orange-500';
  if (score >= 40) return 'text-amber-500';
  return 'text-green-500';
};

const getBgColor = (score: number) => {
  if (score >= 80) return 'bg-red-500';
  if (score >= 60) return 'bg-orange-500';
  if (score >= 40) return 'bg-amber-500';
  return 'bg-green-500';
};

const getRingColor = (score: number) => {
  if (score >= 80) return 'border-red-100 text-red-600';
  if (score >= 60) return 'border-orange-100 text-orange-600';
  if (score >= 40) return 'border-amber-100 text-amber-600';
  return 'border-green-100 text-green-600';
};

const getLevelBadge = (score: number) => {
  if (score >= 80) return { text: 'Critical', cls: 'bg-red-100 text-red-800' };
  if (score >= 60) return { text: 'High', cls: 'bg-orange-100 text-orange-800' };
  if (score >= 40) return { text: 'Medium', cls: 'bg-amber-100 text-amber-800' };
  return { text: 'Low', cls: 'bg-green-100 text-green-800' };
};

export default function RiskPage() {
  const [shipments, setShipments] = useState<any[]>([]);
  const [selectedShipment, setSelectedShipment] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingShipments, setLoadingShipments] = useState(true);
  const [loadingAssessment, setLoadingAssessment] = useState(false);
  const [pageError, setPageError] = useState('');
  const [riskData, setRiskData] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    api.get('/shipments', { params: { limit: 500 } })
      .then(res => {
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        setShipments(list);
        setSelectedShipment(current => current && list.some((s: any) => String(s.id) === current) ? current : String(list[0]?.id || ''));
        if (!list.length) setPageError('No shipments are available. Create a shipment before assessing risk.');
      })
      .catch((error: any) => setPageError(error.response?.data?.message || 'Could not load shipments. Check your connection and try again.'))
      .finally(() => setLoadingShipments(false));
  }, []);

  // Load history for selected shipment on change
  useEffect(() => {
    if (!selectedShipment) { setRiskData(null); setHistory([]); return; }
    setRiskData(null);
    setPageError('');
    setLoadingAssessment(true);
    Promise.all([api.get(`/risk/${selectedShipment}`), api.get(`/risk/${selectedShipment}/history`)]).then(([r, h]) => {
      if (r.data?.data?.id || r.data?.data?.predicted_at) setRiskData(mapRiskData(r.data.data));
      setHistory(Array.isArray(h.data?.data) ? h.data.data : []);
    }).catch((error: any) => { setPageError(error.response?.data?.message || 'Could not load shipment risk data.'); setHistory([]); }).finally(() => setLoadingAssessment(false));
  }, [selectedShipment]);

  const calculateRisk = async () => {
    if (!selectedShipment) {
      toast.error('Please select a shipment first');
      return;
    }
    setLoading(true);
    try {
      const result = await api.post(`/risk/${selectedShipment}/calculate`);
      if (!result.data?.data) throw new Error('Risk calculation returned no result.');
      setRiskData(mapRiskData(result.data.data));
      const histRes = await api.get(`/risk/${selectedShipment}/history`);
      setHistory(Array.isArray(histRes.data?.data) ? histRes.data.data : []);

      toast.success('Risk assessment completed.');
    } catch (error: any) {
      const message = error.response?.data?.message || error.message || 'Risk assessment could not be calculated.';
      setPageError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const mapRiskData = (raw: any) => {
    // Normalize backend response into the shape the UI expects
    return {
      shipment_id: raw.shipment_id,
      overall_score: raw.overall_score ?? raw.score ?? 0,
      risk_level: raw.risk_level ?? raw.level,
      temp_score: raw.temp_score,
      humidity_score: raw.humidity_score,
      reefer_score: raw.reefer_score,
      door_score: raw.door_score,
      route_score: raw.route_score,
      delay_score: raw.delay_score,
      factors: raw.factors || [],
      predicted_at: raw.predicted_at,
    };
  };

  const dimensions = riskData ? [
    { name: 'Temperature', score: riskData.temp_score ?? 50, icon: Thermometer },
    { name: 'Humidity', score: riskData.humidity_score ?? 50, icon: Droplets },
    { name: 'Reefer', score: riskData.reefer_score ?? 50, icon: Refrigerator },
    { name: 'Door', score: riskData.door_score ?? 50, icon: DoorOpen },
    { name: 'Route', score: riskData.route_score ?? 50, icon: Route },
    { name: 'Delay', score: riskData.delay_score ?? 50, icon: Clock },
  ] : [];

  const radarData = dimensions.map(d => ({ name: d.name, score: d.score }));
  const level = riskData ? getLevelBadge(riskData.overall_score) : null;

  return (
    <div className="page-container">
      <PageHeader title="Shipment risk assessment" subtitle="Review exposure signals and calculate a risk assessment for a selected shipment." icon={Activity} actions={<div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <select
            aria-label="Select shipment for risk assessment"
            className="input min-w-56"
            value={selectedShipment}
            onChange={(e) => setSelectedShipment(e.target.value)}
          >
            <option value="">Select a Shipment...</option>
            {shipments.map(s => (
              <option key={s.id} value={s.id}>{s.shipment_code} · {s.product_name}</option>
            ))}
          </select>
          <button
            onClick={calculateRisk}
            disabled={!selectedShipment || loading}
            className="btn-primary flex items-center gap-2"
          >
            {loading ? <Activity className="w-4 h-4 animate-spin" /> : <AlertCircle className="w-4 h-4" />}
            <span>Calculate Risk</span>
          </button>
        </div>} />

      {!riskData && !loading && (
        <div className="card p-12 text-center">
          <Target className="w-16 h-16 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-slate-700">No risk assessment yet</h3>
          <p className="text-sm text-slate-500 mt-1">Select a shipment and click "Calculate Risk" to generate a risk profile.</p>
        </div>
      )}

      {riskData && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Circular Gauge */}
          <div className="card p-6 flex flex-col items-center justify-center">
            <h2 className="text-lg font-semibold text-slate-800 mb-6 self-start">Overall Risk Score</h2>
            <div className={`relative w-52 h-52 rounded-full border-8 flex items-center justify-center ${getRingColor(riskData.overall_score)}`}>
              {/* SVG progress ring */}
              <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50" cy="50" r="42"
                  fill="none" stroke="currentColor" strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={`${(riskData.overall_score / 100) * 264} 264`}
                  className="opacity-100"
                />
              </svg>
              <div className="text-center">
                <span className={`text-6xl font-bold ${getScoreColor(riskData.overall_score)}`}>
                  {riskData.overall_score}
                </span>
                <p className="text-slate-400 text-sm font-medium mt-1">/ 100</p>
              </div>
            </div>
            {level && (
              <div className={`mt-6 px-5 py-1.5 rounded-full font-bold text-lg ${level.cls}`}>
                {level.text} Risk
              </div>
            )}
            <span className="text-xs text-slate-400 mt-2 flex items-center gap-1">
              <span className="inline-block w-2 h-2 rounded-full bg-slate-400"></span>
              ML Predictive Model
            </span>
          </div>

          {/* Risk Dimensions */}
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-5">Risk Dimensions</h2>
            <div className="space-y-4">
              {dimensions.map(dim => {
                const Icon = dim.icon;
                return (
                  <div key={dim.name}>
                    <div className="flex justify-between items-center text-sm mb-1.5">
                      <span className="font-medium text-slate-700 flex items-center gap-2">
                        <Icon size={14} className="text-slate-400" />
                        {dim.name}
                      </span>
                      <span className={`font-semibold ${getScoreColor(dim.score)}`}>{dim.score}/100</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                      <div
                        className={`${getBgColor(dim.score)} h-2.5 rounded-full transition-all duration-500`}
                        style={{ width: `${dim.score}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Radar Chart */}
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">Dimension Profile</h2>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar name="Risk" dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.35} strokeWidth={2} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Contributing Factors */}
          <div className="lg:col-span-2 card p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">Contributing Factors</h2>
            {riskData.factors?.length ? (
              <ul className="space-y-3">
                {riskData.factors.map((factor: string, i: number) => (
                  <li key={i} className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100">
                    <ArrowRight className="w-4 h-4 text-indigo-500 mt-0.5 flex-shrink-0" />
                    <span className="text-slate-700 text-sm">{factor}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">No contributing factors identified.</p>
            )}
          </div>

          {/* Recent Predictions History */}
          <div className="card p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <History className="w-5 h-5 text-slate-500" />
              Recent Predictions
            </h2>
            <div className="space-y-3">
              {history.map((h: any, i: number) => {
                const s = h.score ?? h.overall_score;
                const lvl = getLevelBadge(s);
                return (
                  <div key={i} className="flex justify-between items-center text-sm border-b border-slate-100 pb-2.5 last:border-0">
                    <div>
                      <div className="font-medium text-slate-700">
                        {new Date(h.predicted_at || h.timestamp || Date.now()).toLocaleString()}
                      </div>
                      <div className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                        ML Model
                      </div>
                    </div>
                    <div className={`font-bold ${getScoreColor(s)}`}>
                      {s} <span className="text-xs font-normal text-slate-400">({lvl.text})</span>
                    </div>
                  </div>
                );
              })}
              {!history.length && <p className="text-sm text-slate-400">No prediction history.</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
