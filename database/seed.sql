USE chillnet_db;
SET FOREIGN_KEY_CHECKS=0;

-- Section 1: Roles
INSERT INTO roles (name, description, permissions) VALUES
('Admin', 'Full system access', JSON_ARRAY('all')),
('Logistics Manager', 'Manage shipments, monitoring, alerts, incidents, reports', JSON_ARRAY('shipments', 'monitoring', 'alerts', 'incidents', 'reports', 'analytics')),
('Fleet Manager', 'Manage vehicles, drivers, route monitoring', JSON_ARRAY('shipments', 'vehicles', 'monitoring', 'alerts')),
('Driver', 'View assigned shipments, update status, rescue actions', JSON_ARRAY('own_shipments', 'monitoring', 'actions', 'handover')),
('Warehouse Manager', 'Manage handover, shipment condition, evidence', JSON_ARRAY('handover', 'evidence', 'monitoring')),
('Supplier', 'View own shipments and information', JSON_ARRAY('own_shipments')),
('Receiver', 'View delivery and handover information', JSON_ARRAY('handover', 'own_shipments')),
('Farmers & Suppliers', 'Ship perishable agricultural products', JSON_ARRAY('own_shipments', 'monitoring')),
('Transporters & Drivers', 'Transport goods safely and respond to transit alerts', JSON_ARRAY('own_shipments', 'monitoring', 'actions', 'handover')),
('Cold Storage & Warehouse Operators', 'Manage temperature-controlled storage and handovers', JSON_ARRAY('handover', 'evidence', 'monitoring')),
('Logistics & Distribution Companies', 'Coordinate complete shipment movement and delivery', JSON_ARRAY('shipments', 'monitoring', 'alerts', 'incidents', 'reports', 'analytics')),
('Pharmaceutical Companies', 'Move medicines, vaccines and temperature-sensitive products', JSON_ARRAY('own_shipments', 'monitoring', 'evidence')),
('Food & Beverage Companies', 'Ship dairy, seafood, frozen food and other perishables', JSON_ARRAY('own_shipments', 'monitoring', 'evidence')),
('Retailers & Supermarkets / Receivers', 'Receive and verify the condition of delivered goods', JSON_ARRAY('handover', 'own_shipments', 'evidence')),
('Quality Control / Quality Assurance Teams', 'Verify shipment condition and compliance', JSON_ARRAY('monitoring', 'evidence', 'reports')),
('Insurance Companies & Claims Teams', 'Assess damage, loss and shipment claims', JSON_ARRAY('evidence', 'reports', 'incidents')),
('Management & Supply Chain Managers', 'Monitor performance, risks, incidents and loss trends', JSON_ARRAY('shipments', 'monitoring', 'alerts', 'incidents', 'reports', 'analytics'));

-- Section 2: Organizations
INSERT INTO organizations (name, type, city, state) VALUES
('CHILLNET Transport Ltd', 'logistics', 'Mumbai', 'Maharashtra'),
('BlueDart Express', 'logistics', 'Delhi', 'Delhi'),
('Gati KWE', 'logistics', 'Bengaluru', 'Karnataka'),
('V-Trans India', 'logistics', 'Chennai', 'Tamil Nadu'),
('Snowman Logistics', 'logistics', 'Pune', 'Maharashtra'),
('Serum Institute of India', 'supplier', 'Pune', 'Maharashtra'),
('Dr. Reddy''s Labs', 'supplier', 'Hyderabad', 'Telangana'),
('Amul Dairy', 'supplier', 'Anand', 'Gujarat'),
('Apollo Hospitals', 'receiver', 'Chennai', 'Tamil Nadu'),
('Fortis Healthcare', 'receiver', 'Delhi', 'Delhi'),
('Reliance Fresh', 'receiver', 'Mumbai', 'Maharashtra'),
('BigBasket', 'receiver', 'Bengaluru', 'Karnataka');

