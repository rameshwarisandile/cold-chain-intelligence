import React, { useState, useEffect } from 'react';
import {
  Search, Info, GitMerge, FileText, Check, Loader2, AlertTriangle,
  Wrench, Thermometer, User, ClipboardList, Package,
} from 'lucide-react';
import api from '../../utils/api';
import { mockShipments } from '../../data/mockData';
import { PageHeader } from '../../components/common/PageHeader';
import toast from 'react-hot-toast';

interface RcaCause { text: string; confidence: number; category?: string; }
interface RcaTimeline { time: string; event: string; }
interface RcaRecord {
  id: string;
  triggerEvent: string;
  confidence: number;
  status?: string;
  analysis_text?: string;
  causes: RcaCause[];
  timeline: RcaTimeline[];
}

const normalizeRca = (row: any): RcaRecord => {
  let causes = row.causes || row.possible_causes || [];
  if (typeof causes === 'string') { try { causes = JSON.parse(causes); } catch { causes = []; } }
  const normalized = Array.isArray(causes) ? causes.map((cause: any) => ({ text: cause.text || cause.cause || 'Contributing factor', confidence: Math.max(0, Math.min(100, Number(cause.confidence) || 0)), category: cause.category || 'Equipment' })) : [];
  return { id: String(row.id), triggerEvent: row.triggerEvent || row.trigger_event || 'Shipment investigation', confidence: Math.max(0, Math.min(100, Number(row.confidence ?? Math.max(0, ...normalized.map((cause: RcaCause) => cause.confidence))))), status: row.status || 'draft', analysis_text: row.analysis_text, causes: normalized, timeline: Array.isArray(row.timeline) ? row.timeline : [] };
};

const CATEGORY_META: Record<string, { label: string; icon: React.ComponentType<{ className?: string }>; color: string; bg: string }> = {
  Equipment: { label: 'Equipment', icon: Wrench, color: 'text-blue-700', bg: 'from-blue-50 to-blue-100 border-blue-200' },
  Environment: { label: 'Environment', icon: Thermometer, color: 'text-emerald-700', bg: 'from-emerald-50 to-emerald-100 border-emerald-200' },
  Human: { label: 'Human', icon: User, color: 'text-amber-700', bg: 'from-amber-50 to-amber-100 border-amber-200' },
  Process: { label: 'Process', icon: ClipboardList, color: 'text-indigo-700', bg: 'from-indigo-50 to-indigo-100 border-indigo-200' },
  Material: { label: 'Material', icon: Package, color: 'text-rose-700', bg: 'from-rose-50 to-rose-100 border-rose-200' },
};

const getConfidenceColor = (score: number) => {
  if (score >= 80) return '#ef4444';
  if (score >= 60) return '#f97316';
  if (score >= 40) return '#f59e0b';
  return '#22c55e';
};

const ConfidenceRing: React.FC<{ score: number; size?: number }> = ({ score, size = 88 }) => {
  const radius = (size - 12) / 2;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (score / 100) * circ;
  const color = getConfidenceColor(score);
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#e2e8f0" strokeWidth="6" />
        <circle
          cx={size / 2} cy={size / 2} r={radius} fill="none"
          stroke={color} strokeWidth="6" strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute text-center">
        <div className="text-xl font-bold text-slate-800">{score}</div>
        <div className="text-[10px] text-slate-400 font-medium">% conf</div>
      </div>
    </div>
  );
};

