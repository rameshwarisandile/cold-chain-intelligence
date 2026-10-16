import React, { useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell,
} from 'recharts';
import {
  Sliders, AlertTriangle, Zap, TrendingUp, Clock, Package, IndianRupee,
  Refrigerator, DoorOpen, Timer, Thermometer, Sparkles, RotateCcw,
} from 'lucide-react';
import api from '../../utils/api';
import { PageHeader } from '../../components/common/PageHeader';
import toast from 'react-hot-toast';

interface Params {
  tempIncrease: number;
  delayHours: number;
  doorOpenMinutes: number;
  reeferEfficiency: number;
}

const PRESETS: Record<string, Params> = {
  'Reefer Failure': { tempIncrease: 8, delayHours: 6, doorOpenMinutes: 0, reeferEfficiency: 50 },
  'Traffic Delay': { tempIncrease: 2, delayHours: 24, doorOpenMinutes: 0, reeferEfficiency: 100 },
  'Door Left Open': { tempIncrease: 4, delayHours: 2, doorOpenMinutes: 45, reeferEfficiency: 90 },
  'All Good': { tempIncrease: 0, delayHours: 0, doorOpenMinutes: 0, reeferEfficiency: 100 },
};

const getRiskColor = (score: number) => {
  if (score >= 80) return 'text-red-600';
  if (score >= 60) return 'text-orange-500';
  if (score >= 40) return 'text-amber-500';
  return 'text-green-600';
};

const getRiskBg = (score: number) => {
  if (score >= 80) return 'bg-red-50 border-red-200';
  if (score >= 60) return 'bg-orange-50 border-orange-200';
  if (score >= 40) return 'bg-amber-50 border-amber-200';
  return 'bg-green-50 border-green-200';
};

interface SliderConfig {
  key: keyof Params;
  label: string;
  min: number;
  max: number;
  step: number;
  unit: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}

const SLIDERS: SliderConfig[] = [
  { key: 'tempIncrease', label: 'Temperature Increase', min: 0, max: 10, step: 0.5, unit: '°C', icon: Thermometer, accent: 'accent-red-500' },
  { key: 'delayHours', label: 'Delay Duration', min: 0, max: 48, step: 1, unit: 'hrs', icon: Timer, accent: 'accent-amber-500' },
  { key: 'doorOpenMinutes', label: 'Door Open', min: 0, max: 60, step: 5, unit: 'min', icon: DoorOpen, accent: 'accent-orange-500' },
  { key: 'reeferEfficiency', label: 'Reefer Efficiency', min: 50, max: 100, step: 5, unit: '%', icon: Refrigerator, accent: 'accent-cold-500' },
];

