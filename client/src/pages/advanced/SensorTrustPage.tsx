import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { ShieldAlert, ShieldCheck, Activity } from 'lucide-react';

export default function SensorTrustPage() {
  const [sensors, setSensors] = useState<any[]>([]);

  useEffect(() => {
    api.get('/shipments', { params: { limit: 1 } }).then(async response => {
      const shipment = response.data?.data?.[0];
      if (!shipment) return [];
      const trust = await api.get(`/sensor-trust/${shipment.id}`);
      return (trust.data?.data || []).map((sensor: any) => ({ id: sensor.id, type: sensor.sensor_type, trustLevel: Number(sensor.trust_score || 0), status: sensor.trust_level }));
    }).then(setSensors).catch(() => setSensors([]));
  }, []);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Sensor Trust Evaluation</h1>
        <div className="space-x-4">
          <span className="text-xs text-cold-700 bg-cold-50 border border-cold-100 rounded-md px-3 py-2">Latest connected shipment</span>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">
            Evaluate Sensors
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sensors.map(sensor => (
          <div key={sensor.id} className="bg-white p-6 rounded-lg shadow flex flex-col">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="font-bold text-lg">{sensor.type}</h3>
                <p className="text-sm text-gray-500">{sensor.id}</p>
              </div>
              {sensor.trustLevel > 90 ? (
                <ShieldCheck className="text-green-500 w-6 h-6" />
              ) : sensor.trustLevel > 70 ? (
                <Activity className="text-yellow-500 w-6 h-6" />
              ) : (
                <ShieldAlert className="text-red-500 w-6 h-6" />
              )}
            </div>
            
            <div className="mt-auto">
              <div className="flex justify-between text-sm mb-1">
                <span>Trust Score</span>
                <span className="font-semibold">{sensor.trustLevel}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${sensor.trustLevel > 90 ? 'bg-green-500' : sensor.trustLevel > 70 ? 'bg-yellow-500' : 'bg-red-500'}`} 
                  style={{ width: `${sensor.trustLevel}%` }}
                ></div>
              </div>
              <p className="mt-3 text-sm text-gray-600">Status: <span className="font-medium">{sensor.status}</span></p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
