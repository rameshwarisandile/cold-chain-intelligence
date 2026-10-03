import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Sliders, AlertTriangle, Zap, TrendingUp } from 'lucide-react';
import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export default function WhatIfPage() {
  const [params, setParams] = useState({
    tempIncrease: 0,
    delayHours: 0,
    doorOpenMinutes: 0,
    reeferEfficiency: 100
  });
  
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);

  const handleSimulate = async () => {
    setLoading(true);
    try {
      await api.post('/simulation/what-if', params);
      
      const currentRisk = 45;
      const simRisk = Math.min(100, 45 + (params.tempIncrease * 5) + (params.delayHours * 0.5) + (params.doorOpenMinutes * 0.5) + ((100 - params.reeferEfficiency) * 0.5));
      
      setResults({
        currentRisk,
        simulatedRisk: Math.round(simRisk),
        recoveryTime: Math.round((simRisk - currentRisk) * 1.5) + ' hours',
        affectedQuantity: Math.min(100, Math.round((simRisk / 100) * 80)),
        lossExposure: Math.round(simRisk * 15000),
        chartData: [
          { name: 'Risk Score', Current: currentRisk, Simulated: Math.round(simRisk) },
          { name: 'Affected Qty (%)', Current: 5, Simulated: Math.min(100, Math.round((simRisk / 100) * 80)) },
          { name: 'Spoilage Prob (%)', Current: 10, Simulated: Math.min(100, Math.round(simRisk * 0.8)) }
        ]
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="bg-amber-100 border-l-4 border-amber-500 p-4 rounded flex items-start space-x-3">
        <AlertTriangle className="w-6 h-6 text-amber-600 flex-shrink-0" />
        <div>
          <h3 className="font-bold text-amber-800 text-lg mb-1">SIMULATION ESTIMATE</h3>
          <p className="text-amber-700 font-medium">
            These results are scenario-based calculations for planning purposes only. Not a validated scientific prediction.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-6">
        <Sliders className="text-indigo-600 w-6 h-6" />
        <h1 className="text-2xl font-bold text-slate-800">What-If Simulation</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-white rounded-lg shadow border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-6">Scenario Parameters</h2>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Temperature Increase (+{params.tempIncrease}°C)
              </label>
              <input 
                type="range" min="0" max="10" step="0.5" 
                value={params.tempIncrease} 
                onChange={e => setParams({...params, tempIncrease: parseFloat(e.target.value)})}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-slate-400"><span>0°C</span><span>10°C</span></div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Delay Duration ({params.delayHours} hours)
              </label>
              <input 
                type="range" min="0" max="48" step="1" 
                value={params.delayHours} 
                onChange={e => setParams({...params, delayHours: parseInt(e.target.value)})}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-slate-400"><span>0h</span><span>48h</span></div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Door Open Duration ({params.doorOpenMinutes} mins)
              </label>
              <input 
                type="range" min="0" max="60" step="5" 
                value={params.doorOpenMinutes} 
                onChange={e => setParams({...params, doorOpenMinutes: parseInt(e.target.value)})}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-slate-400"><span>0m</span><span>60m</span></div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Reefer Efficiency ({params.reeferEfficiency}%)
              </label>
              <input 
                type="range" min="50" max="100" step="5" 
                value={params.reeferEfficiency} 
                onChange={e => setParams({...params, reeferEfficiency: parseInt(e.target.value)})}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-slate-400"><span>50%</span><span>100%</span></div>
            </div>

            <button 
              onClick={handleSimulate}
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-md flex justify-center items-center font-medium transition-colors disabled:opacity-50"
            >
              {loading ? <Zap className="w-5 h-5 animate-pulse mr-2" /> : <Zap className="w-5 h-5 mr-2" />}
              Run Simulation
            </button>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {results ? (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-lg shadow border border-slate-200">
                  <div className="text-sm text-slate-500 mb-1">Risk Level Shift</div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-bold text-slate-800">{results.currentRisk}</span>
                    <TrendingUp className="w-4 h-4 text-slate-400" />
                    <span className={`text-xl font-bold ${results.simulatedRisk > 70 ? 'text-red-500' : 'text-orange-500'}`}>
                      {results.simulatedRisk}
                    </span>
                  </div>
                </div>
                
                <div className="bg-white p-4 rounded-lg shadow border border-slate-200">
                  <div className="text-sm text-slate-500 mb-1">Recovery Estimate</div>
                  <div className="text-xl font-bold text-slate-800">{results.recoveryTime}</div>
                </div>
                
                <div className="bg-white p-4 rounded-lg shadow border border-slate-200">
                  <div className="text-sm text-slate-500 mb-1">Affected Cargo</div>
                  <div className="text-xl font-bold text-slate-800">{results.affectedQuantity}%</div>
                </div>
                
                <div className="bg-white p-4 rounded-lg shadow border border-slate-200">
                  <div className="text-sm text-slate-500 mb-1">Loss Exposure</div>
                  <div className="text-xl font-bold text-red-600">₹{results.lossExposure.toLocaleString()}</div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow border border-slate-200 p-6 h-[400px]">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">Impact Comparison</h3>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={results.chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip cursor={{ fill: 'transparent' }} />
                    <Legend />
                    <Bar dataKey="Current" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Simulated" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </>
          ) : (
            <div className="h-full min-h-[400px] bg-slate-50 rounded-lg border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400">
              <Zap className="w-16 h-16 mb-4 text-slate-300" />
              <p className="text-lg">Adjust parameters and run simulation to see estimated impacts</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