-- Section 3: Users
INSERT INTO users (full_name, email, password_hash, role_id, organization_id) VALUES
('Admin User', 'admin@chillnet.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/uxH.fjPmAI7Kz6FW', 1, 1),
('Logistics Mgr', 'manager@chillnet.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/uxH.fjPmAI7Kz6FW', 2, 1),
('Fleet Mgr', 'fleet@chillnet.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/uxH.fjPmAI7Kz6FW', 3, 1),
('Driver Ram', 'driver@chillnet.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/uxH.fjPmAI7Kz6FW', 4, 1),
('Warehouse Mgr', 'warehouse@chillnet.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/uxH.fjPmAI7Kz6FW', 5, 1),
('Supplier John', 'supplier@chillnet.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/uxH.fjPmAI7Kz6FW', 6, 6),
('Receiver Jane', 'receiver@chillnet.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/uxH.fjPmAI7Kz6FW', 7, 9),
('Rajesh Kumar', 'driver1@chillnet.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/uxH.fjPmAI7Kz6FW', 4, 1),
('Amit Singh', 'driver2@chillnet.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/uxH.fjPmAI7Kz6FW', 4, 1),
('Suresh Patel', 'driver3@chillnet.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/uxH.fjPmAI7Kz6FW', 4, 1),
('Vikram Yadav', 'driver4@chillnet.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/uxH.fjPmAI7Kz6FW', 4, 1),
('Manoj Sharma', 'driver5@chillnet.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/uxH.fjPmAI7Kz6FW', 4, 1),
('Anil Desai', 'wh1@chillnet.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/uxH.fjPmAI7Kz6FW', 5, 1),
('Sunil Joshi', 'wh2@chillnet.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/uxH.fjPmAI7Kz6FW', 5, 1),
('Pramod Kulkarni', 'wh3@chillnet.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/uxH.fjPmAI7Kz6FW', 5, 1),
('Ravi Supplier', 'sup1@chillnet.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/uxH.fjPmAI7Kz6FW', 6, 7),
('Ramesh Supplier', 'sup2@chillnet.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/uxH.fjPmAI7Kz6FW', 6, 8),
('Vivek Receiver', 'rec1@chillnet.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/uxH.fjPmAI7Kz6FW', 7, 10),
('Sandeep Receiver', 'rec2@chillnet.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/uxH.fjPmAI7Kz6FW', 7, 11);

UPDATE users SET password_hash = '$2a$12$ZnQTH2tC.S.37Wi5AUXYEuEDDCdwN.4ffRyIoX4bjaL/IfyY5T8fW' WHERE email LIKE '%@chillnet.com';

-- Section 4: Product Categories
INSERT INTO product_categories (name, temp_min, temp_max, humidity_min, humidity_max, description) VALUES
('Vaccines & Biologics', 2.00, 8.00, 30.00, 60.00, 'Temperature-sensitive vaccine shipments'),
('Insulin & Pharma', 2.00, 8.00, 30.00, 60.00, 'Insulin and pharmaceutical products'),
('Fresh Milk & Dairy', 1.00, 4.00, 70.00, 85.00, 'Fresh milk and dairy products'),
('Cheese & Processed Dairy', 1.00, 6.00, 65.00, 80.00, 'Cheese and processed dairy'),
('Fresh Mangoes & Fruits', 8.00, 12.00, 85.00, 95.00, 'Fresh mango and tropical fruits'),
('Fresh Vegetables', 2.00, 7.00, 90.00, 95.00, 'Fresh vegetables and leafy greens'),
('Frozen Seafood', -20.00, -15.00, 50.00, 70.00, 'Frozen fish and seafood'),
('Frozen Food Products', -18.00, -12.00, 50.00, 70.00, 'General frozen food products');

