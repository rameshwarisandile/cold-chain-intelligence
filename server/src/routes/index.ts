import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { requireFeatureAccess } from '../middleware/featureAccess';
import * as authCtrl from '../controllers/authController';
import * as shipCtrl from '../controllers/shipmentController';
import * as monCtrl from '../controllers/monitoringController';
import * as alertCtrl from '../controllers/alertController';
import * as anomalyCtrl from '../controllers/anomalyController';
import * as riskCtrl from '../controllers/riskController';
import * as rescueCtrl from '../controllers/rescueController';
import * as rcaCtrl from '../controllers/rootCauseController';
import * as incidentCtrl from '../controllers/incidentController';
import * as evidenceCtrl from '../controllers/evidenceController';
import * as timelineCtrl from '../controllers/timelineController';
import * as handoverCtrl from '../controllers/handoverController';
import * as dashboardCtrl from '../controllers/dashboardController';
import * as analyticsCtrl from '../controllers/analyticsController';
import * as reportCtrl from '../controllers/reportController';
import * as simCtrl from '../controllers/simulationController';
import * as notifCtrl from '../controllers/notificationController';
import * as psCtrl from '../controllers/protectionScoreController';
import * as stCtrl from '../controllers/sensorTrustController';
import * as userCtrl from '../controllers/userController';
import * as vehicleCtrl from '../controllers/vehicleController';
import * as escalationCtrl from '../controllers/escalationController';
import * as datasetCtrl from '../controllers/datasetController';
import * as predictionCtrl from '../controllers/predictionController';

const router = Router();

// Dataset-backed cold-chain intelligence
router.get('/datasets/overview', authenticate, requireFeatureAccess, datasetCtrl.getDatasetOverview);
router.get('/datasets/facilities', authenticate, requireFeatureAccess, datasetCtrl.getFacilities);
router.get('/datasets/routes', authenticate, requireFeatureAccess, datasetCtrl.getRoutes);
router.get('/predictions/temperature/model', authenticate, requireFeatureAccess, predictionCtrl.getModelReport);
router.post('/predictions/temperature', authenticate, requireFeatureAccess, predictionCtrl.predictTemperature);
router.post('/predictions/exposure', authenticate, requireFeatureAccess, predictionCtrl.predictExposure);

// Auth
router.post('/auth/register', authCtrl.register);
router.post('/auth/login', authCtrl.login);
router.get('/auth/profile', authenticate, authCtrl.getProfile);
router.put('/auth/profile', authenticate, authCtrl.updateProfile);
router.post('/auth/change-password', authenticate, authCtrl.changePassword);
router.post('/auth/forgot-password', authCtrl.forgotPassword);
router.post('/auth/reset-password', authCtrl.resetPassword);
router.get('/auth/roles', authCtrl.getRoles);

// All operational APIs below this point require both authentication and a role grant.
router.use(authenticate, requireFeatureAccess);

// Dashboard
router.get('/dashboard/stats', authenticate, dashboardCtrl.getDashboardStats);
router.get('/dashboard/charts', authenticate, dashboardCtrl.getDashboardCharts);

// Shipments
router.get('/shipments', authenticate, shipCtrl.getShipments);
router.post('/shipments', authenticate, shipCtrl.createShipment);
router.get('/shipments/:id', authenticate, shipCtrl.getShipmentById);
router.put('/shipments/:id', authenticate, shipCtrl.updateShipment);
router.delete('/shipments/:id', authenticate, shipCtrl.deleteShipment);
router.patch('/shipments/:id/status', authenticate, shipCtrl.updateShipmentStatus);
router.get('/shipments/:id/legs', authenticate, shipCtrl.getTransportLegs);
router.post('/shipments/:id/legs', authenticate, shipCtrl.createTransportLeg);
router.patch('/transport-legs/:legId', authenticate, shipCtrl.updateTransportLeg);

