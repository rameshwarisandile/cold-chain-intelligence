import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../utils/api';
import { AlertTriangle, Clock, FileText, Camera, Activity } from 'lucide-react';

export default function IncidentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState('details');
  const [isEditing, setIsEditing] = useState(false);
  const [incident, setIncident] = useState<any>(null);

  useEffect(() => {
    api.get(`/incidents/${id}`).then(res => setIncident(res.data?.data)).catch(() => setIncident(null));
  }, [id]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.put(`/incidents/${id}`, incident);
    setIsEditing(false);
  };

  if (!incident) return <div className="p-8 text-slate-500">Incident not found or unavailable.</div>;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{incident.title}</h1>
            <p className="text-sm text-gray-500">ID: {incident.id}</p>
          </div>
          <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium">
            {incident.status}
          </span>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="flex border-b">
          {['details', 'damage', 'timeline', 'evidence', 'actions'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 text-sm font-medium capitalize ${activeTab === tab ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="p-6">
          {activeTab === 'details' && (
            <div>
              <div className="flex justify-between mb-4">
                <h3 className="text-lg font-medium">Incident Details</h3>
                <button onClick={() => setIsEditing(!isEditing)} className="text-blue-600 text-sm">
                  {isEditing ? 'Cancel' : 'Edit Details'}
                </button>
              </div>
              {isEditing ? (
                <form onSubmit={handleUpdate} className="space-y-4 max-w-lg">
                  <div>
                    <label className="block text-sm font-medium mb-1">Description</label>
                    <textarea className="w-full border rounded p-2" rows={4} value={incident.description} onChange={e => setIncident({...incident, description: e.target.value})} />
                  </div>
                  <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">Save Changes</button>
                </form>
              ) : (
                <p className="text-gray-700">{incident.description}</p>
              )}
            </div>
          )}

          {activeTab === 'damage' && (
            <div className="max-w-lg space-y-4">
              <h3 className="text-lg font-medium">Damage & Loss Assessment</h3>
              <form onSubmit={handleUpdate} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Estimated Loss ($)</label>
                  <input type="number" className="w-full border rounded p-2" value={incident.damageEstimate} onChange={e => setIncident({...incident, damageEstimate: e.target.value})} />
                </div>
                <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">Update Assessment</button>
              </form>
            </div>
          )}

          {activeTab === 'timeline' && (
            <div className="space-y-4">
              <div className="flex items-start space-x-3"><Clock className="text-gray-400 mt-1" /><div><p className="font-medium">Detected</p><p className="text-sm text-gray-500">{incident.detected_at ? new Date(incident.detected_at).toLocaleString() : 'Time unavailable'}</p></div></div>
              <div className="flex items-start space-x-3"><Activity className="text-gray-400 mt-1" /><div><p className="font-medium">Current status</p><p className="text-sm text-gray-500 capitalize">{incident.status}</p></div></div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