-- Section 5: Vehicles
INSERT INTO vehicles (vehicle_number, type, organization_id) VALUES
('MH-01-AB-1234', 'refrigerated_truck', 1),
('MH-02-CD-5678', 'refrigerated_truck', 1),
('DL-01-EF-9012', 'refrigerated_truck', 2),
('DL-04-GH-3456', 'refrigerated_truck', 2),
('KA-01-IJ-7890', 'refrigerated_truck', 3),
('KA-03-KL-1234', 'refrigerated_truck', 3),
('TN-01-MN-5678', 'refrigerated_truck', 4),
('TN-09-OP-9012', 'refrigerated_truck', 4),
('MH-12-QR-3456', 'refrigerated_truck', 5),
('MH-14-ST-7890', 'refrigerated_truck', 5),
('GJ-01-UV-1234', 'refrigerated_truck', 1),
('GJ-05-WX-5678', 'refrigerated_truck', 1);

-- Section 6: Shipments
INSERT INTO shipments (shipment_code, product_name, category_id, quantity, temp_min, temp_max, origin_city, destination_city, vehicle_id, driver_id) VALUES
('CHL-10482', 'Vaccines', 1, 1000, 2.0, 8.0, 'Mumbai', 'Pune', 1, 4),
('COLD-20230902-0002', 'Novartis Insulin Glargine', 2, 2000, 2.0, 8.0, 'Pune', 'Bengaluru', 2, 8),
('COLD-20230903-0003', 'Amul Full Cream Milk', 3, 5000, 1.0, 4.0, 'Anand', 'Mumbai', 3, 9),
('COLD-20230904-0004', 'Gowardhan Paneer', 4, 1500, 1.0, 6.0, 'Pune', 'Delhi', 4, 10),
('COLD-20230905-0005', 'Alphonso Mangoes', 5, 3000, 8.0, 12.0, 'Nashik', 'Mumbai', 5, 11),
('COLD-20230906-0006', 'Fresh Spinach', 6, 2500, 2.0, 7.0, 'Nagpur', 'Pune', 6, 12),
('COLD-20230907-0007', 'Frozen Pomfret Fish', 7, 1200, -20.0, -15.0, 'Mumbai', 'Chennai', 7, 4),
('COLD-20230908-0008', 'McCain French Fries', 8, 4000, -18.0, -12.0, 'Delhi', 'Jaipur', 8, 8),
('COLD-20230909-0009', 'Covishield Vaccine', 1, 500, 2.0, 8.0, 'Pune', 'Hyderabad', 9, 9),
('COLD-20230910-0010', 'Humalog Insulin', 2, 1800, 2.0, 8.0, 'Hyderabad', 'Chennai', 10, 10);

-- Section 7: Temperature Readings (Sample)
INSERT INTO temperature_readings (shipment_id, value, sensor_id, latitude, longitude, recorded_at) VALUES
(1, 4.8, 'TEMP-001', 19.0760, 72.8777, '2026-09-29 06:00:00'),
(1, 4.9, 'TEMP-001', 19.1100, 72.9200, '2026-09-29 06:05:00'),
(1, 5.0, 'TEMP-001', 19.1500, 72.9500, '2026-09-29 06:10:00'),
(2, 4.5, 'TEMP-002', 18.5204, 73.8567, '2026-09-29 07:00:00'),
(2, 4.6, 'TEMP-002', 18.5500, 73.9000, '2026-09-29 07:05:00'),
(3, 2.5, 'TEMP-003', 22.5645, 72.9289, '2026-09-29 08:00:00'),
(3, 2.6, 'TEMP-003', 22.6000, 72.9500, '2026-09-29 08:05:00'),
(4, 3.5, 'TEMP-004', 18.5204, 73.8567, '2026-09-29 09:00:00'),
(5, 10.0, 'TEMP-005', 19.9975, 73.7898, '2026-09-29 10:00:00');

-- Section 8: GPS Tracking (Sample)
INSERT INTO gps_tracking (shipment_id, latitude, longitude, speed, city, recorded_at) VALUES
(1, 19.0760, 72.8777, 40, 'Mumbai', '2026-09-29 06:00:00'),
(1, 19.1100, 72.9200, 45, 'Mumbai', '2026-09-29 06:05:00'),
(2, 18.5204, 73.8567, 50, 'Pune', '2026-09-29 07:00:00');

SET FOREIGN_KEY_CHECKS=1;
