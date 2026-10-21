import React, { useEffect, useState } from 'react';
import { Download, FileText, LoaderCircle, Play } from 'lucide-react';
import toast from 'react-hot-toast';
import { getReports, generateReport, getReportById } from '../services/reportService';
import { getShipments } from '../services/shipmentService';

const escapeHtml = (value: unknown) => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character] || character));
const saveText = (fileName: string, content: string, type: string) => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a'); anchor.href = url; anchor.download = fileName; anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};
const unwrap = (response: any) => response?.data?.data ?? response?.data ?? [];

export default function ReportsPage() {
  const [reports, setReports] = useState<any[]>([]);
  const [shipments, setShipments] = useState<any[]>([]);
  const [shipmentId, setShipmentId] = useState('');
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [exporting, setExporting] = useState<number | null>(null);

  const refresh = async () => {
    const [reportResponse, shipmentResponse] = await Promise.all([getReports(), getShipments({ limit: 100 })]);
    setReports(Array.isArray(reportResponse?.data) ? reportResponse.data : []);
    setShipments(Array.isArray(shipmentResponse?.data) ? shipmentResponse.data : []);
  };

  useEffect(() => { refresh().catch(() => toast.error('Could not load reports. Check the server connection.')).finally(() => setLoading(false)); }, []);

  const createReport = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!shipmentId) return;
    setGenerating(true);
    try {
      await generateReport(Number(shipmentId));
      await refresh();
      toast.success('Shipment report generated.');
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Report could not be generated.');
    } finally { setGenerating(false); }
  };

  const exportReport = async (report: any) => {
    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (!printWindow) { toast.error('Allow pop-ups to export a printable report.'); return; }
    setExporting(report.id);
    try {
      const response = await getReportById(Number(report.id));
      const record = unwrap(response);
      let content = record.content ?? {};
      if (typeof content === 'string') { try { content = JSON.parse(content); } catch { content = { details: content }; } }
      const shipment = content.shipment || {};
      const summary = [
        ['Report code', record.report_code || report.report_code], ['Report type', record.report_type || report.report_type],
        ['Shipment', shipment.shipment_code || report.shipment_code], ['Product', shipment.product_name || report.product_name],
        ['Route', `${shipment.origin_city || ''} to ${shipment.destination_city || ''}`], ['Status', shipment.status],
        ['Generated', record.generated_at ? new Date(record.generated_at).toLocaleString() : new Date().toLocaleString()],
      ];
      const sections = [['Alerts', content.alerts], ['Incidents', content.incidents], ['Handovers', content.handovers]];
      printWindow.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(record.title || report.report_code)}</title><style>body{font:14px Arial,sans-serif;color:#172033;max-width:900px;margin:40px auto;padding:0 24px}h1{color:#123b69}h2{margin-top:28px;border-bottom:1px solid #ccd5e0;padding-bottom:8px}table{width:100%;border-collapse:collapse}td,th{text-align:left;padding:9px;border-bottom:1px solid #e3e8ef;vertical-align:top}td:first-child{font-weight:bold;width:170px}.print{position:fixed;right:24px;top:20px;padding:10px 16px;background:#1262a3;color:#fff;border:0;border-radius:6px;cursor:pointer}@media print{.print{display:none}body{margin:0;max-width:none}}</style></head><body><button class="print" onclick="window.print()">Print / Save as PDF</button><h1>${escapeHtml(record.title || report.title || 'Shipment report')}</h1><table>${summary.map(row => `<tr><td>${escapeHtml(row[0])}</td><td>${escapeHtml(row[1] || '�')}</td></tr>`).join('')}</table>${sections.map(([title, rows]) => `<h2>${title} (${Array.isArray(rows) ? rows.length : 0})</h2>${Array.isArray(rows) && rows.length ? `<table><thead><tr>${Object.keys(rows[0]).slice(0, 8).map(key => `<th>${escapeHtml(key.replace(/_/g, ' '))}</th>`).join('')}</tr></thead><tbody>${rows.map((row: any) => `<tr>${Object.keys(rows[0]).slice(0, 8).map(key => `<td>${escapeHtml(row[key])}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '<p>No records for this section.</p>'}`).join('')}<script>setTimeout(()=>window.print(),300)</script></body></html>`);
      printWindow.document.close();
    } catch (error: any) {
      printWindow.close();
      toast.error(error?.response?.data?.message || 'Could not load report for export.');
    } finally { setExporting(null); }
  };

  const exportReportList = () => {
    const csv = [['Report Code', 'Shipment', 'Product', 'Type', 'Generated At'], ...reports.map(report => [report.report_code, report.shipment_code, report.product_name, report.report_type, report.generated_at])]
      .map(row => row.map(value => `"${String(value ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
    saveText('chillnet-reports.csv', csv, 'text/csv;charset=utf-8');
  };

  return <div className="page-container space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-bold text-slate-900">Reports</h1><p className="text-sm text-slate-500 mt-1">Generate shipment reports from saved alerts, incidents, and handovers.</p></div><button onClick={exportReportList} disabled={!reports.length} className="btn-secondary inline-flex items-center gap-2 disabled:opacity-50"><Download size={16}/> Export report list</button></div>
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <section className="card p-6"><h2 className="text-lg font-bold mb-4">Generate shipment report</h2><form className="space-y-4" onSubmit={createReport}><label className="block text-sm font-medium">Shipment<select required value={shipmentId} onChange={event => setShipmentId(event.target.value)} className="input mt-1"><option value="">Select shipment</option>{shipments.map(shipment => <option key={shipment.id} value={shipment.id}>{shipment.shipment_code} � {shipment.product_name}</option>)}</select></label><button type="submit" disabled={!shipmentId || generating} className="btn-primary w-full inline-flex justify-center items-center gap-2 disabled:opacity-50">{generating ? <LoaderCircle size={16} className="animate-spin"/> : <Play size={16}/>} {generating ? 'Generating...' : 'Generate report'}</button></form></section>
      <section className="card lg:col-span-2 overflow-hidden"><div className="overflow-x-auto"><table className="w-full text-left"><thead className="bg-slate-50 border-b"><tr><th className="px-5 py-3 text-xs uppercase text-slate-500">Report</th><th className="px-5 py-3 text-xs uppercase text-slate-500">Shipment</th><th className="px-5 py-3 text-xs uppercase text-slate-500">Generated</th><th className="px-5 py-3 text-xs uppercase text-slate-500">Export</th></tr></thead><tbody className="divide-y divide-slate-100">{reports.map(report => <tr key={report.id}><td className="px-5 py-4 text-sm"><div className="font-semibold text-slate-800 flex items-center gap-2"><FileText size={16} className="text-cold-600"/>{report.title || report.report_code}</div><div className="text-xs text-slate-500 mt-1">{report.report_type}</div></td><td className="px-5 py-4 text-sm">{report.shipment_code}<div className="text-xs text-slate-500">{report.product_name}</div></td><td className="px-5 py-4 text-sm text-slate-600">{report.generated_at ? new Date(report.generated_at).toLocaleString() : '�'}</td><td className="px-5 py-4"><button onClick={() => exportReport(report)} disabled={exporting === report.id} className="btn-secondary inline-flex items-center gap-2 text-sm disabled:opacity-50">{exporting === report.id ? <LoaderCircle size={15} className="animate-spin"/> : <Download size={15}/>} PDF / Print</button></td></tr>)}{!loading && !reports.length && <tr><td colSpan={4} className="p-8 text-center text-slate-500">No reports yet. Select a shipment to generate the first report.</td></tr>}{loading && <tr><td colSpan={4} className="p-8 text-center text-slate-500">Loading reports...</td></tr>}</tbody></table></div></section>
    </div>
  </div>;
}
