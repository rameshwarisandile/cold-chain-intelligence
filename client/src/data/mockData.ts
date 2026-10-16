// Comprehensive dummy data for CHILLNET cold-chain platform
// Indian cold-chain context: Mumbai, Pune, Delhi, Chennai, Kolkata, Hyderabad, Bengaluru

export const mockShipments = [
  { id: 1, shipment_code: 'CHL-20241001-001', product_name: 'COVID-19 Vaccines', category_name: 'Pharmaceuticals', quantity: 50000, unit: 'doses', temp_min: -20, temp_max: -15, origin_city: 'Mumbai', destination_city: 'Pune', status: 'in_transit', vehicle_number: 'MH-12-AB-1234', driver_name: 'Ramesh Kumar', manager_name: 'Priya Sharma', departure_time: '2024-10-01T06:00:00Z', expected_delivery: '2024-10-01T14:00:00Z', current_temp: -18.2, current_humidity: 45, active_alerts: 0, risk_score: 15, created_at: '2024-10-01T05:30:00Z' },
  { id: 2, shipment_code: 'CHL-20241001-002', product_name: 'Fresh Milk', category_name: 'Dairy', quantity: 12000, unit: 'liters', temp_min: 2, temp_max: 6, origin_city: 'Pune', destination_city: 'Mumbai', status: 'at_risk', vehicle_number: 'MH-01-CD-5678', driver_name: 'Suresh Patel', manager_name: 'Anita Desai', departure_time: '2024-10-01T03:00:00Z', expected_delivery: '2024-10-01T09:00:00Z', current_temp: 8.5, current_humidity: 72, active_alerts: 3, risk_score: 78, created_at: '2024-10-01T02:30:00Z' },
  { id: 3, shipment_code: 'CHL-20241001-003', product_name: 'Alphonso Mangoes', category_name: 'Fruits', quantity: 5000, unit: 'kg', temp_min: 8, temp_max: 12, origin_city: 'Ratnagiri', destination_city: 'Delhi', status: 'in_transit', vehicle_number: 'DL-02-EF-9012', driver_name: 'Mohammed Iqbal', manager_name: 'Rajesh Verma', departure_time: '2024-09-30T20:00:00Z', expected_delivery: '2024-10-02T08:00:00Z', current_temp: 10.1, current_humidity: 60, active_alerts: 1, risk_score: 35, created_at: '2024-09-30T19:30:00Z' },
  { id: 4, shipment_code: 'CHL-20241001-004', product_name: 'Frozen Seafood', category_name: 'Seafood', quantity: 8000, unit: 'kg', temp_min: -25, temp_max: -18, origin_city: 'Chennai', destination_city: 'Mumbai', vehicle_number: 'TN-09-GH-3456', driver_name: 'Venkatesh R', manager_name: 'Lakshmi Nair', status: 'delayed', departure_time: '2024-09-30T18:00:00Z', expected_delivery: '2024-10-01T18:00:00Z', current_temp: -16.8, current_humidity: 55, active_alerts: 2, risk_score: 62, created_at: '2024-09-30T17:30:00Z' },
  { id: 5, shipment_code: 'CHL-20241001-005', product_name: 'Insulin Vials', category_name: 'Pharmaceuticals', quantity: 25000, unit: 'vials', temp_min: 2, temp_max: 8, origin_city: 'Hyderabad', destination_city: 'Bengaluru', status: 'in_transit', vehicle_number: 'KA-05-IJ-7890', driver_name: 'Shakeel Ahmed', manager_name: 'Dr. Meera Joshi', departure_time: '2024-10-01T04:00:00Z', expected_delivery: '2024-10-01T12:00:00Z', current_temp: 5.2, current_humidity: 50, active_alerts: 0, risk_score: 10, created_at: '2024-10-01T03:30:00Z' },
  { id: 6, shipment_code: 'CHL-20240930-006', product_name: 'Frozen Chicken', category_name: 'Poultry', quantity: 15000, unit: 'kg', temp_min: -20, temp_max: -15, origin_city: 'Pune', destination_city: 'Nagpur', status: 'delivered', vehicle_number: 'MH-31-KL-2345', driver_name: 'Dinesh Jadhav', manager_name: 'Sneha Kulkarni', departure_time: '2024-09-29T22:00:00Z', expected_delivery: '2024-09-30T14:00:00Z', actual_delivery: '2024-09-30T13:45:00Z', current_temp: -17.5, current_humidity: 48, active_alerts: 0, risk_score: 8, created_at: '2024-09-29T21:30:00Z' },
  { id: 7, shipment_code: 'CHL-20241001-007', product_name: 'Blood Plasma Units', category_name: 'Biologics', quantity: 500, unit: 'units', temp_min: -30, temp_max: -20, origin_city: 'Mumbai', destination_city: 'Kolkata', status: 'recovery', vehicle_number: 'WB-02-MN-6789', driver_name: 'Amit Das', manager_name: 'Dr. Sunita Rao', departure_time: '2024-09-30T10:00:00Z', expected_delivery: '2024-10-02T10:00:00Z', current_temp: -22.3, current_humidity: 40, active_alerts: 1, risk_score: 55, created_at: '2024-09-30T09:30:00Z' },
  { id: 8, shipment_code: 'CHL-20241001-008', product_name: 'Ice Cream Assortment', category_name: 'Frozen Foods', quantity: 10000, unit: 'units', temp_min: -22, temp_max: -18, origin_city: 'Delhi', destination_city: 'Jaipur', status: 'in_transit', vehicle_number: 'RJ-14-OP-0123', driver_name: 'Vikram Singh', manager_name: 'Neha Gupta', departure_time: '2024-10-01T05:00:00Z', expected_delivery: '2024-10-01T11:00:00Z', current_temp: -19.8, current_humidity: 52, active_alerts: 0, risk_score: 12, created_at: '2024-10-01T04:30:00Z' },
  { id: 9, shipment_code: 'CHL-20240928-009', product_name: 'Antibiotic Tablets', category_name: 'Pharmaceuticals', quantity: 100000, unit: 'tablets', temp_min: 15, temp_max: 25, origin_city: 'Bengaluru', destination_city: 'Chennai', status: 'delivered', vehicle_number: 'TN-05-QR-4567', driver_name: 'Karthik M', manager_name: 'Arvind Iyer', departure_time: '2024-09-27T08:00:00Z', expected_delivery: '2024-09-28T08:00:00Z', actual_delivery: '2024-09-28T07:20:00Z', current_temp: 22.0, current_humidity: 45, active_alerts: 0, risk_score: 5, created_at: '2024-09-27T07:30:00Z' },
  { id: 10, shipment_code: 'CHL-20241001-010', product_name: 'Fresh Vegetables', category_name: 'Produce', quantity: 20000, unit: 'kg', temp_min: 4, temp_max: 8, origin_city: 'Nashik', destination_city: 'Mumbai', status: 'loading', vehicle_number: 'MH-15-ST-8901', driver_name: 'Ganesh Deshmukh', manager_name: 'Pooja More', departure_time: '2024-10-01T08:00:00Z', expected_delivery: '2024-10-01T14:00:00Z', current_temp: 6.5, current_humidity: 68, active_alerts: 0, risk_score: 20, created_at: '2024-10-01T07:00:00Z' },
];