export default function RootCausePage() {
  const [shipments, setShipments] = useState<any[]>(mockShipments);
  const [selectedShipment, setSelectedShipment] = useState(String(mockShipments[0]?.id || ''));
  const [loading, setLoading] = useState(false);
  const [rcaRecords, setRcaRecords] = useState<RcaRecord[]>([]);

  useEffect(() => {
    api.get('/shipments')
      .then(res => {
        const list = res.data?.data;
        if (Array.isArray(list) && list.length) { setShipments(list); setSelectedShipment(String(list[0].id)); }
      })
      .catch(() => { /* keep mock */ });
  }, []);

  useEffect(() => {
    if (!selectedShipment) return;
    setLoading(true);
    api.get(`/rca/${selectedShipment}`).then(res => {
      const data = res.data?.data;
      setRcaRecords(Array.isArray(data) ? data.map(normalizeRca) : []);
    }).catch(() => setRcaRecords([])).finally(() => setLoading(false));
  }, [selectedShipment]);

  const runAnalysis = async () => {
    if (!selectedShipment) {
      toast.error('Please select a shipment first');
      return;
    }
    setLoading(true);
    try {
      await api.post(`/rca/${selectedShipment}`);
      const res = await api.get(`/rca/${selectedShipment}`);
      const data = res.data?.data;
      if (Array.isArray(data) && data.length) {
        setRcaRecords(data.map(normalizeRca));
      } else {
        setRcaRecords([]);
      }
    } catch {
      toast.error('Unable to analyze this shipment. Check the connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const markResolved = async (id: string) => {
    try {
      await api.patch(`/rca/${id}/status`, { status: 'confirmed' });
      toast.success('Analysis confirmed.');
      setRcaRecords(prev => prev.map(r => r.id === id ? { ...r, status: 'confirmed' } : r));
    } catch { toast.error('Could not update analysis status.'); }
  };

  // Group causes by category (fishbone style)
  const groupedFactors = (causes: RcaCause[]) => {
    const groups: Record<string, RcaCause[]> = { Equipment: [], Environment: [], Human: [], Process: [], Material: [] };
    causes.forEach((c, i) => {
      const cat = c.category || (['Equipment', 'Environment', 'Human', 'Process', 'Material'][i % 5]);
      groups[cat] = groups[cat] || [];
      groups[cat].push(c);
    });
    return groups;
  };

  return (
    <div className="page-container">
      {/* Disclaimer banner */}
      <div className="card p-5 bg-gradient-to-r from-slate-900 via-navy-900 to-slate-900 border-slate-700 text-white">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-amber-500/20 border border-amber-500/30">
            <Info className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h3 className="font-bold text-base">ANALYSIS DISCLAIMER</h3>
            <p className="text-slate-300 text-sm mt-0.5">
              Causes shown are AI-generated correlations based on sensor data patterns. Manually verify before taking corrective action.
            </p>
          </div>
        </div>
      </div>

      <PageHeader
        title="Root Cause Analysis"
        subtitle="AI-driven root cause investigation for shipment anomalies."
        icon={GitMerge}
        actions={
          <div className="flex items-center gap-2">
            <select
              className="input max-w-[280px]"
              value={selectedShipment}
              onChange={(e) => setSelectedShipment(e.target.value)}
            >
              <option value="">Select a Shipment...</option>
              {shipments.map(s => (
                <option key={s.id} value={s.id}>{s.shipment_code} · {s.product_name}</option>
              ))}
            </select>
            <button
              onClick={runAnalysis}
              disabled={!selectedShipment || loading}
              className="btn-primary flex items-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              <span>Run Analysis</span>
            </button>
          </div>
        }
      />

      <div className="space-y-6">
        {rcaRecords.map((rca) => {
          const factors = groupedFactors(rca.causes);
          return (
            <div key={rca.id} className="card overflow-hidden">
              {/* Trigger header */}
              <div className="bg-gradient-to-r from-red-50 to-rose-50 border-b border-red-200 px-6 py-4 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-red-500/15">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-red-600 uppercase tracking-wider">Trigger Event</div>
                    <h3 className="text-lg font-bold text-red-700 mt-0.5">{rca.triggerEvent}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-slate-500 font-mono">{rca.id}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide ${
                    ['resolved', 'confirmed'].includes(rca.status || '') ? 'bg-green-100 text-green-700'
                        : rca.status === 'investigating' ? 'bg-amber-100 text-amber-700'
                        : 'bg-slate-100 text-slate-600'
                      }`}>{rca.status || 'pending'}</span>
                    </div>
                  </div>
                </div>
                <ConfidenceRing score={rca.confidence} />
              </div>

              {/* Two-column: causes + timeline */}
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Possible Causes */}
                <div>
                  <h4 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-cold-500" />
                    Possible Causes (Ranked)
                  </h4>
                  <div className="space-y-3">
                    {rca.causes.map((cause, idx) => (
                      <div key={idx} className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <div className="flex justify-between items-start mb-2 gap-2">
                          <span className="text-sm font-medium text-slate-800 flex items-start gap-2">
                            <span className={`inline-flex items-center justify-center w-5 h-5 rounded-full text-[11px] font-bold text-white shrink-0`}
                              style={{ backgroundColor: getConfidenceColor(cause.confidence) }}>{idx + 1}</span>
                            {cause.text}
                          </span>
                          <span className="text-xs font-bold" style={{ color: getConfidenceColor(cause.confidence) }}>{cause.confidence}%</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-1.5">
                          <div
                            className="h-1.5 rounded-full"
                            style={{ width: `${cause.confidence}%`, backgroundColor: getConfidenceColor(cause.confidence) }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Supporting Events Timeline */}
                <div>
                  <h4 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                    <GitMerge className="w-4 h-4 text-cold-500" />
                    Supporting Events Timeline
                  </h4>
                  <div className="relative border-l-2 border-slate-200 ml-3 space-y-5">
                    {rca.timeline.map((tl, idx) => (
                      <div key={idx} className="relative pl-6">
                        <div className="absolute w-3 h-3 bg-cold-500 rounded-full -left-[7px] top-1.5 ring-4 ring-white border border-cold-300"></div>
                        <div className="text-xs font-bold text-cold-600">{tl.time}</div>
                        <div className="text-sm text-slate-700 mt-0.5">{tl.event}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Contributing Factors (Ishikawa / Fishbone style) */}
              <div className="px-6 pb-6">
                <h4 className="font-semibold text-slate-800 mb-4">Contributing Factors</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  {Object.entries(CATEGORY_META).map(([key, meta]) => {
                    const Icon = meta.icon;
                    const items = factors[key] || [];
                    return (
                      <div key={key} className={`rounded-xl border bg-gradient-to-br p-3 ${meta.bg}`}>
                        <div className="flex items-center gap-2 mb-2">
                          <Icon className={`w-4 h-4 ${meta.color}`} />
                          <span className={`text-xs font-bold uppercase tracking-wide ${meta.color}`}>{meta.label}</span>
                        </div>
                        {items.length > 0 ? (
                          <ul className="space-y-1">
                            {items.map((c, i) => (
                              <li key={i} className="text-xs text-slate-700 flex items-start gap-1.5">
                                <span className={`w-1.5 h-1.5 rounded-full mt-1 shrink-0`} style={{ backgroundColor: getConfidenceColor(c.confidence) }}></span>
                                <span className="line-clamp-2">{c.text}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-[11px] text-slate-400 italic">No factors</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Analysis Summary */}
              {rca.analysis_text && (
                <div className="px-6 pb-6">
                  <div className="rounded-xl bg-slate-900 text-white p-4">
                    <div className="text-xs font-semibold text-cold-300 uppercase tracking-wider mb-1">Analysis Summary</div>
                    <p className="text-sm text-slate-200 leading-relaxed">{rca.analysis_text}</p>
                  </div>
                </div>
              )}

              {/* Footer */}
              <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 flex justify-between items-center">
                <span className="text-sm text-slate-600 font-medium">
                  Status: <span className="uppercase text-slate-800">{rca.status || 'pending'}</span>
                </span>
                <button
                  onClick={() => markResolved(rca.id)}
                  disabled={['resolved', 'confirmed'].includes(rca.status || '')}
                  className="flex items-center gap-2 text-sm btn-success bg-green-600 hover:bg-green-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Check className="w-4 h-4" />
                  {['resolved', 'confirmed'].includes(rca.status || '') ? 'Confirmed' : 'Confirm Analysis'}
                </button>
              </div>
            </div>
          );
        })}

        {rcaRecords.length === 0 && !loading && (
          <div className="text-center py-16 card">
            <Search className="w-14 h-14 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 font-medium">Select a shipment and run analysis to view root causes.</p>
          </div>
        )}

        {loading && (
          <div className="text-center py-12 card">
            <Loader2 className="w-10 h-10 text-cold-500 animate-spin mx-auto mb-2" />
            <p className="text-slate-500">Analyzing root causes...</p>
          </div>
        )}
      </div>
    </div>
  );
}
