import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { Truck, Ship, Plane, Plus } from 'lucide-react';

export default function MultiModalPage() {
  const [legs, setLegs] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);

  useEffect(() => {
    api.get('/shipments', { params: { limit: 1 } }).then(async response => {
      const shipment = response.data?.data?.[0];
      if (!shipment) return [];
      const legsResponse = await api.get(`/shipments/${shipment.id}/legs`);
      return legsResponse.data?.data || [];
    }).then(setLegs).catch(() => setLegs([]));
  }, []);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Multi-Modal Journey</h1>
        <button onClick={() => setShowAdd(true)} className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center">
          <Plus className="w-4 h-4 mr-2" /> Add Leg
        </button>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-bold mb-6">Transport Legs Timeline</h3>
        <div className="relative">
          <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-200"></div>
          <div className="space-y-8 relative">
            {legs.map((leg, idx) => {
              const Icon = leg.icon || Truck;
              return (
                <div key={leg.id} className="flex items-start">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center shrink-0 border-4 border-white shadow-sm z-10 ${
                    leg.status === 'Completed' ? 'bg-green-100 text-green-600' : 
                    leg.status === 'In Progress' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400'
                  }`}>
                    <Icon className="w-8 h-8" />
                  </div>
                  <div className="ml-6 pt-2">
                    <h4 className="text-lg font-bold">{leg.mode} Transport</h4>
                    <p className="text-gray-600">{leg.origin} → {leg.destination}</p>
                    <span className={`inline-block mt-2 px-3 py-1 text-xs font-medium rounded-full ${
                      leg.status === 'Completed' ? 'bg-green-100 text-green-800' : 
                      leg.status === 'In Progress' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {leg.status}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {showAdd && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Add Transport Leg</h2>
            <form onSubmit={e => { e.preventDefault(); setShowAdd(false); }} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Mode of Transport</label>
                <select className="w-full border rounded p-2"><option>Truck</option><option>Ship</option><option>Plane</option><option>Train</option></select>
              </div>
              <div><label className="block text-sm font-medium mb-1">Origin</label><input type="text" className="w-full border rounded p-2" /></div>
              <div><label className="block text-sm font-medium mb-1">Destination</label><input type="text" className="w-full border rounded p-2" /></div>
              <div className="flex justify-end space-x-2 mt-6">
                <button type="button" onClick={() => setShowAdd(false)} className="px-4 py-2 border rounded">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Add Leg</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
