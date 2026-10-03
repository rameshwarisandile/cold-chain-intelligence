import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, Plus, CheckCircle, AlertTriangle, X } from 'lucide-react';

interface Handover {
  _id: string;
  shipmentId: string;
  shipmentCode: string;
  fromParty: string;
  toParty: string;
  location: string;
  condition: 'good' | 'damaged' | 'temperature_excursion' | 'unknown';
  notes: string;
  timestamp: string;
  confirmed: boolean;
}

const HandoverPage = () => {
  const [handovers, setHandovers] = useState<Handover[]>([]);
  const [showModal, setShowModal] = useState(false);

  const fetchHandovers = async () => {
    try {
      const { data } = await axios.get('/api/handover');
      setHandovers(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchHandovers();
  }, []);

  const confirmHandover = async (id: string) => {
    try {
      await axios.patch(`/api/handover/${id}/confirm`);
      fetchHandovers();
    } catch (err) {
      console.error(err);
    }
  };

  const createHandover = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    try {
      await axios.post('/api/handover', Object.fromEntries(formData));
      setShowModal(false);
      fetchHandovers();
    } catch (err) {
      console.error(err);
    }
  };

  const stats = {
    total: handovers.length,
    pending: handovers.filter(h => !h.confirmed).length,
    issues: handovers.filter(h => h.condition === 'damaged' || h.condition === 'temperature_excursion').length
  };

  const getConditionBadge = (condition: string) => {
    switch(condition) {
      case 'good': return <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">Good Condition</span>;
      case 'damaged': return <span className="px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-800 flex items-center gap-1 w-max"><AlertTriangle size={12} /> Damaged</span>;
      case 'temperature_excursion': return <span className="px-2 py-1 text-xs font-medium rounded-full bg-orange-100 text-orange-800 flex items-center gap-1 w-max"><AlertTriangle size={12} /> Temp Excursion</span>;
      default: return <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800">Unknown</span>;
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2"><Users className="text-purple-600" /> Custody Handovers</h1>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 flex items-center gap-2"
        >
          <Plus size={18} /> Record Handover
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-purple-500">
          <div className="text-gray-500 text-sm font-semibold">Total Handovers</div>
          <div className="text-2xl font-bold">{stats.total}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-yellow-500">
          <div className="text-gray-500 text-sm font-semibold">Pending Confirmation</div>
          <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-red-500">
          <div className="text-gray-500 text-sm font-semibold">Reported Issues</div>
          <div className="text-2xl font-bold text-red-600">{stats.issues}</div>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Shipment</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Transfer</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location & Time</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Condition</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {handovers.map(handover => (
              <tr key={handover._id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900 font-mono">{handover.shipmentCode}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">From: <span className="font-semibold">{handover.fromParty}</span></div>
                  <div className="text-sm text-gray-900">To: <span className="font-semibold">{handover.toParty}</span></div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{handover.location}</div>
                  <div className="text-xs text-gray-500">{new Date(handover.timestamp).toLocaleString()}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {getConditionBadge(handover.condition)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {handover.confirmed ? (
                    <span className="flex items-center gap-1 text-green-600 text-sm font-medium"><CheckCircle size={16} /> Confirmed</span>
                  ) : (
                    <span className="flex items-center gap-1 text-yellow-600 text-sm font-medium">Pending</span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  {!handover.confirmed && (
                    <button onClick={() => confirmHandover(handover._id)} className="text-purple-600 hover:text-purple-900 bg-purple-50 px-3 py-1 rounded">Confirm</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {handovers.length === 0 && (
          <div className="p-8 text-center text-gray-500">No handover records found.</div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-lg font-bold">Record Handover</h2>
              <button onClick={() => setShowModal(false)}><X className="text-gray-500 hover:text-gray-700" /></button>
            </div>
            <form onSubmit={createHandover} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Shipment Code</label>
                <input name="shipmentCode" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">From Party</label>
                  <input name="fromParty" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">To Party</label>
                  <input name="toParty" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Location</label>
                <input name="location" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Condition at Handover</label>
                <select name="condition" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2">
                  <option value="good">Good</option>
                  <option value="damaged">Damaged</option>
                  <option value="temperature_excursion">Temperature Excursion</option>
                  <option value="unknown">Unknown</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Notes (Optional)</label>
                <textarea name="notes" rows={2} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Timestamp</label>
                <input type="datetime-local" name="timestamp" defaultValue={new Date().toISOString().slice(0, 16)} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
              </div>
              <div className="pt-4 flex justify-end gap-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded text-gray-700 hover:bg-gray-50">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700">Record</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default HandoverPage;