export const mockAlerts = [
  { id: 1, shipment_id: 2, shipment_code: 'CHL-20241001-002', alert_type: 'temperature_high', severity: 'critical', title: 'Critical Temperature Excursion', description: 'Temperature reached 8.5°C, exceeding 6°C max threshold for fresh milk.', status: 'new', triggered_value: 8.5, threshold_value: 6, triggered_at: '2024-10-01T07:45:00Z' },
  { id: 2, shipment_id: 2, shipment_code: 'CHL-20241001-002', alert_type: 'humidity_high', severity: 'high', title: 'Elevated Humidity', description: 'Humidity at 72%, may affect product packaging integrity.', status: 'acknowledged', triggered_value: 72, threshold_value: 65, triggered_at: '2024-10-01T07:50:00Z' },
  { id: 3, shipment_id: 4, shipment_code: 'CHL-20241001-004', alert_type: 'reefer_fault', severity: 'high', title: 'Reefer Unit Warning', description: 'Reefer compressor cycling abnormally. Temperature drifting upward.', status: 'in_progress', triggered_value: 1, threshold_value: 0, triggered_at: '2024-10-01T06:30:00Z' },
  { id: 4, shipment_id: 4, shipment_code: 'CHL-20241001-004', alert_type: 'delay_risk', severity: 'medium', title: 'ETA Delay Risk', description: 'Vehicle stopped at checkpoint for 2 hours. ETA slipping.', status: 'new', triggered_value: 120, threshold_value: 60, triggered_at: '2024-10-01T06:00:00Z' },
  { id: 5, shipment_id: 3, shipment_code: 'CHL-20241001-003', alert_type: 'door_open', severity: 'medium', title: 'Door Open Beyond Threshold', description: 'Cargo door open for 12 minutes during transit stop.', status: 'resolved', triggered_value: 12, threshold_value: 5, triggered_at: '2024-10-01T05:20:00Z' },
  { id: 6, shipment_id: 7, shipment_code: 'CHL-20241001-007', alert_type: 'temperature_warning', severity: 'high', title: 'Temperature Approaching Threshold', description: 'Plasma temp at -22.3°C, approaching -20°C upper limit.', status: 'in_progress', triggered_value: -22.3, threshold_value: -20, triggered_at: '2024-10-01T07:30:00Z' },
  { id: 7, shipment_id: 2, shipment_code: 'CHL-20241001-002', alert_type: 'battery_low', severity: 'low', title: 'Telematics Battery Low', description: 'Sensor battery at 18%. Replace soon.', status: 'new', triggered_value: 18, threshold_value: 20, triggered_at: '2024-10-01T07:00:00Z' },
  { id: 8, shipment_id: 10, shipment_code: 'CHL-20241001-010', alert_type: 'loading_delay', severity: 'low', title: 'Loading Behind Schedule', description: 'Loading 30 minutes behind planned schedule.', status: 'new', triggered_value: 30, threshold_value: 15, triggered_at: '2024-10-01T07:30:00Z' },
];

