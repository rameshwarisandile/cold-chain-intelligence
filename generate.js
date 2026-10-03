const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'client', 'src');

const files = {
  'pages/ai/AnomalyPage.tsx': `import React, { useState, useEffect } from 'react';
import { getShipments } from '../../services/shipmentService';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function AnomalyPage() {
  const [shipments, setShipments] = useState<any[]>([]);
  const [selectedShipment, setSelectedShipment] = useState('');
  const [anomalies, setAnomalies] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getShipments({ status: 'in_transit,at_risk,recovery' }).then(setShipments).catch(console.error);
  }, []);

  const detectAnomalies = async () => {
    if (!selectedShipment) return;
    setLoading(true);
    try {
      await api.post(\`/anomalies/detect/\${selectedShipment}\`);
      toast.success('Anomalies detected successfully');
      const res = await api.get(\`/anomalies?shipment_id=\${selectedShipment}\`);
      setAnomalies(res.data);
    } catch (err) {
      toast.error('Failed to detect anomalies');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <div className="bg-amber-100 text-amber-800 p-4 rounded mb-6 flex items-center">
        🤖 AI Demo Mode — Anomaly detection uses z-score statistical analysis on telemetry data. Results are model-based estimates.
      </div>
      <h1 className="text-2xl font-bold mb-4">Anomaly Detection</h1>
      <div className="flex gap-4 mb-6">
        <select 
          className="border p-2 rounded" 
          value={selectedShipment} 
          onChange={e => setSelectedShipment(e.target.value)}
        >
          <option value="">Select Shipment</option>
          {shipments.map(s => <option key={s.id} value={s.id}>{s.code}</option>)}
        </select>
        <button 
          onClick={detectAnomalies} 
          disabled={!selectedShipment || loading}
          className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
        >
          {loading ? 'Detecting...' : 'Detect Anomalies'}
        </button>
      </div>

      {anomalies.length > 0 ? (
        <div>
          <div className="h-64 mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={anomalies}>
                <XAxis dataKey="metric_type" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="severity" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <table className="w-full bg-white shadow rounded">
            <thead>
              <tr className="bg-gray-50 border-b">
                <th className="p-3 text-left">Metric</th>
                <th className="p-3 text-left">Severity</th>
                <th className="p-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {anomalies.map(a => (
                <tr key={a.id} className="border-b">
                  <td className="p-3">{a.metric_type}</td>
                  <td className="p-3">{a.severity}</td>
                  <td className="p-3">{a.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="text-gray-500">No anomalies detected.</div>
      )}
    </div>
  );
}`,
  'pages/ai/RiskPage.tsx': `import React from 'react';
export default function RiskPage() { return <div className="p-6">Risk Page Coming Soon...</div>; }`,
  'pages/ai/RootCausePage.tsx': `import React from 'react';
export default function RootCausePage() { return <div className="p-6">Root Cause Page Coming Soon...</div>; }`,
  'pages/ai/WhatIfPage.tsx': `import React from 'react';
export default function WhatIfPage() { return <div className="p-6">What-If Page Coming Soon...</div>; }`,
  'pages/rescue/AlertsPage.tsx': `import React from 'react';
export default function AlertsPage() { return <div className="p-6">Alerts Page Coming Soon...</div>; }`,
  'pages/rescue/RescuePage.tsx': `import React from 'react';
export default function RescuePage() { return <div className="p-6">Rescue Page Coming Soon...</div>; }`,
  'pages/rescue/ActionsPage.tsx': `import React from 'react';
export default function ActionsPage() { return <div className="p-6">Actions Page Coming Soon...</div>; }`,
  'pages/rescue/EscalationPage.tsx': `import React from 'react';
export default function EscalationPage() { return <div className="p-6">Escalation Page Coming Soon...</div>; }`,
  'pages/evidence/TimelinePage.tsx': `import React from 'react';
export default function TimelinePage() { return <div className="p-6">Timeline Page Coming Soon...</div>; }`,
  'pages/evidence/EvidencePage.tsx': `import React from 'react';
export default function EvidencePage() { return <div className="p-6">Evidence Page Coming Soon...</div>; }`,
  'pages/evidence/HandoverPage.tsx': `import React from 'react';
export default function HandoverPage() { return <div className="p-6">Handover Page Coming Soon...</div>; }`,
  'pages/incidents/IncidentListPage.tsx': `import React from 'react';
export default function IncidentListPage() { return <div className="p-6">Incident List Page Coming Soon...</div>; }`,
  'pages/incidents/IncidentDetailPage.tsx': `import React from 'react';
export default function IncidentDetailPage() { return <div className="p-6">Incident Detail Page Coming Soon...</div>; }`,
  'pages/advanced/ProtectionScorePage.tsx': `import React from 'react';
export default function ProtectionScorePage() { return <div className="p-6">Protection Score Page Coming Soon...</div>; }`,
  'pages/advanced/SensorTrustPage.tsx': `import React from 'react';
export default function SensorTrustPage() { return <div className="p-6">Sensor Trust Page Coming Soon...</div>; }`,
  'pages/advanced/MultiModalPage.tsx': `import React from 'react';
export default function MultiModalPage() { return <div className="p-6">Multi-Modal Page Coming Soon...</div>; }`,
  'pages/AnalyticsPage.tsx': `import React from 'react';
export default function AnalyticsPage() { return <div className="p-6">Analytics Page Coming Soon...</div>; }`,
  'pages/ReportsPage.tsx': `import React from 'react';
export default function ReportsPage() { return <div className="p-6">Reports Page Coming Soon...</div>; }`,
  'pages/ProfilePage.tsx': `import React from 'react';
export default function ProfilePage() { return <div className="p-6">Profile Page Coming Soon...</div>; }`,
  'pages/SettingsPage.tsx': `import React from 'react';
export default function SettingsPage() { return <div className="p-6">Settings Page Coming Soon...</div>; }`,
  'layouts/AppLayout.tsx': `import React from 'react';
import { Outlet, Link } from 'react-router-dom';

export default function AppLayout() {
  return (
    <div className="flex h-screen bg-gray-100">
      <aside className="w-64 bg-slate-900 text-white overflow-y-auto hidden md:block">
        <div className="p-4 text-xl font-bold border-b border-slate-700">❄️ CHILLNET</div>
        <nav className="p-4 space-y-2">
          <Link to="/dashboard" className="block py-2">Dashboard</Link>
          <Link to="/shipments" className="block py-2">Shipments</Link>
          <Link to="/monitoring" className="block py-2">Live Monitoring</Link>
          <Link to="/ai/anomalies" className="block py-2">Anomaly Detection</Link>
          <Link to="/ai/risk" className="block py-2">Risk Prediction</Link>
          <Link to="/ai/root-cause" className="block py-2">Root Cause Analysis</Link>
          <Link to="/ai/what-if" className="block py-2">What-if Simulator</Link>
          <Link to="/alerts" className="block py-2">Smart Alerts</Link>
          <Link to="/rescue" className="block py-2">Rescue Mode</Link>
          <Link to="/actions" className="block py-2">Actions</Link>
          <Link to="/escalation" className="block py-2">Escalation</Link>
          <Link to="/timeline" className="block py-2">Shipment Timeline</Link>
          <Link to="/evidence" className="block py-2">Chain of Evidence</Link>
          <Link to="/handover" className="block py-2">Handover</Link>
          <Link to="/incidents" className="block py-2">Incidents</Link>
          <Link to="/protection-score" className="block py-2">Protection Score</Link>
          <Link to="/sensor-trust" className="block py-2">Sensor Trust</Link>
          <Link to="/multimodal" className="block py-2">Multi-modal</Link>
          <Link to="/analytics" className="block py-2">Analytics</Link>
          <Link to="/reports" className="block py-2">Reports</Link>
        </nav>
      </aside>
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}`,
  'App.tsx': `import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import AppLayout from './layouts/AppLayout';
import DashboardPage from './pages/DashboardPage';
import ShipmentListPage from './pages/shipments/ShipmentListPage';
import MonitoringPage from './pages/monitoring/MonitoringPage';
import AnomalyPage from './pages/ai/AnomalyPage';
import RiskPage from './pages/ai/RiskPage';
import RootCausePage from './pages/ai/RootCausePage';
import WhatIfPage from './pages/ai/WhatIfPage';
import AlertsPage from './pages/rescue/AlertsPage';
import RescuePage from './pages/rescue/RescuePage';
import ActionsPage from './pages/rescue/ActionsPage';
import EscalationPage from './pages/rescue/EscalationPage';
import TimelinePage from './pages/evidence/TimelinePage';
import EvidencePage from './pages/evidence/EvidencePage';
import HandoverPage from './pages/evidence/HandoverPage';
import IncidentListPage from './pages/incidents/IncidentListPage';
import IncidentDetailPage from './pages/incidents/IncidentDetailPage';
import ProtectionScorePage from './pages/advanced/ProtectionScorePage';
import SensorTrustPage from './pages/advanced/SensorTrustPage';
import MultiModalPage from './pages/advanced/MultiModalPage';
import AnalyticsPage from './pages/AnalyticsPage';
import ReportsPage from './pages/ReportsPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="shipments" element={<ShipmentListPage />} />
          <Route path="monitoring" element={<MonitoringPage />} />
          
          <Route path="ai/anomalies" element={<AnomalyPage />} />
          <Route path="ai/risk" element={<RiskPage />} />
          <Route path="ai/root-cause" element={<RootCausePage />} />
          <Route path="ai/what-if" element={<WhatIfPage />} />
          
          <Route path="alerts" element={<AlertsPage />} />
          <Route path="rescue" element={<RescuePage />} />
          <Route path="actions" element={<ActionsPage />} />
          <Route path="escalation" element={<EscalationPage />} />
          
          <Route path="timeline" element={<TimelinePage />} />
          <Route path="evidence" element={<EvidencePage />} />
          <Route path="handover" element={<HandoverPage />} />
          
          <Route path="incidents" element={<IncidentListPage />} />
          <Route path="incidents/:id" element={<IncidentDetailPage />} />
          
          <Route path="protection-score" element={<ProtectionScorePage />} />
          <Route path="sensor-trust" element={<SensorTrustPage />} />
          <Route path="multimodal" element={<MultiModalPage />} />
          
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="reports" element={<ReportsPage />} />
          
          <Route path="profile" element={<ProfilePage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
export default App;`
};

for (const [fileRelPath, content] of Object.entries(files)) {
  const fullPath = path.join(srcDir, fileRelPath);
  const dir = path.dirname(fullPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(fullPath, content);
  console.log('Created:', fullPath);
}
