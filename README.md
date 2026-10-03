# CHILLNET — Cold Chain Intelligence & Shipment Protection Platform

> **Protect Every Shipment. Predict Every Risk. Prove Every Event.**

CHILLNET is a cold chain intelligence and shipment protection platform for temperature-sensitive shipments. It connects monitoring, risk intelligence, rescue workflows, recovery tracking and digital evidence into one operational system.

---

## 🚀 Quick Start

### Prerequisites

| Tool | Version |
|------|---------|
| Node.js | v18+ |
| npm | v9+ |
| MySQL | v8.0+ |
| Git | Any |

---

## ⚙️ Installation

### 1. Clone / Navigate to Project

```bash
cd C:\Users\cheta\OneDrive\Desktop\CPMeeting
```

### 2. MySQL Setup

Open MySQL command line or MySQL Workbench and run:

```sql
CREATE DATABASE chillnet_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Then import schema and seed data:

```bash
mysql -u root -p chillnet_db < database/schema.sql
mysql -u root -p chillnet_db < database/seed.sql
```

### 3. Backend Setup

```bash
cd server
npm install
```

Edit `server/.env` with your MySQL credentials:

```env
PORT=3001
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=chillnet_db
JWT_SECRET=chillnet_jwt_secret_change_in_production
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
NODE_ENV=development
```

Start the backend:

```bash
npm run dev
```

Backend runs at: **http://localhost:3001**

### 4. Frontend Setup

```bash
cd client
npm install
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at: **http://localhost:5173**

---

## 🔐 Demo Accounts

| Role | Email | Password |
|------|-------|---------|
| Admin | admin@chillnet.com | Demo@123 |
| Logistics Manager | manager@chillnet.com | Demo@123 |
| Fleet Manager | fleet@chillnet.com | Demo@123 |
| Driver | driver@chillnet.com | Demo@123 |
| Warehouse Manager | warehouse@chillnet.com | Demo@123 |
| Supplier | supplier@chillnet.com | Demo@123 |
| Receiver | receiver@chillnet.com | Demo@123 |

---

## 🏗️ Project Architecture

```
CPMeeting/
├── client/                 # React + TypeScript + Vite frontend
│   └── src/
│       ├── types/          # TypeScript interfaces
│       ├── utils/          # API client, helpers, constants
│       ├── hooks/          # Custom React hooks
│       ├── services/       # API service functions
│       ├── contexts/       # Auth context
│       ├── layouts/        # AppLayout (sidebar), AuthLayout
│       ├── components/     # Reusable UI components
│       └── pages/          # All page components
│           ├── auth/       # Login, Register
│           ├── shipments/  # List, Create, Detail
│           ├── monitoring/ # Live telemetry
│           ├── ai/         # Anomaly, Risk, RCA, What-If
│           ├── rescue/     # Alerts, Rescue, Actions
│           ├── evidence/   # Timeline, Evidence, Handover
│           ├── incidents/  # Incident management
│           └── advanced/   # Protection Score, Sensor Trust
│
├── server/                 # Node.js + Express + TypeScript backend
│   └── src/
│       ├── config/         # Database connection
│       ├── middleware/      # Auth (JWT), Role check, Error handler
│       ├── controllers/    # All business logic (20+ controllers)
│       ├── routes/         # Express routes
│       └── index.ts        # Entry point
│
├── database/
│   ├── schema.sql          # 35+ normalized MySQL tables
│   └── seed.sql            # 100 shipments + 10,000+ telemetry records
│
├── datasets/               # CSV exports of demo data
│   ├── shipments.csv
│   ├── temperature_readings_sample.csv
│   ├── humidity_readings_sample.csv
│   ├── gps_tracking_sample.csv
│   ├── incidents.csv
│   └── alerts.csv
│
└── docs/                   # Architecture documentation
```

---

## 🗃️ Database Schema

**35+ normalized tables:**