export const mockAnomalies = [
  { id: 1, shipment_id: 2, metric_type: 'Temperature', severity: 'critical', observed_value: 8.5, expected_value: 4.0, deviation: 4.5, confidence_score: 98, description: 'Sustained temperature breach indicating reefer failure', possible_causes: ['Reefer compressor failure', 'Power disconnect at check post', 'Insulation breach from door damage'], status: 'investigating', detected_at: '2024-10-01T07:45:00Z' },
  { id: 2, shipment_id: 2, metric_type: 'Humidity', severity: 'high', observed_value: 72, expected_value: 55, deviation: 17, confidence_score: 91, description: 'Humidity spike correlating with temperature breach', possible_causes: ['Condensation from temperature rise', 'Door seal compromise', 'External weather ingress'], status: 'new', detected_at: '2024-10-01T07:50:00Z' },
  { id: 3, shipment_id: 4, metric_type: 'Reefer RPM', severity: 'high', observed_value: 1200, expected_value: 3000, deviation: -1800, confidence_score: 87, description: 'Reefer fan RPM dropping below operational range', possible_causes: ['Reefer motor wear', 'Voltage fluctuation', 'Belt slippage'], status: 'investigating', detected_at: '2024-10-01T06:30:00Z' },
  { id: 4, shipment_id: 3, metric_type: 'Door Sensor', severity: 'medium', observed_value: 12, expected_value: 2, deviation: 10, confidence_score: 76, description: 'Door open duration anomaly at transit stop', possible_causes: ['Loading/unloading delay', 'Crew rest stop with door ajar', 'Sensor false positive'], status: 'resolved', detected_at: '2024-10-01T05:20:00Z' },
  { id: 5, shipment_id: 7, metric_type: 'Temperature Rate', severity: 'medium', observed_value: 0.8, expected_value: 0.1, deviation: 0.7, confidence_score: 82, description: 'Temperature rising faster than normal decay rate', possible_causes: ['Ambient heat load increase', 'Insulation degradation', 'Reefer capacity derating'], status: 'new', detected_at: '2024-10-01T07:30:00Z' },
];

export const mockRiskPrediction = {
  shipment_id: 2,
  overall_score: 78,
  risk_level: 'high' as const,
  temp_score: 88,
  humidity_score: 72,
  reefer_score: 65,
  door_score: 30,
  route_score: 55,
  delay_score: 45,
  factors: [
    'Temperature has exceeded upper threshold for 45+ minutes',
    'Humidity rising above safe limit - packaging at risk',
    'Reefer unit showing early warning signs of compressor strain',
    'Route has 2 active traffic congestion points ahead',
  ],
  predicted_at: '2024-10-01T08:00:00Z',
  is_demo: false,
};

export const mockRiskHistory = [
  { id: 1, shipment_id: 2, score: 78, level: 'high', predicted_at: '2024-10-01T08:00:00Z' },
  { id: 2, shipment_id: 2, score: 62, level: 'medium', predicted_at: '2024-10-01T07:00:00Z' },
  { id: 3, shipment_id: 2, score: 35, level: 'low', predicted_at: '2024-10-01T06:00:00Z' },
  { id: 4, shipment_id: 2, score: 20, level: 'low', predicted_at: '2024-10-01T05:00:00Z' },
  { id: 5, shipment_id: 2, score: 15, level: 'low', predicted_at: '2024-10-01T04:00:00Z' },
];

