import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ShieldCheck, FileText, CheckCircle, Plus, X, Search, AlertCircle } from 'lucide-react';

interface Evidence {
  _id: string;
  shipmentId: string;
  title: string;
  description: string;
  type: string;
  url?: string;
  verified: boolean;
  systemGenerated: boolean;
  createdAt: string;
}

const EvidencePage = () => {
  const [shipments, setShipments] = useState<any[]>([]);
  const [selectedShipment, setSelectedShipment] = useState<string>('');
  const [evidenceList, setEvidenceList] = useState<Evidence[]>([]);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const fetchShipments = async () => {
      try {
        const { data } = await axios.get('/api/shipments');
        setShipments(data);
        if (data.length > 0) setSelectedShipment(data[0]._id);
      } catch (err) {
        console.error(err);
      }
    };
    fetchShipments();
  }, []);

  useEffect(() => {
    if (!selectedShipment) return;
    const fetchEvidence = async () => {
      try {
        const { data } = await axios.get(`/api/evidence/shipment/${selectedShipment}`);
        setEvidenceList(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchEvidence();
  }, [selectedShipment]);

  const verifyEvidence = async (id: string) => {
    try {
      await axios.patch(`/api/evidence/${id}/verify`);
      setEvidenceList(evidenceList.map(e => e._id === id ? { ...e, verified: true } : e));
    } catch (err) {
      console.error(err);
    }
  };

  const addEvidence = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.append('shipmentId', selectedShipment);
    formData.append('systemGenerated', 'false');
    formData.append('verified', 'false');
    
    try {
      await axios.post(`/api/evidence`, Object.fromEntries(formData));
      setShowModal(false);
      const { data } = await axios.get(`/api/evidence/shipment/${selectedShipment}`);
      setEvidenceList(data);
    } catch (err) {
      console.error(err);
    }
  };

  const stats = {
    total: evidenceList.length,
    verified: evidenceList.filter(e => e.verified).length,
    unverified: evidenceList.filter(e => !e.verified).length,
    system: evidenceList.filter(e => e.systemGenerated).length
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold flex items-center gap-2"><ShieldCheck className="text-green-600" /> Chain of Evidence</h1>
        <div className="flex gap-4">
          <select 
            value={selectedShipment} 
            onChange={e => setSelectedShipment(e.target.value)}
            className="border rounded p-2 focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            <option value="">Select Shipment...</option>
            {shipments.map(s => (
              <option key={s._id} value={s._id}>{s.code}</option>
            ))}
          </select>
          <button 
            onClick={() => setShowModal(true)}
            disabled={!selectedShipment}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50 flex items-center gap-2"
          >
            <Plus size={18} /> Add Evidence
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-gray-500">
          <div className="text-gray-500 text-sm font-semibold">Total Evidence</div>
          <div className="text-2xl font-bold">{stats.total}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-green-500">
          <div className="text-gray-500 text-sm font-semibold">Verified</div>
          <div className="text-2xl font-bold text-green-600">{stats.verified}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-red-500">
          <div className="text-gray-500 text-sm font-semibold">Unverified</div>
          <div className="text-2xl font-bold text-red-600">{stats.unverified}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-blue-500">
          <div className="text-gray-500 text-sm font-semibold">System Generated</div>
          <div className="text-2xl font-bold text-blue-600">{stats.system}</div>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title / Description</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Source</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white">
            {evidenceList.map(item => (
              <tr key={item._id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <FileText className="text-gray-400" size={20} />
                    <div>
                      <div className="font-medium text-gray-900">{item.title}</div>
                      <div className="text-sm text-gray-500">{item.description}</div>
                      {item.url && <a href={item.url} target="_blank" rel="noreferrer" className="text-sm text-blue-500 hover:underline">View Attachment</a>}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">{item.type}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {item.systemGenerated ? (
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">System</span>
                  ) : (
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">Manual</span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(item.createdAt).toLocaleString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {item.verified ? (
                    <span className="flex items-center gap-1 text-green-600 text-sm font-medium"><CheckCircle size={16} /> Verified</span>
                  ) : (
                    <span className="flex items-center gap-1 text-red-500 text-sm font-medium"><AlertCircle size={16} /> Unverified</span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  {!item.verified && (
                    <button onClick={() => verifyEvidence(item._id)} className="text-green-600 hover:text-green-900">Verify</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {evidenceList.length === 0 && (
          <div className="p-8 text-center text-gray-500">No evidence recorded for this shipment.</div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-lg font-bold">Add Manual Evidence</h2>
              <button onClick={() => setShowModal(false)}><X className="text-gray-500 hover:text-gray-700" /></button>
            </div>
            <form onSubmit={addEvidence} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Title</label>
                <input name="title" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <textarea name="description" required rows={3} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Type</label>
                <select name="type" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2">
                  <option value="document">Document</option>
                  <option value="photo">Photo</option>
                  <option value="note">Note</option>
                  <option value="signature">Signature</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Attachment URL (Optional)</label>
                <input name="url" type="url" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
              </div>
              <div className="pt-4 flex justify-end gap-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded text-gray-700 hover:bg-gray-50">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">Add Evidence</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EvidencePage;
