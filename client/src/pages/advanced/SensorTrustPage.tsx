import { useEffect, useMemo, useState, type ComponentType } from 'react';
import { ShieldAlert, ShieldCheck, Activity, Thermometer, Droplets, DoorOpen, Snowflake, Radar } from 'lucide-react';
import api from '../../utils/api';
import { mockSensorTrust, mockShipments } from '../../data/mockData';
import { PageHeader } from '../../components/common/PageHeader';
import toast from 'react-hot-toast';

interface Sensor {
  id: number | string;
  type: string;
  trustLevel: number;
  status: string;
  missing_readings?: number;
  duplicate_readings?: number;
  impossible_changes?: number;
}

const typeIcon: Record<string, ComponentType<{ className?: string }>> = {
  Temperature: Thermometer,
  Humidity: Droplets,
  Door: DoorOpen,
  Reefer: Snowflake,
};

const gaugeColor = (score: number) => {
  if (score >= 90) return '#22c55e';
  if (score >= 70) return '#f59e0b';
  return '#ef4444';
};

const TrustGauge = ({ score }: { score: number }) => {
  const size = 112;
  const stroke = 10;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (Math.max(0, Math.min(100, score)) / 100) * circ;
  const color = gaugeColor(score);
  return (
    <div className="relative mx-auto" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e2e8f0" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold text-slate-900">{Math.round(score)}</span>
        <span className="text-[10px] uppercase tracking-wide text-slate-400">trust</span>
      </div>
    </div>
  );
};

const mapSensors = (list: any[]): Sensor[] =>
  list.map((sensor: any) => ({
    id: sensor.id,
    type: sensor.sensor_type || sensor.type,
    trustLevel: Number(sensor.trust_score ?? sensor.trustLevel ?? 0),
    status: sensor.trust_level || sensor.status || 'unknown',
    missing_readings: sensor.missing_readings,
    duplicate_readings: sensor.duplicate_readings,
    impossible_changes: sensor.impossible_changes,
  }));

export default function SensorTrustPage() {
  const [sensors, setSensors] = useState<Sensor[]>(() => mapSensors(mockSensorTrust));
  const [evaluating, setEvaluating] = useState(false);
  const [shipmentLabel, setShipmentLabel] = useState('Fleet sensors');

  const load = async () => {
    try {
      const response = await api.get('/shipments', { params: { limit: 1 } });
      const shipment = response.data?.data?.[0];
      if (!shipment) {
        setSensors(mapSensors(mockSensorTrust));
        return;
      }
      setShipmentLabel(shipment.shipment_code || 'Latest shipment');
      try {
        const trust = await api.get(`/sensor-trust/${shipment.id}`);
        const list = trust.data?.data;
        if (Array.isArray(list) && list.length) {
          setSensors(mapSensors(list));
          return;
        }
      } catch {
        /* fallback */
      }
      const scoped = mockSensorTrust.filter(s => s.shipment_id === shipment.id);
      setSensors(mapSensors(scoped.length ? scoped : mockSensorTrust));
    } catch {
      setSensors(mapSensors(mockSensorTrust));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const evaluate = async () => {
    setEvaluating(true);
    try {
      await api.post('/sensor-trust/evaluate');
    } catch {
      /* demo */
    }
    await load();
    toast.success('Sensor trust evaluation refreshed.');
    setEvaluating(false);
  };

  const summary = useMemo(() => {
    const n = sensors.length || 1;
    const avg = Math.round(sensors.reduce((s, x) => s + x.trustLevel, 0) / n);
    const trusted = sensors.filter(s => s.trustLevel >= 90 || s.status === 'trusted').length;
    const review = sensors.filter(s => (s.trustLevel >= 70 && s.trustLevel < 90) || s.status === 'review').length;
    const suspicious = sensors.filter(s => s.trustLevel < 70 || s.status === 'suspicious').length;
    return { avg, trusted, review, suspicious, n: sensors.length };
  }, [sensors]);

  const shipment = mockShipments[1];

  return (
    <div className="page-container">
      <PageHeader
        title="Sensor Trust Evaluation"
        subtitle={`${shipmentLabel} · ${shipment.product_name} corridor sensors`}
        icon={Radar}
        statusChip={{
          label: summary.avg >= 85 ? 'Fleet trusted' : summary.avg >= 70 ? 'Review required' : 'Trust degraded',
          color: summary.avg >= 85 ? 'green' : summary.avg >= 70 ? 'amber' : 'red',
        }}
        actions={
          <button className="btn-primary" onClick={evaluate} disabled={evaluating}>
            {evaluating ? 'Evaluating…' : 'Evaluate Sensors'}
          </button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Average trust</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">{summary.avg || 0}%</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Trusted</p>
          <p className="text-3xl font-bold text-green-600 mt-1">{summary.trusted}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Needs review</p>
          <p className="text-3xl font-bold text-amber-600 mt-1">{summary.review}</p>
        </div>
        <div className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Suspicious</p>
          <p className="text-3xl font-bold text-red-600 mt-1">{summary.suspicious}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sensors.map(sensor => {
          const Icon = typeIcon[sensor.type] || Activity;
          const StatusIcon = sensor.trustLevel > 90 ? ShieldCheck : sensor.trustLevel > 70 ? Activity : ShieldAlert;
          const statusColor = sensor.trustLevel > 90 ? 'text-green-500' : sensor.trustLevel > 70 ? 'text-amber-500' : 'text-red-500';
          return (
            <div key={sensor.id} className="card p-6 flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-slate-100 text-slate-600">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-slate-900">{sensor.type}</h3>
                    <p className="text-xs text-slate-400 font-mono">SNS-{String(sensor.id).toString().padStart(4, '0')}</p>
                  </div>
                </div>
                <StatusIcon className={`${statusColor} w-6 h-6`} />
              </div>

              <TrustGauge score={sensor.trustLevel} />

              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-slate-50 py-2">
                  <p className="text-sm font-bold text-slate-800">{sensor.missing_readings ?? 0}</p>
                  <p className="text-[10px] uppercase text-slate-400">Missing</p>
                </div>
                <div className="rounded-lg bg-slate-50 py-2">
                  <p className="text-sm font-bold text-slate-800">{sensor.duplicate_readings ?? 0}</p>
                  <p className="text-[10px] uppercase text-slate-400">Duplicates</p>
                </div>
                <div className="rounded-lg bg-slate-50 py-2">
                  <p className="text-sm font-bold text-slate-800">{sensor.impossible_changes ?? 0}</p>
                  <p className="text-[10px] uppercase text-slate-400">Impossible</p>
                </div>
              </div>
              <p className="mt-3 text-sm text-slate-600">
                Status:{' '}
                <span className={`font-semibold capitalize ${statusColor}`}>{sensor.status}</span>
              </p>
            </div>
          );
        })}
      </div>

      {!sensors.length && (
        <div className="card p-12 text-center text-slate-400">No sensor trust records for this shipment.</div>
      )}
    </div>
  );
}