export const mockTimelineEvents = [
  { id: 1, shipment_id: 2, event_type: 'status_change', event_title: 'Shipment Created', description: 'Fresh milk shipment created with 12,000L capacity.', location: 'Pune Cold Storage Hub', created_by: null, is_system: true, event_time: '2024-10-01T02:30:00Z' },
  { id: 2, shipment_id: 2, event_type: 'status_change', event_title: 'Loading Complete', description: '12,000L milk loaded into reefer truck MH-01-CD-5678.', location: 'Pune Dairy Plant', created_by: null, is_system: true, event_time: '2024-10-01T02:50:00Z' },
  { id: 3, shipment_id: 2, event_type: 'status_change', event_title: 'Departed Origin', description: 'Truck departed Pune for Mumbai. ETA 09:00.', location: 'Pune', created_by: null, is_system: true, event_time: '2024-10-01T03:00:00Z' },
  { id: 4, shipment_id: 2, event_type: 'alert', event_title: 'Temperature Excursion Detected', description: 'Temp rose to 8.5°C, exceeding 6°C threshold. Critical alert triggered.', location: 'En route - Lonavala', created_by: null, is_system: true, event_time: '2024-10-01T07:45:00Z' },
  { id: 5, shipment_id: 2, event_type: 'handover', event_title: 'Driver Check-in', description: 'Driver Suresh Patel acknowledged alert and pulled over for inspection.', location: 'Lonavala Check Post', created_by: null, is_system: false, event_time: '2024-10-01T07:55:00Z' },
  { id: 6, shipment_id: 2, event_type: 'system', event_title: 'Rescue Mode Activated', description: 'System automatically activated rescue protocol. Re-routing to nearest cold storage.', location: 'System', created_by: null, is_system: true, event_time: '2024-10-01T08:00:00Z' },
];

export const mockEvidence = [
  { id: 1, evidence_code: 'EVD-2024-001', shipment_id: 2, evidence_type: 'temperature_log', source: 'IoT Sensor', file_name: 'temp_log_CHL-002.csv', description: 'Continuous temperature log showing breach from 07:45 onwards.', is_verified: true, recorded_at: '2024-10-01T07:45:00Z' },
  { id: 2, evidence_code: 'EVD-2024-002', shipment_id: 2, evidence_type: 'photo', source: 'Driver Upload', file_name: 'reefer_damage.jpg', description: 'Photo of reefer unit showing error code E-14 (compressor fault).', is_verified: false, recorded_at: '2024-10-01T07:50:00Z' },
  { id: 3, evidence_code: 'EVD-2024-003', shipment_id: 2, evidence_type: 'document', source: 'System', file_name: 'alert_report.pdf', description: 'Automated alert report with full telemetry trace.', is_verified: true, recorded_at: '2024-10-01T07:45:00Z' },
  { id: 4, evidence_code: 'EVD-2024-004', shipment_id: 4, evidence_type: 'gps_track', source: 'Telematics', file_name: 'gps_track_CHL-004.gpx', description: 'GPS track showing 2-hour stop at Nagpur checkpoint.', is_verified: true, recorded_at: '2024-10-01T06:00:00Z' },
  { id: 5, evidence_code: 'EVD-2024-005', shipment_id: 2, evidence_type: 'signature', source: 'Driver', file_name: 'driver_ack.png', description: 'Driver digital signature acknowledging temperature alert.', is_verified: true, recorded_at: '2024-10-01T07:55:00Z' },
];

export const mockHandovers = [
  { id: 1, shipment_id: 1, shipment_code: 'CHL-20241001-001', from_name: 'Mumbai Vaccine Depot', to_name: 'Pune Distribution Center', location: 'Pune DC Gate 3', shipment_condition: 'good', temperature_at_handover: -18.0, quantity_at_handover: 50000, is_confirmed: true, handover_time: '2024-10-01T13:50:00Z' },
  { id: 2, shipment_id: 2, shipment_code: 'CHL-20241001-002', from_name: 'Suresh Patel (Driver)', to_name: 'Mumbai Dairy Receiving', location: 'Mumbai Dairy Plant', shipment_condition: 'temperature_excursion', temperature_at_handover: 8.5, quantity_at_handover: 12000, is_confirmed: false, handover_time: '2024-10-01T09:30:00Z' },
  { id: 3, shipment_id: 6, shipment_code: 'CHL-20240930-006', from_name: 'Dinesh Jadhav (Driver)', to_name: 'Nagpur Cold Storage', location: 'Nagpur CS Yard 2', shipment_condition: 'good', temperature_at_handover: -17.5, quantity_at_handover: 15000, is_confirmed: true, handover_time: '2024-09-30T13:45:00Z' },
  { id: 4, shipment_id: 9, shipment_code: 'CHL-20240928-009', from_name: 'Bengaluru Pharma Hub', to_name: 'Chennai Warehouse', location: 'Chennai WH-B', shipment_condition: 'good', temperature_at_handover: 22.0, quantity_at_handover: 100000, is_confirmed: true, handover_time: '2024-09-28T07:20:00Z' },
];

