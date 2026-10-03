import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle, Clock, Plus, Search, Edit2, XCircle, Eye } from 'lucide-react';
import api from '../../utils/api';
import { Link } from 'react-router-dom';

interface Incident {
  id: string;
  title: string;
  type: string;
  status: 'Open' | 'Investigating' | 'Resolved';
  date: string;
  severity: 'High' | 'Medium' | 'Low';
}

export default function IncidentListPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newIncident, setNewIncident] = useState({ title: '', type: '', severity: 'Medium' });

  useEffect(() => {
    fetchIncidents();
  }, []);

  const fetchIncidents = async () => {
    try {
      const res = await api.get('/incidents');
      setIncidents((res.data?.data || []).map((incident: any) => ({ id: incident.incident_code || incident.id, title: incident.title, type: incident.incident_type, status: incident.status, date: incident.detected_at || incident.created_at, severity: incident.severity })));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const shipment = await api.get('/shipments', { params: { limit: 1 } });
      const res = await api.post('/incidents', { ...newIncident, shipment_id: shipment.data?.data?.[0]?.id, incident_type: newIncident.type.toLowerCase() });
      await fetchIncidents();
      setIsModalOpen(false);
    } catch (error) {
      console.error(error);
    }
  };

  const stats = {
    open: incidents.filter(i => i.status === 'Open').length,
    investigating: incidents.filter(i => i.status === 'Investigating').length,
    resolved: incidents.filter(i => i.status === 'Resolved').length,
    total: incidents.length
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Incident Management</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Open</p>
              <p className="text-2xl font-bold">{stats.open}</p>
            </div>
            <AlertCircle className="text-red-500" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Investigating</p>
              <p className="text-2xl font-bold">{stats.investigating}</p>
            </div>
            <Clock className="text-yellow-500" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Resolved</p>
              <p className="text-2xl font-bold">{stats.resolved}</p>
            </div>
            <CheckCircle className="text-green-500" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Incidents</p>
              <p className="text-2xl font-bold">{stats.total}</p>
            </div>
            <AlertCircle className="text-blue-500" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="p-4 border-b flex justify-between items-center">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input type="text" placeholder="Search incidents..." className="pl-10 pr-4 py-2 border rounded-md" />
          </div>
        </div>
        <table className="w-full text-left">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">ID</th>
              <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Title</th>
              <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Type</th>
              <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Date</th>
              <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {incidents.map((inc) => (
              <tr key={inc.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 text-sm font-medium text-gray-900">{inc.id}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{inc.title}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{inc.type}</td>
                <td className="px-6 py-4 text-sm">
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    inc.status === 'Open' ? 'bg-red-100 text-red-800' :
                    inc.status === 'Investigating' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {inc.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">{inc.date}</td>
                <td className="px-6 py-4 text-sm font-medium space-x-2">
                  <Link to={`/incidents/${inc.id}`} className="text-blue-600 hover:text-blue-900"><Eye className="w-4 h-4 inline" /></Link>
                  <button className="text-gray-600 hover:text-gray-900"><Edit2 className="w-4 h-4 inline" /></button>
                  <button className="text-red-600 hover:text-red-900"><XCircle className="w-4 h-4 inline" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button
        onClick={() => setIsModalOpen(true)}
        className="fixed bottom-8 right-8 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-colors"
      >
        <Plus className="w-6 h-6" />
      </button>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Create Incident</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Title</label>
                <input required type="text" className="w-full border rounded p-2" value={newIncident.title} onChange={e => setNewIncident({...newIncident, title: e.target.value})} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Type</label>
                <select className="w-full border rounded p-2" value={newIncident.type} onChange={e => setNewIncident({...newIncident, type: e.target.value})}>
                  <option value="">Select Type</option>
                  <option value="Temperature">Temperature</option>
                  <option value="Shock">Shock</option>
                  <option value="Theft">Theft</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Severity</label>
                <select className="w-full border rounded p-2" value={newIncident.severity} onChange={e => setNewIncident({...newIncident, severity: e.target.value as any})}>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
              <div className="flex justify-end space-x-2 mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border rounded hover:bg-gray-50">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
