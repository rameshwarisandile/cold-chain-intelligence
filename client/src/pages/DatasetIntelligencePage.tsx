import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Database, MapPinned, Route, Thermometer, Warehouse, Wind } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../utils/api';

const payload = (response: any) => response?.data?.data;
const monthOptions = Array.from({ length: 12 }, (_, index) => ({ value: index + 1, label: new Date(2024, index, 1).toLocaleString(undefined, { month: 'long' }) }));

export default function DatasetIntelligencePage() {
  const [overview, setOverview] = useState<any>(null);
  const [model, setModel] = useState<any>(null);
  const [facilities, setFacilities] = useState<any[]>([]);
  const [routes, setRoutes] = useState<any[]>([]);
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [product, setProduct] = useState('');
  const [exposure, setExposure] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get('/datasets/overview'), api.get('/datasets/facilities'), api.get('/datasets/routes?sort=delay_risk_level'), api.get('/predictions/temperature/model'),
    ]).then(([overviewResponse, facilitiesResponse, routesResponse, modelResponse]) => {
      const data = payload(overviewResponse);
      setOverview(data);
      setFacilities(payload(facilitiesResponse) || []);
      setRoutes(routesResponse.data?.data || []);
      setModel(payload(modelResponse));
      const cities = data?.cities || [];
      setOrigin(cities.includes('Mumbai') ? 'Mumbai' : cities[0] || '');
      setDestination(cities.includes('Pune') ? 'Pune' : cities[1] || '');
    }).catch(() => toast.error('Could not load the processed cold-chain datasets.')).finally(() => setLoading(false));
  }, []);

  const weatherForMonth = useMemo(() => (overview?.weather || []).filter((row: any) => Number(row.month) === month).sort((a: any, b: any) => Number(b.adj_avg_max_temp_c) - Number(a.adj_avg_max_temp_c)), [overview, month]);
  const products = overview?.products || [];
  const heatColors: Record<string, string> = { Low: '#16a34a', Moderate: '#eab308', High: '#f97316', Extreme: '#dc2626' };

  const calculateExposure = async (event: FormEvent) => {
    event.preventDefault(); setCalculating(true); setExposure(null);
    try {
      const response = await api.post('/predictions/exposure', { origin_city: origin, destination_city: destination, month, ...(product ? { product_name: product } : {}) });
      setExposure(payload(response));
    } catch (error: any) { toast.error(error?.response?.data?.message || 'Route exposure could not be calculated.'); }
    finally { setCalculating(false); }
  };

  const kpis = overview?.kpis || {};
  return <div className="page-container space-y-6">
    <div><div className="flex items-center gap-2 text-cold-700 text-xs uppercase font-bold tracking-widest"><Database size={15}/> Dataset intelligence</div><h1 className="text-2xl font-bold text-slate-900 mt-1">Cold-chain context and route exposure</h1><p className="text-sm text-slate-500 mt-1">Processed India climate, road corridor, cold-storage, product-band, and reefer-fault datasets. These are planning references, separate from live shipment telemetry.</p></div>
    {loading && <div className="card p-5 text-slate-500">Loading dataset bundle and model...</div>}
    {!loading && overview && <>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[[MapPinned, 'Cities tracked', kpis.cities_tracked], [Wind, 'High / extreme city-months', Number(kpis.high_heat_city_months || 0) + Number(kpis.extreme_heat_city_months || 0)], [Route, 'High-delay corridors', kpis.high_delay_routes], [Warehouse, 'Mapped facilities', kpis.facilities_mapped]].map(([Icon, label, value]: any) => <div className="card p-5" key={label}><div className="flex items-center gap-3"><span className="p-2 rounded-xl bg-cold-50 text-cold-700"><Icon size={20}/></span><span className="text-sm text-slate-500">{label}</span></div><p className="text-2xl font-bold text-slate-900 mt-3">{Number(value || 0).toLocaleString()}</p></div>)}
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <section className="card p-5 xl:col-span-2"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold text-slate-900">City heat-risk reference</h2><p className="text-xs text-slate-500">Monthly climatology, not a live weather feed</p></div><select className="input w-auto" value={month} onChange={event => setMonth(Number(event.target.value))}>{monthOptions.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select></div><div className="h-72 mt-4">{weatherForMonth.length ? <ResponsiveContainer width="100%" height="100%"><BarChart data={weatherForMonth.slice(0, 25)}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="city" interval={0} angle={-35} textAnchor="end" height={65}/><YAxis/><Tooltip/><Bar dataKey="adj_avg_max_temp_c" name="Adjusted average max (C)" radius={[4,4,0,0]}>{weatherForMonth.slice(0,25).map((row: any, index: number) => <Cell key={`${row.city}-${index}`} fill={heatColors[row.heat_risk_level] || '#0284c7'}/>)}</Bar></BarChart></ResponsiveContainer> : <p className="text-sm text-slate-400">No climate records found for this month.</p>}</div></section>
        <section className="card p-5"><h2 className="font-semibold text-slate-900">Route exposure estimate</h2><p className="text-xs text-slate-500 mt-1">Combines city climatology, corridor delay class, and product sensitivity.</p><form onSubmit={calculateExposure} className="space-y-3 mt-4"><label className="block text-sm">Origin<select required className="input mt-1" value={origin} onChange={event => setOrigin(event.target.value)}>{(overview.cities || []).map((city: string) => <option key={city}>{city}</option>)}</select></label><label className="block text-sm">Destination<select required className="input mt-1" value={destination} onChange={event => setDestination(event.target.value)}>{(overview.cities || []).map((city: string) => <option key={city}>{city}</option>)}</select></label><label className="block text-sm">Product band<select className="input mt-1" value={product} onChange={event => setProduct(event.target.value)}><option value="">No product selected</option>{products.map((item: any) => <option key={item.id} value={item.name}>{item.name}</option>)}</select></label><button disabled={calculating} className="btn-primary w-full">{calculating ? 'Calculating...' : 'Estimate route exposure'}</button></form>{exposure && <div className="mt-4 rounded-xl border border-cold-100 bg-cold-50 p-4"><div className="flex items-center gap-2"><Thermometer size={18} className="text-cold-700"/><strong>{exposure.risk_level} exposure · {exposure.exposure_score}/100</strong></div><ul className="mt-3 space-y-2 text-xs text-slate-600">{(exposure.contributing_factors || []).map((factor: string) => <li key={factor}>• {factor}</li>)}</ul><p className="mt-3 text-[11px] text-slate-500">Planning estimate from historical context; it is not a spoilage probability.</p></div>}</section>
      </div>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <section className="card p-5"><h2 className="font-semibold text-slate-900">National temperature series</h2><p className="text-xs text-slate-500 mt-1">{model?.target} · selected model: {model?.selected_model}</p><div className="h-64 mt-3"><ResponsiveContainer width="100%" height="100%"><LineChart data={[...(model?.historical || []).slice(-18), ...(model?.forecast || [])].map((row: any) => ({ year: row.year, temperature: row.annual_mean_c ?? row.predicted_annual_mean_c, kind: row.kind }))}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="year"/><YAxis domain={['auto','auto']}/><Tooltip/><Line type="monotone" dataKey="temperature" stroke="#0284c7" dot={false}/></LineChart></ResponsiveContainer></div><p className="text-xs text-amber-700">National annual mean forecast only. It does not predict a city or shipment sensor reading.</p></section>
        <section className="card p-5"><h2 className="font-semibold text-slate-900">Cold-storage facilities</h2><p className="text-xs text-slate-500 mt-1">Showing {Math.min(facilities.length, 8)} of {facilities.length} records in the supplied directory</p><div className="overflow-x-auto mt-3"><table className="w-full text-sm"><thead><tr className="text-left text-xs text-slate-500"><th className="py-2">Facility</th><th>City / State</th><th>Capacity (MT)</th></tr></thead><tbody className="divide-y">{facilities.slice(0,8).map((item: any, index: number) => <tr key={item.facility_id || item.id || index}><td className="py-2 font-medium">{item.facility_name || item.name}</td><td>{item.city}, {item.state}</td><td>{item.est_capacity_mt ?? item.capacity_mt ?? item.capacity ?? '-'}</td></tr>)}</tbody></table></div></section>
      </div>
      <section className="card p-5"><h2 className="font-semibold text-slate-900">Road corridors and delay risk</h2><div className="overflow-x-auto mt-3"><table className="w-full text-sm"><thead><tr className="text-left text-xs text-slate-500"><th className="py-2">Corridor</th><th>Distance</th><th>Drive time</th><th>Delay class</th></tr></thead><tbody className="divide-y">{routes.slice(0,8).map((route: any, index: number) => <tr key={route.route_id || route.id || index}><td className="py-2 font-medium">{route.origin_city} to {route.destination_city}</td><td>{route.road_distance_km} km</td><td>{route.driving_hours} h</td><td>{route.delay_risk_level}</td></tr>)}</tbody></table></div></section>
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <section className="card p-5"><h2 className="font-semibold text-slate-900">Reefer fault reference</h2><p className="text-xs text-slate-500 mt-1">Fault codes and suggested response from the supplied reefer data</p><div className="mt-3 space-y-2">{(overview.reefer_faults || []).slice(0,5).map((fault: any) => <div key={fault.code} className="rounded-lg border border-slate-100 p-3"><div className="flex justify-between gap-3"><strong className="text-sm">{fault.code} · {fault.title}</strong><span className="text-xs uppercase text-red-600">{fault.severity}</span></div><p className="text-xs text-slate-500 mt-1">{fault.suggested_action}</p></div>)}</div></section>
        <section className="card p-5"><h2 className="font-semibold text-slate-900">Dataset intelligence alerts</h2><p className="text-xs text-slate-500 mt-1">Planning signals from climatology and corridor risk data</p><div className="mt-3 space-y-2">{(overview.intel_alerts || []).slice(0,5).map((alert: any) => <div key={`${alert.source}-${alert.source_key}`} className="rounded-lg border border-slate-100 p-3"><div className="text-sm font-semibold">{alert.title}</div><p className="text-xs text-slate-500 mt-1">{alert.description}</p></div>)}{!overview.intel_alerts?.length && <p className="text-sm text-slate-400">No dataset signals are available.</p>}</div></section>
      </div>
    </>}
  </div>;
}