export const mockActions = [
  { id: 1, shipment_id: 2, title: 'Inspect Reefer Compressor', assigned_to: 'Suresh Patel', priority: 'critical', deadline: '2024-10-01T09:00:00Z', status: 'in_progress', instructions: 'Check compressor pressure levels and error codes' },
  { id: 2, shipment_id: 2, title: 'Re-route to Nearest Cold Storage', assigned_to: 'Dispatch Team', priority: 'critical', deadline: '2024-10-01T08:30:00Z', status: 'completed', instructions: 'Lonavala cold storage 15km away' },
  { id: 3, shipment_id: 2, title: 'Notify Mumbai Dairy Receiving', assigned_to: 'Priya Sharma', priority: 'high', deadline: '2024-10-01T08:15:00Z', status: 'completed', instructions: 'Inform of potential delay and quality issue' },
  { id: 4, shipment_id: 4, title: 'Contact Reefer Maintenance', assigned_to: 'Fleet Ops', priority: 'high', deadline: '2024-10-01T10:00:00Z', status: 'accepted', instructions: 'Schedule roadside reefer check' },
  { id: 5, shipment_id: 7, title: 'Monitor Plasma Temperature', assigned_to: 'Amit Das', priority: 'high', deadline: '2024-10-01T12:00:00Z', status: 'assigned', instructions: 'Check every 15 minutes, log readings' },
  { id: 6, shipment_id: 3, title: 'Verify Door Seal Integrity', assigned_to: 'Mohammed Iqbal', priority: 'medium', deadline: '2024-10-01T14:00:00Z', status: 'assigned', instructions: 'Inspect door gaskets at next stop' },
];

export const mockEscalations = [
  { id: 1, shipment_id: 2, escalation_type: 'quality', from_role: 'Driver', to_role: 'Quality Assurance', reason: 'Temperature excursion beyond safe limit', status: 'open', escalated_at: '2024-10-01T07:46:00Z' },
  { id: 2, shipment_id: 4, escalation_type: 'maintenance', from_role: 'Driver', to_role: 'Fleet Manager', reason: 'Reefer compressor fault', status: 'in_progress', escalated_at: '2024-10-01T06:31:00Z' },
  { id: 3, shipment_id: 7, escalation_type: 'medical', from_role: 'Driver', to_role: 'Medical Director', reason: 'Biologic product approaching threshold', status: 'open', escalated_at: '2024-10-01T07:31:00Z' },
];

export const mockIncidents = [
  { id: 1, incident_code: 'INC-2024-001', shipment_id: 2, shipment_code: 'CHL-20241001-002', incident_type: 'temperature_excursion', severity: 'critical', title: 'Milk Temperature Breach', description: 'Fresh milk shipment exceeded 6°C threshold for 45+ minutes due to reefer compressor failure.', possible_cause: 'Reefer compressor mechanical failure', status: 'open', owner_name: 'Priya Sharma', detected_at: '2024-10-01T07:45:00Z' },
  { id: 2, incident_code: 'INC-2024-002', shipment_id: 4, shipment_code: 'CHL-20241001-004', incident_type: 'equipment_failure', severity: 'high', title: 'Reefer Unit Malfunction', description: 'Frozen seafood shipment reefer cycling abnormally causing temperature drift.', possible_cause: 'Reefer fan motor wear', status: 'investigating', owner_name: 'Lakshmi Nair', detected_at: '2024-10-01T06:30:00Z' },
  { id: 3, incident_code: 'INC-2024-003', shipment_id: 7, shipment_code: 'CHL-20241001-007', incident_type: 'temperature_risk', severity: 'high', title: 'Plasma Temperature Drift', description: 'Blood plasma temperature rising toward upper threshold.', possible_cause: 'Insulation degradation', status: 'investigating', owner_name: 'Dr. Sunita Rao', detected_at: '2024-10-01T07:30:00Z' },
];