// Monitoring
router.get('/monitoring/:shipmentId/summary', authenticate, monCtrl.getMonitoringSummary);
router.get('/monitoring/:shipmentId/temperature', authenticate, monCtrl.getTemperatureReadings);
router.get('/monitoring/:shipmentId/humidity', authenticate, monCtrl.getHumidityReadings);
router.get('/monitoring/:shipmentId/reefer', authenticate, monCtrl.getReeferStatus);
router.get('/monitoring/:shipmentId/door', authenticate, monCtrl.getDoorEvents);
router.get('/monitoring/:shipmentId/gps', authenticate, monCtrl.getGpsTracking);
router.post('/monitoring/:shipmentId/simulate', authenticate, monCtrl.simulateTelemetry);

// Alerts
router.get('/alerts', authenticate, alertCtrl.getAlerts);
router.get('/alerts/stats', authenticate, alertCtrl.getAlertStats);
router.post('/alerts', authenticate, alertCtrl.createAlert);
router.get('/alerts/:id', authenticate, alertCtrl.getAlertById);
router.patch('/alerts/:id/acknowledge', authenticate, alertCtrl.acknowledgeAlert);
router.patch('/alerts/:id/resolve', authenticate, alertCtrl.resolveAlert);
router.patch('/alerts/:id/dismiss', authenticate, alertCtrl.dismissAlert);
router.patch('/alerts/:id/assign', authenticate, alertCtrl.assignAlert);

// Anomalies
router.get('/anomalies', authenticate, anomalyCtrl.getAnomalies);
router.get('/anomalies/:id', authenticate, anomalyCtrl.getAnomalyById);
router.post('/anomalies/detect/:shipmentId', authenticate, anomalyCtrl.detectAndStoreAnomalies);
router.patch('/anomalies/:id/status', authenticate, anomalyCtrl.updateAnomalyStatus);

// Risk
router.get('/risk/:shipmentId', authenticate, riskCtrl.getRiskScore);
router.get('/risk/:shipmentId/history', authenticate, riskCtrl.getRiskHistory);
router.post('/risk/:shipmentId/calculate', authenticate, riskCtrl.calculateAndStoreRisk);

// Root Cause Analysis
router.post('/rca/:shipmentId', authenticate, rcaCtrl.analyzeRootCause);
router.get('/rca/:shipmentId', authenticate, rcaCtrl.getRootCauseAnalyses);
router.get('/rca/detail/:id', authenticate, rcaCtrl.getRootCauseById);
router.patch('/rca/:id/status', authenticate, rcaCtrl.updateRootCauseStatus);

// Rescue & Actions
router.get('/rescue/:shipmentId/actions', authenticate, rescueCtrl.getRescueActions);
router.get('/rescue/:shipmentId/recommendations', authenticate, rescueCtrl.getRecommendedActions);
router.post('/rescue/:shipmentId/start', authenticate, rescueCtrl.startRescueMode);
router.post('/rescue/actions', authenticate, rescueCtrl.createRescueAction);
router.get('/rescue/actions', authenticate, rescueCtrl.getAllActions);
router.get('/rescue/actions/:id', authenticate, rescueCtrl.getActionById);
router.patch('/rescue/actions/:id/status', authenticate, rescueCtrl.updateActionStatus);
router.post('/rescue/actions/:id/verify', authenticate, rescueCtrl.verifyAction);

// Escalations
router.get('/escalations', authenticate, escalationCtrl.getEscalations);
router.post('/escalations', authenticate, escalationCtrl.createEscalation);
router.patch('/escalations/:id/status', authenticate, escalationCtrl.updateEscalationStatus);

// Incidents
router.get('/incidents', authenticate, incidentCtrl.getIncidents);
router.post('/incidents', authenticate, incidentCtrl.createIncident);
router.get('/incidents/:id', authenticate, incidentCtrl.getIncidentById);
router.put('/incidents/:id', authenticate, incidentCtrl.updateIncident);
router.post('/incidents/:id/damage', authenticate, incidentCtrl.addDamageRecord);
router.get('/incidents/:id/damage', authenticate, incidentCtrl.getDamageRecord);
router.patch('/incidents/:id/close', authenticate, incidentCtrl.closeIncident);

