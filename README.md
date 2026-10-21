# CHILLNET — Cold Chain Intelligence & Shipment Protection

CHILLNET is a role-aware cold-chain operations platform for managing temperature-sensitive shipments. It combines shipment tracking, telemetry and alerts with incident response, evidence records, loss assessment, analytics and reports.

## Capabilities

- **Operations:** dashboard, shipments, live monitoring and shipment timeline.
- **Intelligence:** anomaly detection, risk prediction, root cause analysis and what-if simulations.
- **Response:** smart alerts, rescue actions, escalation and incident management.
- **Evidence:** shipment evidence chain, attachment upload/preview/download and custody handovers.
- **Assurance:** protection score, sensor trust, route and multimodal views.
- **Reporting:** analytics and downloadable shipment reports.
- **Accounts:** user profiles, registration roles and role-aware application navigation.

The API and UI use the MySQL shipment, incident, alert, evidence and telemetry records for operational views. Additional CSV datasets provide reference context and support the temperature forecasting module. See [Dataset and model notes](docs/DATA_AND_MODEL.md) for sources, cleaning, evaluation and limitations.

## Technology

| Area | Stack |
|---|---|
| Web client | React, TypeScript, Vite, Tailwind CSS |
| Charts and maps | Recharts, Leaflet, OpenStreetMap |
| API | Node.js, Express, TypeScript |
| Database | MySQL 8, mysql2 |
| Authentication | JWT, bcrypt |
| Forecasting | Python data preparation; bundled temperature model and dataset files |

## Requirements

- Node.js 18 or newer and npm
- MySQL 8 or newer
- Python 3 is needed only to rerun dataset preparation/training scripts

## Local setup

### 1. Create the database

Create and seed the development database from the repository root:

```bash
mysql -u root -p -e "CREATE DATABASE chillnet_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -u root -p chillnet_db < database/schema.sql
mysql -u root -p chillnet_db < database/seed.sql
```

The additive profile/reference migration can be applied once to a database created from the base schema:

```bash
mysql -u root -p chillnet_db < database/migrations/profile_and_reference.sql
```

### 2. Configure and start the API

Create `server/.env` (do not commit real credentials):

```env
PORT=3001
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=chillnet_db
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
NODE_ENV=development
```

Then start the backend in a terminal:

```bash
cd server
npm install
npm run dev
```

The API is served at `http://localhost:3001/api`. The server logs whether it can connect to MySQL when it starts.

### 3. Configure and start the web client

In a second terminal:

```bash
cd client
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`). The API defaults to `http://localhost:3001/api`; override it by setting `VITE_API_URL` in the client environment if needed.

## Useful commands

Run these from their respective directories:

| Directory | Command | Purpose |
|---|---|---|
| `client` | `npm run dev` | Start Vite development server |
| `client` | `npm run build` | Type-check and build the client |
| `client` | `npm run lint` | Lint client source |
| `client` | `npm run preview` | Preview a production client build |
| `server` | `npm run dev` | Start the API with the development watcher |
| `server` | `npm run build` | Compile TypeScript to `server/dist` |
| `server` | `npm start` | Start the compiled API |

## Project layout

```text
client/                 React application, pages, layouts and API client
server/src/             Express API, routes, controllers and services
server/data/            Bundled dataset reference data
server/models/          Bundled forecasting model parameters
database/schema.sql     MySQL schema
database/seed.sql       Development seed records
database/migrations/    Additive schema migrations
datasets/external/      Source CSV files
datasets/processed/     Cleaned CSV reference datasets
scripts/                Dataset preprocessing and model scripts
docs/                   Dataset and model documentation
```

## API overview

API prefix: `http://localhost:3001/api`. Login and registration are public; other application routes require a bearer token (`Authorization: Bearer <token>`).

| Route group | Examples | Purpose |
|---|---|---|
| Authentication and profile | `/auth/login`, `/auth/register`, `/auth/profile` | Sign in, account creation and profile management |
| Shipments and monitoring | `/shipments`, `/monitoring/:shipmentId/summary` | Shipment records and telemetry views |
| Alerts and intelligence | `/alerts`, `/anomalies`, `/risk/:shipmentId`, `/rca/:shipmentId` | Alert handling and shipment analysis |
| Response | `/rescue/:shipmentId/actions`, `/escalations`, `/incidents` | Recovery workflows and loss records |
| Evidence and custody | `/evidence/chain/:shipmentId`, `/handover/:shipmentId`, `/timeline/:shipmentId` | Evidence attachments and shipment event history |
| Analytics and reports | `/analytics/...`, `/reports`, `/reports/generate/:shipmentId` | Operational metrics and report generation |
| Reference intelligence | `/datasets/overview`, `/datasets/facilities`, `/datasets/routes`, `/predictions/temperature` | Dataset-backed reference information and forecasts |

Routes are defined in [`server/src/routes/index.ts`](server/src/routes/index.ts). Controllers validate and process their respective operations; the database schema is in [`database/schema.sql`](database/schema.sql).

## Dataset and model scope

The external and processed CSV files describe reference information such as weather, cities, routes, cold-storage facilities, product categories and reefer fault codes. These files are not live shipment telemetry. Current shipment events and sensor readings come from the operational database. Forecast outputs are estimates and should be interpreted within the limitations documented in [docs/DATA_AND_MODEL.md](docs/DATA_AND_MODEL.md).

## Security and deployment notes

- Keep `.env` files and database credentials out of Git.
- Replace the development JWT secret with a strong private value.
- Restrict CORS to the deployed client origin and serve through HTTPS.
- Configure persistent/private storage for uploaded evidence before deploying beyond local development.
- Treat seeded users and records as development data; change credentials before any shared deployment.