export const mockRcaRecords = [
  { id: 'RCA-2024-001', triggerEvent: 'Critical Temperature Drop (-25°C → -16.8°C)', confidence: 88, status: 'pending', causes: [
    { text: 'Reefer defrost cycle failure', confidence: 92 },
    { text: 'Insulation damage on container door', confidence: 65 },
    { text: 'Sensor calibration error', confidence: 20 },
  ], timeline: [
    { time: '10:00 AM', event: 'Normal operation (-18°C)' },
    { time: '11:15 AM', event: 'Defrost cycle initiated' },
    { time: '12:30 PM', event: 'Defrost cycle hung (Reefer Alarm)' },
    { time: '01:00 PM', event: 'Temperature rises continuously' },
  ]},
  { id: 'RCA-2024-002', triggerEvent: 'Humidity Spike in Dairy Shipment', confidence: 76, status: 'investigating', causes: [
    { text: 'Condensation from temperature excursion', confidence: 85 },
    { text: 'Door seal compromise', confidence: 55 },
    { text: 'External monsoon humidity ingress', confidence: 40 },
  ], timeline: [
    { time: '07:45 AM', event: 'Temp breach detected (8.5°C)' },
    { time: '07:50 AM', event: 'Humidity spikes to 72%' },
    { time: '07:55 AM', event: 'Driver pulls over' },
  ]},
];

export const mockProtectionScores = [
  { shipment_id: 1, overall_score: 92, temp_score: 95, humidity_score: 88, reefer_score: 90, door_score: 96, route_score: 85, delay_score: 98, recorded_at: '2024-10-01T08:00:00Z' },
  { shipment_id: 2, overall_score: 42, temp_score: 15, humidity_score: 35, reefer_score: 40, door_score: 78, route_score: 60, delay_score: 50, recorded_at: '2024-10-01T08:00:00Z' },
  { shipment_id: 3, overall_score: 78, temp_score: 82, humidity_score: 75, reefer_score: 80, door_score: 65, route_score: 85, delay_score: 80, recorded_at: '2024-10-01T08:00:00Z' },
  { shipment_id: 5, overall_score: 95, temp_score: 96, humidity_score: 92, reefer_score: 97, door_score: 98, route_score: 90, delay_score: 96, recorded_at: '2024-10-01T08:00:00Z' },
  { shipment_id: 7, overall_score: 60, temp_score: 50, humidity_score: 62, reefer_score: 58, door_score: 72, route_score: 65, delay_score: 60, recorded_at: '2024-10-01T08:00:00Z' },
];

export const mockSensorTrust = [
  { id: 1, shipment_id: 2, sensor_type: 'Temperature', trust_level: 'trusted', trust_score: 95, missing_readings: 0, duplicate_readings: 0, impossible_changes: 0 },
  { id: 2, shipment_id: 2, sensor_type: 'Humidity', trust_level: 'trusted', trust_score: 88, missing_readings: 2, duplicate_readings: 0, impossible_changes: 0 },
  { id: 3, shipment_id: 2, sensor_type: 'Door', trust_level: 'review', trust_score: 72, missing_readings: 5, duplicate_readings: 1, impossible_changes: 0 },
  { id: 4, shipment_id: 4, sensor_type: 'Reefer', trust_level: 'suspicious', trust_score: 45, missing_readings: 12, duplicate_readings: 3, impossible_changes: 2 },
  { id: 5, shipment_id: 4, sensor_type: 'Temperature', trust_level: 'review', trust_score: 68, missing_readings: 8, duplicate_readings: 0, impossible_changes: 1 },
];

export const mockTransportLegs = [
  { id: 1, shipment_id: 2, mode: 'cold_storage', origin: 'Pune Dairy Plant', destination: 'Pune Cold Storage Hub', carrier: 'Pune ColdChain Pvt Ltd', status: 'completed', temp_min: 2, temp_max: 6, started_at: '2024-10-01T02:30:00Z', ended_at: '2024-10-01T02:50:00Z', vehicle: 'PCC-HUB-03' },
  { id: 2, shipment_id: 2, mode: 'road', origin: 'Pune Cold Storage Hub', destination: 'Mumbai Dairy Receiving', carrier: 'MH-01-CD-5678 (Suresh Patel)', status: 'active', temp_min: 2, temp_max: 6, started_at: '2024-10-01T03:00:00Z', ended_at: null, vehicle: 'MH-01-CD-5678' },
  { id: 3, shipment_id: 2, mode: 'cold_storage', origin: 'Mumbai Dairy Receiving', destination: 'Mumbai Distribution', carrier: 'Mumbai Dairy Ltd', status: 'pending', temp_min: 2, temp_max: 6, started_at: null, ended_at: null, vehicle: 'MDL-DOCK-1' },
  { id: 4, shipment_id: 1, mode: 'road', origin: 'Mumbai Vaccine Depot', destination: 'Pune Distribution Center', carrier: 'MH-12-AB-1234 (Ramesh Kumar)', status: 'active', temp_min: -20, temp_max: -15, started_at: '2024-10-01T06:00:00Z', ended_at: null, vehicle: 'MH-12-AB-1234' },
  { id: 5, shipment_id: 7, mode: 'air', origin: 'Mumbai Airport', destination: 'Kolkata Airport', carrier: 'IndiGo Cargo', status: 'pending', temp_min: -30, temp_max: -20, started_at: null, ended_at: null, vehicle: '6E-CARGO-201' },
  { id: 6, shipment_id: 7, mode: 'road', origin: 'Kolkata Airport', destination: 'Kolkata Medical Hub', carrier: 'WB-02-MN-6789 (Amit Das)', status: 'pending', temp_min: -30, temp_max: -20, started_at: null, ended_at: null, vehicle: 'WB-02-MN-6789' },
];