| Domain | Tables |
|--------|--------|
| Auth | users, roles, organizations |
| Shipments | shipments, shipment_items, vehicles, product_categories |
| Telemetry | temperature_readings, humidity_readings, reefer_status, door_events, gps_tracking |
| AI | anomalies, risk_predictions, root_cause_analysis, protection_scores, sensor_trust |
| Alerts & Response | alerts, rescue_actions, action_verification, recovery_monitoring, escalations |
| Incidents | incidents, damage_records |
| Evidence | shipment_timeline, evidence, handover_records, transport_legs |
| System | notifications, reports, audit_logs |

---

## 🔌 API Reference

**Base URL:** `http://localhost:3001/api`

All protected routes require: `Authorization: Bearer <token>`

| Endpoint | Method | Description |
|----------|--------|-------------|
| /auth/login | POST | Login |
| /auth/register | POST | Register |
| /auth/profile | GET | Get profile |
| /shipments | GET | List shipments |
| /shipments | POST | Create shipment |
| /shipments/:id | GET | Shipment details |
| /monitoring/:id/summary | GET | Monitoring summary |
| /monitoring/:id/temperature | GET | Temperature history |
| /alerts | GET | List alerts |
| /alerts/:id/acknowledge | PATCH | Acknowledge alert |
| /anomalies/detect/:id | POST | Detect anomalies |
| /risk/:id/calculate | POST | Calculate risk score |
| /rca/:id | POST | Run root cause analysis |
| /rescue/:id/start | POST | Start rescue mode |
| /incidents | GET | List incidents |
| /evidence/chain/:id | GET | Evidence chain |
| /dashboard/stats | GET | Dashboard stats |
| /analytics/... | GET | Analytics data |
| /reports/generate/:id | POST | Generate report |
| /simulation/trigger-anomaly/:id | POST | Trigger demo anomaly |
| /simulation/what-if | POST | What-if simulation |

---

## 🧪 Demo Scenario

To demonstrate the full incident workflow:

1. **Login** as Logistics Manager (manager@chillnet.com)
2. Go to **Shipments** — view an "In Transit" vaccine shipment
3. Open **Live Monitoring** tab
4. Click **"Trigger Anomaly"** — system will:
   - Detect temperature spike
   - Create critical alert
   - Update risk score to High/Critical
   - Generate root cause analysis
   - Recommend rescue actions
5. Go to **Alerts** — acknowledge the critical alert
6. Go to **Rescue Mode** — assign rescue actions to driver
7. Driver updates action status to "Completed"
8. Manager **verifies** the action
9. View **Recovery Monitoring** — temperature returns to safe range
10. **Generate Final Report** — complete incident documentation

---

## 🤖 AI Modules (Demo/Model-Based)

> ⚠️ All AI outputs are model-based estimates labeled "Demo" or "Simulation Estimate". Not scientifically validated.

| Module | Method |
|--------|--------|
| Anomaly Detection | Z-score (threshold: ±2.5σ) + threshold breach |
| Risk Scoring | Weighted composite: Temp(30%) + Humidity(15%) + Reefer(20%) + Door(15%) + Route(10%) + Delay(10%) |
| Root Cause Analysis | Rule-based correlation of temperature, door events, reefer status, GPS data |
| Protection Score | 0–100 composite from all dimensions |
| Sensor Trust | Data quality analysis: missing readings, duplicates, impossible changes |
| What-If Simulator | Scenario-based estimate calculator |

---

## 📦 Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + TypeScript + Vite |
| Styling | Tailwind CSS v3 |
| Charts | Recharts |
| Maps | Leaflet + OpenStreetMap |
| Icons | Lucide React |
| Forms | React Hook Form + Zod |
| Backend | Node.js + Express + TypeScript |
| Database | MySQL 8.0 |
| DB Driver | mysql2 |
| Auth | JWT + bcryptjs |
| Notifications | react-hot-toast |
| PDF | jsPDF + html2canvas |

---

## 🚧 Production Deployment Notes

- Change `JWT_SECRET` to a strong random value
- Use environment-specific MySQL credentials
- Configure CORS for your production domain
- Set up SSL/HTTPS
- Implement rate limiting
- Add file upload storage (S3/GCS) for evidence files

---

*Built for Indian cold chain logistics demo — data covers major cities: Mumbai, Delhi, Bengaluru, Hyderabad, Chennai, Pune, Ahmedabad, Jaipur, Nashik, Surat, Nagpur.*
