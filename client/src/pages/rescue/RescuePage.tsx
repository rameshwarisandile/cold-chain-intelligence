import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { AlertTriangle, Thermometer, ShieldAlert, CheckSquare, Plus, ArrowRight, Clock, Activity } from 'lucide-react';

interface Shipment {
  _id: string;
  code: string;
  status: string;
  riskLevel: string;
  currentTemp: number;
}

interface Recommendation {
  _id: string;
  title: string;
  description: string;
  selected: boolean;
}

interface Action {
  _id: string;
  title: string;
  assignedTo: string;
  deadline: string;
  status: string;
}

const RescuePage = () => {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [selectedShipment, setSelectedShipment] = useState<string>('');
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [actions, setActions] = useState<Action[]>([]);
  const [rescueActive, setRescueActive] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Fetch only at_risk or recovery shipments
    const fetchShipments = async () => {
      try {
        const { data } = await axios.get('/api/shipments?status=at_risk,recovery');
        setShipments(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchShipments();
  }, []);

  useEffect(() => {
    if (!selectedShipment) return;
    const fetchDetails = async () => {
      setLoading(true);
      try {
        const recRes = await axios.get(`/api/rescue/${selectedShipment}/recommendations`);
        setRecommendations(recRes.data.map((r: any) => ({ ...r, selected: false })));
        
        const actRes = await axios.get(`/api/rescue/${selectedShipment}/actions`);
        setActions(actRes.data);
        
        setRescueActive(actRes.data.length > 0);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchDetails();
  }, [selectedShipment]);

  const toggleRecommendation = (id: string) => {
    setRecommendations(recommendations.map(r => r._id === id ? { ...r, selected: !r.selected } : r));
  };

  const startRescueMode = async () => {
    const selectedRecs = recommendations.filter(r => r.selected).map(r => r._id);
    try {
      await axios.post(`/api/rescue/${selectedShipment}/start`, { recommendations: selectedRecs });
      const actRes = await axios.get(`/api/rescue/${selectedShipment}/actions`);
      setActions(actRes.data);
      setRescueActive(true);
    } catch (err) {
      console.error(err);
    }
  };

  const updateActionStatus = async (actionId: string, status: string) => {
    try {
      await axios.patch(`/api/actions/${actionId}`, { status });
      const actRes = await axios.get(`/api/rescue/${selectedShipment}/actions`);
      setActions(actRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const shipment = shipments.find(s => s._id === selectedShipment);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-red-600 text-white p-4 shadow-md">
        <div className="container mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold flex items-center gap-2"><AlertTriangle className="animate-pulse" /> RESCUE MODE</h1>
          <select 
            value={selectedShipment} 
            onChange={e => setSelectedShipment(e.target.value)}
            className="bg-red-700 text-white border border-red-500 rounded p-2 focus:outline-none"
          >
            <option value="">Select At-Risk Shipment...</option>
            {shipments.map(s => (
              <option key={s._id} value={s._id}>{s.code} - {s.riskLevel}</option>
            ))}
          </select>
        </div>
      </div>

      {selectedShipment && shipment && (
        <div className="container mx-auto p-6 max-w-5xl">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-orange-500">
              <div className="flex items-center gap-2 text-gray-500 mb-2"><Thermometer /> Current Temp</div>
              <div className="text-3xl font-bold text-orange-600">{shipment.currentTemp}°C</div>
            </div>
            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-red-500">
              <div className="flex items-center gap-2 text-gray-500 mb-2"><ShieldAlert /> Risk Level</div>
              <div className="text-3xl font-bold text-red-600 uppercase">{shipment.riskLevel}</div>
            </div>
            <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
              <div className="flex items-center gap-2 text-gray-500 mb-2"><Activity /> Status</div>
              <div className="text-3xl font-bold text-blue-600 uppercase">{shipment.status.replace('_', ' ')}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Recommendations */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><CheckSquare className="text-blue-600" /> Recommended Actions</h2>
              {loading ? (
                <div className="text-gray-500">Loading recommendations...</div>
              ) : recommendations.length > 0 ? (
                <div className="space-y-4">
                  {recommendations.map(rec => (
                    <div key={rec._id} className="flex items-start gap-4 p-4 border rounded hover:bg-gray-50">
                      <input 
                        type="checkbox" 
                        checked={rec.selected} 
                        onChange={() => toggleRecommendation(rec._id)}
                        className="mt-1 h-5 w-5 text-blue-600 rounded"
                        disabled={rescueActive}
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold">{rec.title}</h3>
                        <p className="text-sm text-gray-600">{rec.description}</p>
                      </div>
                      {!rescueActive && (
                        <button className="text-sm text-blue-600 font-medium hover:underline">Assign</button>
                      )}
                    </div>
                  ))}
                  {!rescueActive && (
                    <button 
                      onClick={startRescueMode}
                      className="w-full mt-4 bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded flex items-center justify-center gap-2"
                    >
                      <Plus /> Start Rescue Mode
                    </button>
                  )}
                </div>
              ) : (
                <div className="text-gray-500">No recommendations available.</div>
              )}
            </div>

            {/* Active Actions */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Clock className="text-green-600" /> Active Rescue Actions</h2>
              {actions.length > 0 ? (
                <div className="space-y-4">
                  {actions.map(action => (
                    <div key={action._id} className="p-4 border rounded-lg shadow-sm border-l-4 border-blue-500">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-bold">{action.title}</h3>
                        <span className="px-2 py-1 text-xs font-semibold rounded bg-blue-100 text-blue-800 capitalize">{action.status.replace('_', ' ')}</span>
                      </div>
                      <div className="text-sm text-gray-600 mb-4">
                        <div>Assigned To: <span className="font-medium">{action.assignedTo}</span></div>
                        <div>Deadline: <span className="font-medium">{new Date(action.deadline).toLocaleString()}</span></div>
                      </div>
                      <div className="flex justify-end gap-2">
                        {action.status === 'assigned' && (
                          <button onClick={() => updateActionStatus(action._id, 'in_progress')} className="text-sm bg-amber-500 hover:bg-amber-600 text-white py-1 px-3 rounded">Start</button>
                        )}
                        {action.status === 'in_progress' && (
                          <button onClick={() => updateActionStatus(action._id, 'completed')} className="text-sm bg-green-500 hover:bg-green-600 text-white py-1 px-3 rounded">Complete</button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-gray-500 p-8 text-center border-2 border-dashed rounded">
                  No active rescue actions.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {!selectedShipment && (
        <div className="container mx-auto p-12 text-center text-gray-500">
          <ShieldAlert className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <p className="text-xl">Select a shipment to view rescue options.</p>
        </div>
      )}
    </div>
  );
};

export default RescuePage;