export const mockTemperatureReadings = (() => {
  const now = Date.now();
  const readings: any[] = [];
  // 24 hours of readings, one every 30 min, with a breach around the 22nd point
  for (let i = 0; i < 48; i++) {
    const t = new Date(now - (47 - i) * 30 * 60 * 1000);
    let value = 4.0 + (Math.random() - 0.5) * 1.5;
    if (i >= 42) value = 4.0 + (i - 41) * 1.2 + (Math.random() - 0.5);
    readings.push({ recorded_at: t.toISOString(), value: Number(value.toFixed(2)) });
  }
  return readings;
})();

export const mockNotifications = [
  { id: 1, title: 'Critical Alert: CHL-002 Temperature', message: 'Fresh milk shipment temperature at 8.5°C', type: 'alert', read: false, created_at: '2024-10-01T07:45:00Z' },
  { id: 2, title: 'Rescue Mode Activated', message: 'CHL-002 automatically routed to Lonavala cold storage', type: 'system', read: false, created_at: '2024-10-01T08:00:00Z' },
  { id: 3, title: 'Incident Reported: INC-2024-002', message: 'Reefer malfunction on frozen seafood shipment', type: 'incident', read: true, created_at: '2024-10-01T06:30:00Z' },
  { id: 4, title: 'Handover Pending Confirmation', message: 'CHL-002 handover awaiting Mumbai Dairy confirmation', type: 'handover', read: true, created_at: '2024-10-01T09:30:00Z' },
  { id: 5, title: 'Risk Score Updated', message: 'CHL-007 plasma risk elevated to HIGH', type: 'risk', read: false, created_at: '2024-10-01T07:30:00Z' },
];

export const mockRescueRecommendations = [
  { id: 1, title: 'Re-route to Nearest Cold Storage', description: 'Lonavala cold storage facility is 15km away. Transfer product to prevent further degradation.', selected: false },
  { id: 2, title: 'Dispatch Mobile Reefer Repair Unit', description: 'Send roadside maintenance to inspect and repair compressor.', selected: false },
  { id: 3, title: 'Activate Backup Reefer Generator', description: 'Switch to auxiliary power to stabilize temperature while repair is arranged.', selected: false },
  { id: 4, title: 'Notify Receiving Party of Delay', description: 'Inform Mumbai Dairy of expected delay and quality risk.', selected: false },
];

export const mockDashboardStats = {
  active_shipments: 7,
  at_risk_shipments: 2,
  critical_alerts: 2,
  delayed_shipments: 1,
  active_incidents: 3,
  estimated_loss_inr: 1250000,
  avg_protection_score: 73,
  total_recovered_shipments: 4,
};

export const mockStatusBreakdown = [
  { name: 'In Transit', value: 4, color: '#0ea5e9' },
  { name: 'At Risk', value: 1, color: '#ef4444' },
  { name: 'Delayed', value: 1, color: '#f97316' },
  { name: 'Recovery', value: 1, color: '#f59e0b' },
  { name: 'Delivered', value: 2, color: '#22c55e' },
  { name: 'Loading', value: 1, color: '#6366f1' },
];

export const mockRiskDistribution = [
  { name: 'Low', count: 3, fill: '#22c55e' },
  { name: 'Medium', count: 2, fill: '#f59e0b' },
  { name: 'High', count: 3, fill: '#f97316' },
  { name: 'Critical', count: 2, fill: '#ef4444' },
];

// City coordinates for map markers
export const cityCoords: Record<string, [number, number]> = {
  'Mumbai': [19.0760, 72.8777],
  'Pune': [18.5204, 73.8567],
  'Delhi': [28.6139, 77.2090],
  'Chennai': [13.0827, 80.2707],
  'Kolkata': [22.5726, 88.3639],
  'Hyderabad': [17.3850, 78.4867],
  'Bengaluru': [12.9716, 77.5946],
  'Ratnagiri': [16.9944, 73.3000],
  'Nagpur': [21.1458, 79.0882],
  'Jaipur': [26.9124, 75.7873],
  'Nashik': [19.9975, 73.7898],
  'Lonavala': [18.7557, 73.4060],
};

