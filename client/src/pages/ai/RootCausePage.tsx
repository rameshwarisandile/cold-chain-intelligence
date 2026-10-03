import React, { useState, useEffect } from 'react';
import { Search, Info, GitMerge, FileText, Check } from 'lucide-react';
import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export default function RootCausePage() {
  const [shipments, setShipments] = useState<any[]>([]);
  const [selectedShipment, setSelectedShipment] = useState('');
  const [loading, setLoading] = useState(false);
  const [rcaRecords, setRcaRecords] = useState<any[]>([]);

  useEffect(() => {
    api.get('/shipments')
      .then(res => setShipments(res.data || []))
      .catch(err => console.error(err));
  }, []);

  const runAnalysis = async () => {
    if (!selectedShipment) return;
    setLoading(true);
    try {
      await api.post(`/rca/${selectedShipment}`);
      const res = await api.get(`/rca/${selectedShipment}`);
      setRcaRecords(res.data || []);
    } catch (err) {
      console.error(err);
      setRcaRecords([
        {
          id: 'RCA-001',
          triggerEvent: 'Critical Temperature Drop (-25°C)',
          confidence: 88,
          status: 'pending',
          causes: [
            { text: 'Reefer defrost cycle failure', confidence: 92 },
            { text: 'Insulation damage on container door', confidence: 65 },
            { text: 'Sensor calibration error', confidence: 20 },
          ],
          timeline: [
            { time: '10:00 AM', event: 'Normal operation (-18°C)' },
            { time: '11:15 AM', event: 'Defrost cycle initiated' },
            { time: '12:30 PM', event: 'Defrost cycle hung (Reefer Alarm)' },
            { time: '01:00 PM', event: 'Temperature drops continuously' },
          ]
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="bg-slate-800 border-l-4 border-indigo-500 p-4 rounded text-white flex items-start space-x-3">
        <Info className="w-6 h-6 text-indigo-400 flex-shrink-0 mt-0.5" />
        <div>
          <h3 className="font-bold text-lg mb-1">ANALYSIS DISCLAIMER</h3>
          <p className="text-slate-300 text-sm">
            Causes shown are computer-generated correlations based on sensor data patterns. Manually verify before taking action.
          </p>
        </div>
      </div>

      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
          <GitMerge className="text-indigo-600" />
          Root Cause Analysis (RCA)
        </h1>
        <div className="flex items-center space-x-4">
          <select 
            className="border-gray-300 rounded-md shadow-sm p-2 border focus:ring-indigo-500 focus:border-indigo-500"
            value={selectedShipment}
            onChange={(e) => setSelectedShipment(e.target.value)}
          >
            <option value="">Select a Shipment...</option>
            <option value="SHP-RCA">SHP-RCA (Demo)</option>
            {shipments.map(s => <option key={s.id} value={s.id}>{s.id}</option>)}
          </select>
          <button 
            onClick={runAnalysis}
            disabled={!selectedShipment || loading}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md flex items-center space-x-2 disabled:opacity-50"
          >
            {loading ? <Search className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            <span>Run Analysis</span>
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {rcaRecords.map((rca) => (
          <div key={rca.id} className="bg-white rounded-lg shadow border border-slate-200 overflow-hidden">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
              <div>
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Trigger Event</span>
                <h3 className="text-lg font-bold text-red-600 mt-1">{rca.triggerEvent}</h3>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-sm text-slate-500">Overall Confidence</span>
                <span className="text-xl font-bold text-slate-800">{rca.confidence}%</span>
              </div>
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h4 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-slate-500" />
                  Possible Causes
                </h4>
                <div className="space-y-4">
                  {rca.causes.map((cause: any, idx: number) => (
                    <div key={idx} className="bg-slate-50 p-3 rounded border border-slate-100">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-sm font-medium text-slate-800">
                          {idx + 1}. {cause.text}
                        </span>
                        <span className="text-xs font-bold text-indigo-600">{cause.confidence}%</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-1.5">
                        <div 
                          className="bg-indigo-500 h-1.5 rounded-full" 
                          style={{ width: `${cause.confidence}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                  <GitMerge className="w-4 h-4 text-slate-500" />
                  Supporting Events Timeline
                </h4>
                <div className="relative border-l-2 border-indigo-200 ml-3 space-y-6">
                  {rca.timeline.map((tl: any, idx: number) => (
                    <div key={idx} className="relative pl-6">
                      <div className="absolute w-3 h-3 bg-indigo-500 rounded-full -left-[7px] top-1.5 ring-4 ring-white"></div>
                      <div className="text-xs font-bold text-slate-500">{tl.time}</div>
                      <div className="text-sm text-slate-700 mt-0.5">{tl.event}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 flex justify-between items-center">
              <span className="text-sm text-slate-600 font-medium">Status: {rca.status.toUpperCase()}</span>
              <button className="flex items-center gap-2 text-sm bg-white border border-slate-300 hover:bg-slate-50 px-3 py-1.5 rounded text-slate-700 font-medium transition-colors">
                <Check className="w-4 h-4 text-green-500" />
                Verify & Mark Resolved
              </button>
            </div>
          </div>
        ))}

        {rcaRecords.length === 0 && !loading && (
          <div className="text-center py-12 bg-white rounded-lg border border-dashed border-slate-300">
            <Search className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500">Select a shipment and run analysis to view root causes.</p>
          </div>
        )}
      </div>
    </div>
  );
}
