import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth, AuthProvider } from './contexts/AuthContext';
import { AuthLayout } from './layouts/AuthLayout';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import { Toaster } from 'react-hot-toast';
import AppLayout from './layouts/AppLayout';

import DashboardPage from './pages/DashboardPage';
import ShipmentListPage from './pages/shipments/ShipmentListPage';
import ShipmentCreatePage from './pages/shipments/ShipmentCreatePage';
import ShipmentDetailPage from './pages/shipments/ShipmentDetailPage';
import MonitoringPage from './pages/monitoring/MonitoringPage';

import AnomalyPage from './pages/ai/AnomalyPage';
import RiskPage from './pages/ai/RiskPage';
import RootCausePage from './pages/ai/RootCausePage';
import WhatIfPage from './pages/ai/WhatIfPage';
import DatasetIntelligencePage from './pages/DatasetIntelligencePage';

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
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import { canAccessPath } from './utils/roleAccess';

function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();
  if (isLoading) return <div className="p-6 text-center">Loading...</div>;
  return isAuthenticated ? <AppLayout /> : <Navigate to="/login" replace state={{ from: location }} />;
}

function RoleAccessRoute() {
  const { user } = useAuth();
  const location = useLocation();
  return canAccessPath(user, location.pathname)
    ? <Outlet />
    : <Navigate to="/dashboard" replace />;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" />
        <Routes>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          </Route>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route element={<ProtectedRoute />}>
          <Route element={<RoleAccessRoute />}>
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="shipments" element={<ShipmentListPage />} />
          <Route path="shipments/create" element={<ShipmentCreatePage />} />
          <Route path="shipments/:id" element={<ShipmentDetailPage />} />
          <Route path="monitoring" element={<MonitoringPage />} />
          
          <Route path="ai/anomalies" element={<AnomalyPage />} />
          <Route path="ai/risk" element={<RiskPage />} />
          <Route path="ai/root-cause" element={<RootCausePage />} />
          <Route path="ai/what-if" element={<WhatIfPage />} />
          <Route path="ai/datasets" element={<DatasetIntelligencePage />} />
          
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
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
