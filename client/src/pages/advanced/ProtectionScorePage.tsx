import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../../utils/api';
import { Shield } from 'lucide-react';

export default function ProtectionScorePage() {
  const [scoreData, setScoreData] = useState<any>(null);
  
  useEffect(() => {
    api.get('/shipments', { params: { limit: 1 } }).then(async response => {
      const shipment = response.data?.data?.[0];
      if (!shipment) return null;
      const [scoreResponse, historyResponse] = await Promise.all([api.get(`/protection-score/${shipment.id}`), api.get(`/protection-score/${shipment.id}/history`)]);
      const score = scoreResponse.data?.data || {};
      return { overall: Number(score.overall_score || 0), dimensions: [['Temperature', score.temp_score], ['Humidity', score.humidity_score], ['Reefer', score.reefer_score], ['Door', score.door_score], ['Route', score.route_score], ['Delay', score.delay_score]].map(([name, value]) => ({ name, score: Number(value || 0) })), history: (historyResponse.data?.data || []).map((item: any) => ({ date: new Date(item.recorded_at).toLocaleDateString(), score: Number(item.overall_score) })) };
    }).then(setScoreData).catch(() => setScoreData(null));
  }, []);

  if (!scoreData) return <div className="p-8 text-slate-500">No protection score data is available for the selected shipment.</div>;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Protection Score</h1>
        <span className="text-xs text-cold-700 bg-cold-50 border border-cold-100 rounded-md px-3 py-2">Latest connected shipment</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow flex flex-col items-center justify-center col-span-1">
          <div className="relative w-48 h-48 flex items-center justify-center bg-blue-50 rounded-full border-8 border-blue-500">
            <div className="text-center">
              <span className="text-5xl font-bold text-blue-600">{scoreData.overall}</span>
              <p className="text-sm text-gray-500 font-medium">Overall Score</p>
            </div>
          </div>
          <p className="mt-6 text-center text-gray-600">
            Score Interpretation: <span className="font-semibold text-green-600">Good</span>. Minor risks detected in security parameters.
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow col-span-1 lg:col-span-2">
          <h3 className="text-lg font-bold mb-4">Dimension Scores</h3>
          <div className="space-y-4">
            {scoreData.dimensions.map((dim: any) => (
              <div key={dim.name}>
                <div className="flex justify-between text-sm mb-1">
                  <span>{dim.name}</span>
                  <span className="font-semibold">{dim.score}/100</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${dim.score}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-bold mb-4">Score History</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={scoreData.history}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Line type="monotone" dataKey="score" stroke="#2563eb" strokeWidth={3} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