export const statusColors: Record<string, string> = {
  created: '#64748b', loading: '#6366f1', in_transit: '#0ea5e9',
  at_risk: '#ef4444', recovery: '#f59e0b', delayed: '#f97316',
  delivered: '#22c55e', closed: '#94a3b8',
};

export interface RoleFilteredData {
  shipments: any[];
  alerts: any[];
  anomalies: any[];
  incidents: any[];
  evidence: any[];
  handovers: any[];
  actions: any[];
}

/**
 * Returns a subset of mock data relevant to the user's role.
 * Falls back to all data if role is unrecognized.
 */
export function getFilteredDataForRole(roleName?: string): RoleFilteredData {
  const role = (roleName || '').toLowerCase();

  // Drivers see only shipments assigned to them
  if (role.includes('driver') || role.includes('transporter')) {
    const driverShipments = mockShipments.filter(s => ['Suresh Patel', 'Mohammed Iqbal', 'Dinesh Jadhav', 'Shakeel Ahmed'].includes(s.driver_name || ''));
    const ids = new Set(driverShipments.map(s => s.id));
    return {
      shipments: driverShipments,
      alerts: mockAlerts.filter(a => ids.has(a.shipment_id)),
      anomalies: mockAnomalies.filter(a => ids.has(a.shipment_id)),
      incidents: mockIncidents.filter(i => ids.has(i.shipment_id)),
      evidence: mockEvidence.filter(e => ids.has(e.shipment_id)),
      handovers: mockHandovers.filter(h => ids.has(h.shipment_id)),
      actions: mockActions.filter(a => ids.has(a.shipment_id)),
    };
  }

  // Farmers & Suppliers see shipments originating from their cities (all for demo)
  if (role.includes('farmer') || role.includes('supplier')) {
    return {
      shipments: mockShipments.filter(s => ['in_transit', 'loading', 'at_risk', 'recovery', 'delayed'].includes(s.status)),
      alerts: mockAlerts,
      anomalies: mockAnomalies,
      incidents: mockIncidents,
      evidence: mockEvidence,
      handovers: mockHandovers,
      actions: mockActions,
    };
  }

  // Insurance sees incidents and evidence
  if (role.includes('insurance')) {
    return {
      shipments: mockShipments,
      alerts: mockAlerts.filter(a => a.severity === 'critical' || a.severity === 'high'),
      anomalies: mockAnomalies,
      incidents: mockIncidents,
      evidence: mockEvidence,
      handovers: mockHandovers,
      actions: mockActions,
    };
  }

  // QC / QA teams see alerts, anomalies, incidents, evidence
  if (role.includes('quality') || role.includes('qa') || role.includes('qc')) {
    return {
      shipments: mockShipments,
      alerts: mockAlerts,
      anomalies: mockAnomalies,
      incidents: mockIncidents,
      evidence: mockEvidence,
      handovers: mockHandovers,
      actions: mockActions,
    };
  }

  // Retailers / Receivers see delivered and in-transit shipments headed their way
  if (role.includes('retail') || role.includes('receiver')) {
    return {
      shipments: mockShipments.filter(s => ['in_transit', 'delayed', 'delivered'].includes(s.status)),
      alerts: mockAlerts.filter(a => a.severity !== 'low'),
      anomalies: [],
      incidents: mockIncidents,
      evidence: mockEvidence,
      handovers: mockHandovers,
      actions: [],
    };
  }

  // Pharmaceutical / Food & Beverage companies see their category shipments
  if (role.includes('pharma') || role.includes('food') || role.includes('beverage')) {
    return {
      shipments: mockShipments,
      alerts: mockAlerts,
      anomalies: mockAnomalies,
      incidents: mockIncidents,
      evidence: mockEvidence,
      handovers: mockHandovers,
      actions: mockActions,
    };
  }

  // Cold storage / warehouse operators
  if (role.includes('cold storage') || role.includes('warehouse')) {
    return {
      shipments: mockShipments,
      alerts: mockAlerts,
      anomalies: mockAnomalies,
      incidents: mockIncidents,
      evidence: mockEvidence,
      handovers: mockHandovers,
      actions: mockActions,
    };
  }

  // Default: management, logistics, all others see everything
  return {
    shipments: mockShipments,
    alerts: mockAlerts,
    anomalies: mockAnomalies,
    incidents: mockIncidents,
    evidence: mockEvidence,
    handovers: mockHandovers,
    actions: mockActions,
  };
}
