import React, { useState, useEffect } from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { AlertCircle, Activity, History, ArrowRight } from 'lucide-react';
import api from '../../utils/api';

export default function RiskPage() {
  const [shipments, setShipments] = useState<any[]>([]);
  const [selectedShipment, setSelectedShipment] = useState('');
  const [loading, setLoading] = useState(false);
  const [riskData, setRiskData] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    api.get('/shipments')
      .then(res => setShipments(res.data || []))
      .catch(err => console.error(err));
  }, []);

  const calculateRisk = async () => {
    if (!selectedShipment) return;
    setLoading(true);
    try {
      await api.post(`/risk/${selectedShipment}/calculate`);
      const res = await api.get(`/risk/${selectedShipment}/history`);
      setHistory(res.data || []);
      
      setRiskData(null);
      setHistory([]);
    } catch (err) {
      console.error(err);
      setRiskData(null);
      setHistory([]);
    } finally {
      setLoading(false);
    }
  };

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

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <Activity className="text-indigo-600" />
          Risk Assessment
        </h1>
        <div className="flex items-center space-x-4">
          <select 
            className="border-gray-300 rounded-md shadow-sm p-2 border focus:ring-indigo-500 focus:border-indigo-500"
            value={selectedShipment}
            onChange={(e) => setSelectedShipment(e.target.value)}
          >
            <option value="">Select a Shipment...</option>
            {shipments.map(s => <option key={s.id} value={s.id}>{s.shipment_code || s.id} · {s.product_name}</option>)}
          </select>
          <button 
            onClick={calculateRisk}
            disabled={!selectedShipment || loading}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md flex items-center space-x-2 disabled:opacity-50"
          >
            {loading ? <Activity className="w-4 h-4 animate-spin" /> : <AlertCircle className="w-4 h-4" />}
            <span>Calculate Risk</span>
          </button>
        </div>
      </div>

      {riskData && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 bg-white rounded-lg shadow border border-slate-200 p-6 flex flex-col items-center justify-center">
            <h2 className="text-lg font-semibold text-slate-800 mb-6">Current Risk Score</h2>
            <div className={`relative w-48 h-48 rounded-full border-8 flex items-center justify-center ${
              riskData.score >= 80 ? 'border-red-100' :
              riskData.score >= 60 ? 'border-orange-100' :
              riskData.score >= 40 ? 'border-amber-100' : 'border-green-100'
            }`}>
              <div className="text-center">
                <span className={`text-6xl font-bold ${getScoreColor(riskData.score)}`}>
                  {riskData.score}
                </span>
                <p className="text-slate-500 font-medium mt-2">/ 100</p>
              </div>
            </div>
            <div className={`mt-6 px-4 py-1 rounded-full font-bold text-lg ${
              riskData.score >= 80 ? 'bg-red-100 text-red-800' :
              riskData.score >= 60 ? 'bg-orange-100 text-orange-800' :
              riskData.score >= 40 ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-800'
            }`}>
              {riskData.level} Risk
            </div>
            <span className="text-xs text-slate-400 mt-2 flex items-center gap-1">
              <span className="inline-block w-2 h-2 rounded-full bg-slate-400"></span> Demo Model
            </span>
          </div>

          <div className="lg:col-span-1 bg-white rounded-lg shadow border border-slate-200 p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">Risk Dimensions</h2>
            <div className="space-y-4">
              {riskData.dimensions.map((dim: any) => (
                <div key={dim.name}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-slate-700">{dim.name}</span>
                    <span className="text-slate-500">{dim.score}/100</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div className={`${getBgColor(dim.score)} h-2 rounded-full`} style={{ width: `${dim.score}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-1 bg-white rounded-lg shadow border border-slate-200 p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">Dimension Profile</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={riskData.dimensions}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 12 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar name="Risk" dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.4} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-2 bg-white rounded-lg shadow border border-slate-200 p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">Contributing Factors</h2>
            <ul className="space-y-3">
              {riskData.factors.map((factor: string, i: number) => (
                <li key={i} className="flex items-start gap-2 text-slate-700">
                  <ArrowRight className="w-4 h-4 text-indigo-500 mt-1 flex-shrink-0" />
                  <span>{factor}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-1 bg-white rounded-lg shadow border border-slate-200 p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <History className="w-5 h-5 text-slate-500" />
              Recent Predictions
            </h2>
            <div className="space-y-4">
              {history.map((h: any, i: number) => (
                <div key={i} className="flex justify-between items-center text-sm border-b border-slate-100 pb-2">
                  <div>
                    <div className="font-medium text-slate-700">{new Date(h.timestamp).toLocaleString()}</div>
                    <div className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-slate-400"></span> Demo Model
                    </div>
                  </div>
                  <div className={`font-bold ${getScoreColor(h.score)}`}>
                    {h.score} ({h.level})
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