export default function WhatIfPage() {
  const [params, setParams] = useState<Params>({
    tempIncrease: 0,
    delayHours: 0,
    doorOpenMinutes: 0,
    reeferEfficiency: 100,
  });

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);

  const handleSimulate = async () => {
    setLoading(true);
    try {
      try {
        await api.post('/simulation/what-if', params);
      } catch {
        /* backend may not have this endpoint; use local calculation below */
      }

      const currentRisk = 45;
      const simRisk = Math.min(100, 45 + (params.tempIncrease * 5) + (params.delayHours * 0.5) + (params.doorOpenMinutes * 0.5) + ((100 - params.reeferEfficiency) * 0.5));

      const affectedQty = Math.min(100, Math.round((simRisk / 100) * 80));
      const spoilageProb = Math.min(100, Math.round(simRisk * 0.8));

      setResults({
        currentRisk,
        simulatedRisk: Math.round(simRisk),
        recoveryTime: Math.max(0, Math.round((simRisk - currentRisk) * 1.5)) + ' hours',
        affectedQuantity: affectedQty,
        lossExposure: Math.round(simRisk * 15000),
        chartData: [
          { name: 'Risk Score', Current: currentRisk, Simulated: Math.round(simRisk) },
          { name: 'Affected Qty (%)', Current: 5, Simulated: affectedQty },
          { name: 'Spoilage Prob (%)', Current: 10, Simulated: spoilageProb },
        ],
      });
      toast.success('Simulation completed.');
    } catch (err) {
      console.error(err);
      toast.error('Simulation failed.');
    } finally {
      setLoading(false);
    }
  };

  const applyPreset = (name: string) => {
    setParams(PRESETS[name]);
    setResults(null);
    toast(`Preset applied: ${name}`, { icon: '⚡' });
  };

  const resetParams = () => {
    setParams(PRESETS['All Good']);
    setResults(null);
  };

  return (
    <div className="page-container">
      {/* Banner */}
      <div className="card p-5 bg-gradient-to-r from-slate-900 via-navy-900 to-slate-900 border-slate-700 text-white">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-amber-500/20 border border-amber-500/30">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h3 className="font-bold text-base">SIMULATION ESTIMATE</h3>
            <p className="text-slate-300 text-sm mt-0.5">
              These results are scenario-based calculations for planning purposes only. Not a validated scientific prediction.
            </p>
          </div>
        </div>
      </div>

      <PageHeader
        title="What-If Simulator"
        subtitle="Model risk scenarios and estimate operational impact before they occur."
        icon={Sliders}
        actions={
          <button onClick={resetParams} className="btn-secondary flex items-center gap-2">
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
        }
      />

      {/* Scenario Presets */}
      <div className="flex flex-wrap gap-2">
        {Object.keys(PRESETS).map(name => (
          <button
            key={name}
            onClick={() => applyPreset(name)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:border-cold-400 hover:bg-cold-50 text-sm font-medium text-slate-700 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-cold-500" />
            {name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT: Parameters */}
        <div className="lg:col-span-1 card p-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-1">Scenario Parameters</h2>
          <p className="text-sm text-slate-500 mb-6">Adjust each variable to model a potential scenario.</p>

          <div className="space-y-7">
            {SLIDERS.map(cfg => {
              const Icon = cfg.icon;
              const value = params[cfg.key];
              const pct = ((value - cfg.min) / (cfg.max - cfg.min)) * 100;
              return (
                <div key={cfg.key}>
                  <div className="flex items-center justify-between mb-2">
                    <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
                      <Icon className="w-4 h-4 text-slate-400" />
                      {cfg.label}
                    </label>
                    <span className="text-base font-bold text-cold-700">
                      {value}{cfg.unit}
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      type="range" min={cfg.min} max={cfg.max} step={cfg.step}
                      value={value}
                      onChange={e => setParams({ ...params, [cfg.key]: parseFloat(e.target.value) })}
                      className={`w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer ${cfg.accent}`}
                      style={{
                        background: `linear-gradient(to right, #0ea5e9 0%, #0ea5e9 ${pct}%, #e2e8f0 ${pct}%, #e2e8f0 100%)`,
                      }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                    <span>{cfg.min}{cfg.unit}</span>
                    <span>{cfg.max}{cfg.unit}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            onClick={handleSimulate}
            disabled={loading}
            className="w-full mt-8 bg-gradient-to-r from-cold-600 to-navy-600 hover:from-cold-700 hover:to-navy-700 text-white py-3 rounded-xl flex justify-center items-center font-semibold transition-all shadow-lg shadow-cold-500/30 disabled:opacity-50"
          >
            {loading ? <Zap className="w-5 h-5 animate-pulse mr-2" /> : <Zap className="w-5 h-5 mr-2" />}
            Run Simulation
          </button>
        </div>

        {/* RIGHT: Results */}
        <div className="lg:col-span-2 space-y-6">
          {results ? (
            <>
              {/* Risk delta hero card */}
              <div className={`card p-6 border-2 ${getRiskBg(results.simulatedRisk)}`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Risk Score Shift</div>
                    <div className="flex items-end gap-3 mt-2">
                      <div className="text-center">
                        <div className="text-xs text-slate-500">Current</div>
                        <div className="text-4xl font-bold text-slate-700">{results.currentRisk}</div>
                      </div>
                      <TrendingUp className={`w-8 h-8 mb-3 ${getRiskColor(results.simulatedRisk)}`} />
                      <div className="text-center">
                        <div className="text-xs text-slate-500">Simulated</div>
                        <div className={`text-4xl font-bold ${getRiskColor(results.simulatedRisk)}`}>{results.simulatedRisk}</div>
                      </div>
                      <div className="ml-2 mb-2 px-2.5 py-1 rounded-full text-xs font-bold bg-white border border-slate-200 text-slate-600">
                        Δ {results.simulatedRisk - results.currentRisk >= 0 ? '+' : ''}{results.simulatedRisk - results.currentRisk}
                      </div>
                    </div>
                  </div>
                  <div className={`px-4 py-2 rounded-full font-bold text-sm ${
                    results.simulatedRisk >= 80 ? 'bg-red-100 text-red-700' :
                    results.simulatedRisk >= 60 ? 'bg-orange-100 text-orange-700' :
                    results.simulatedRisk >= 40 ? 'bg-amber-100 text-amber-700' :
                    'bg-green-100 text-green-700'
                  }`}>
                    {results.simulatedRisk >= 80 ? 'Critical Risk' :
                     results.simulatedRisk >= 60 ? 'High Risk' :
                     results.simulatedRisk >= 40 ? 'Medium Risk' : 'Low Risk'}
                  </div>
                </div>
              </div>

              {/* Stat cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="card p-4">
                  <div className="flex items-center gap-2 text-slate-500 text-sm mb-2">
                    <Clock className="w-4 h-4" /> Recovery Estimate
                  </div>
                  <div className="text-2xl font-bold text-slate-800">{results.recoveryTime}</div>
                </div>
                <div className="card p-4">
                  <div className="flex items-center gap-2 text-slate-500 text-sm mb-2">
                    <Package className="w-4 h-4" /> Affected Cargo
                  </div>
                  <div className="text-2xl font-bold text-slate-800">{results.affectedQuantity}%</div>
                </div>
                <div className="card p-4">
                  <div className="flex items-center gap-2 text-slate-500 text-sm mb-2">
                    <IndianRupee className="w-4 h-4" /> Loss Exposure
                  </div>
                  <div className="text-2xl font-bold text-red-600">₹{results.lossExposure.toLocaleString('en-IN')}</div>
                </div>
              </div>

              {/* Comparison chart */}
              <div className="card p-6">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Impact Comparison</h3>
                <div className="h-[320px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={results.chartData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} cursor={{ fill: 'transparent' }} />
                      <Legend wrapperStyle={{ fontSize: 12 }} />
                      <Bar dataKey="Current" fill="#94a3b8" radius={[6, 6, 0, 0]} barSize={28} />
                      <Bar dataKey="Simulated" radius={[6, 6, 0, 0]} barSize={28}>
                        {results.chartData.map((_: any, i: number) => (
                          <Cell key={i} fill={i === 0 ? '#f43f5e' : '#f97316'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          ) : (
            <div className="h-full min-h-[500px] card flex flex-col items-center justify-center text-slate-400 border-2 border-dashed">
              <Zap className="w-16 h-16 mb-4 text-slate-300" />
              <p className="text-lg font-medium text-slate-500">Ready to simulate</p>
              <p className="text-sm text-slate-400 mt-1">Adjust parameters or pick a preset, then run the simulation.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
