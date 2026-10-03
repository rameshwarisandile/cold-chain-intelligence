import React, { useEffect, useState } from 'react';
import { FileText, Download, Play } from 'lucide-react';
import { getReports, generateReport } from '../services/reportService';
import { getShipments } from '../services/shipmentService';

export default function ReportsPage() {
  const [reports, setReports] = useState<any[]>([]); const [shipments, setShipments] = useState<any[]>([]); const [shipmentId, setShipmentId] = useState(''); const [loading, setLoading] = useState(true);
  useEffect(() => { Promise.all([getReports(), getShipments({ limit: 50 })]).then(([reportsResponse, shipmentsResponse]) => { setReports(reportsResponse.data || []); setShipments(shipmentsResponse.data || []); }).finally(() => setLoading(false)); }, []);
  const createReport = async () => { if (!shipmentId) return; await generateReport(Number(shipmentId)); const response = await getReports(); setReports(response.data || []); };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-bold mb-4">Generate Report</h3>
            <form className="space-y-4" onSubmit={event => { event.preventDefault(); createReport(); }}>
            <div>
              <label className="block text-sm font-medium mb-1">Report Type</label>
              <select value={shipmentId} onChange={event => setShipmentId(event.target.value)} className="w-full border rounded p-2"><option value="">Select shipment</option>{shipments.map(shipment => <option key={shipment.id} value={shipment.id}>{shipment.shipment_code} · {shipment.product_name}</option>)}</select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Date Range</label>
              <select className="w-full border rounded p-2"><option>Last 30 Days</option><option>Last Quarter</option></select>
            </div>
            <button type="submit" disabled={!shipmentId} className="w-full bg-blue-600 text-white px-4 py-2 rounded flex items-center justify-center hover:bg-blue-700 disabled:opacity-50">
              <Play className="w-4 h-4 mr-2" /> Generate Now
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Report Name</th>
                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {!loading && reports.map(rep => (
                <tr key={rep.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium flex items-center">
                    <FileText className="w-4 h-4 text-gray-400 mr-2" /> {rep.name}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">{rep.generated_at ? new Date(rep.generated_at).toLocaleDateString() : '—'}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-2 py-1 text-xs rounded-full ${rep.status === 'Ready' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                      {rep.status || 'Ready'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium">
                    <button className="text-blue-600 hover:text-blue-900 disabled:opacity-50" disabled={rep.status !== 'Ready'}>
                      <Download className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {!loading && reports.length === 0 && <tr><td colSpan={4} className="p-8 text-center text-slate-500">No reports generated yet. Select a shipment to generate the first report.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