// Evidence
router.get('/evidence', authenticate, evidenceCtrl.getEvidence);
router.get('/evidence/shipment/:shipmentId', authenticate, evidenceCtrl.getEvidenceChain);
router.get('/evidence/chain/:shipmentId', authenticate, evidenceCtrl.getEvidenceChain);
router.get('/evidence/files/:filename', authenticate, evidenceCtrl.getEvidenceFile);
router.post('/evidence', authenticate, evidenceCtrl.uploadEvidence.single('file'), evidenceCtrl.createEvidence);
router.patch('/evidence/:id/verify', authenticate, evidenceCtrl.verifyEvidence);
router.delete('/evidence/:id', authenticate, evidenceCtrl.deleteEvidence);

// Timeline
router.get('/timeline/:shipmentId', authenticate, timelineCtrl.getTimeline);
router.post('/timeline/:shipmentId', authenticate, timelineCtrl.addTimelineEvent);

// Handover
router.get('/handover/:shipmentId', authenticate, handoverCtrl.getHandovers);
router.post('/handover', authenticate, handoverCtrl.createHandover);
router.get('/handover/record/:id', authenticate, handoverCtrl.getHandoverById);
router.patch('/handover/:id/confirm', authenticate, handoverCtrl.confirmHandover);

// Analytics
router.get('/analytics/shipment-volume', authenticate, analyticsCtrl.getShipmentVolume);
router.get('/analytics/risk-distribution', authenticate, analyticsCtrl.getRiskDistribution);
router.get('/analytics/temperature-breaches', authenticate, analyticsCtrl.getTemperatureBreaches);
router.get('/analytics/incidents', authenticate, analyticsCtrl.getIncidentStats);
router.get('/analytics/protection-scores', authenticate, analyticsCtrl.getProtectionScores);
router.get('/analytics/loss-trends', authenticate, analyticsCtrl.getLossTrends);

// Reports
router.get('/reports', authenticate, reportCtrl.getReports);
router.post('/reports/generate/:shipmentId', authenticate, reportCtrl.generateFinalReport);
router.get('/reports/:id', authenticate, reportCtrl.getReportById);

// Simulation / What-If
router.post('/simulation/what-if', authenticate, simCtrl.runWhatIfSimulation);
router.post('/simulation/start/:shipmentId', authenticate, simCtrl.startDemoSimulation);
router.post('/simulation/trigger-anomaly/:shipmentId', authenticate, simCtrl.triggerAnomalyScenario);

// Notifications
router.get('/notifications', authenticate, notifCtrl.getNotifications);
router.patch('/notifications/:id/read', authenticate, notifCtrl.markAsRead);
router.patch('/notifications/read-all', authenticate, notifCtrl.markAllAsRead);

// Protection Score
router.get('/protection-score/:shipmentId', authenticate, psCtrl.getProtectionScore);
router.get('/protection-score/:shipmentId/history', authenticate, psCtrl.getProtectionHistory);

// Sensor Trust
router.get('/sensor-trust/:shipmentId', authenticate, stCtrl.getSensorTrust);
router.post('/sensor-trust/:shipmentId/evaluate', authenticate, stCtrl.evaluateSensorTrust);

// Users
router.get('/users', authenticate, userCtrl.getUsers);
router.get('/users/drivers', authenticate, userCtrl.getDrivers);
router.get('/users/managers', authenticate, userCtrl.getManagers);
router.get('/users/:id', authenticate, userCtrl.getUserById);
router.put('/users/:id', authenticate, userCtrl.updateUser);

// Vehicles
router.get('/vehicles', authenticate, vehicleCtrl.getVehicles);
router.get('/vehicles/available', authenticate, vehicleCtrl.getAvailableVehicles);
router.post('/vehicles', authenticate, vehicleCtrl.createVehicle);
router.put('/vehicles/:id', authenticate, vehicleCtrl.updateVehicle);

export default router;
