import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  MapContainer, TileLayer, Marker, Popup, Polyline, CircleMarker,
} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import {
  Clock, Plus, Info, CheckCircle, AlertTriangle, Truck, User, X,
  MapPin, Navigation, Package, PackageCheck, Loader2,
} from 'lucide-react';
import api from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import { mockTimelineEvents, mockShipments, cityCoords, getFilteredDataForRole } from '../../data/mockData';
import { PageHeader } from '../../components/common/PageHeader';
import toast from 'react-hot-toast';

// Fix default marker icons
const DefaultIcon = L.icon({ iconUrl, shadowUrl: iconShadow, iconSize: [25, 41], iconAnchor: [12, 41] });
L.Marker.prototype.options.icon = DefaultIcon;

type EventType = 'status_change' | 'alert' | 'handover' | 'system' | 'manual' | string;

interface TimelineEvent {
  id?: number;
  _id?: string;
  shipment_id?: number;
  shipmentId?: string;
  type?: string;
  event_type?: string;
  title?: string;
  event_title?: string;
  description: string;
  timestamp?: string;
  event_time?: string;
  user?: string;
  created_by?: any;
  is_system?: boolean;
  location?: string;
}

const milestones = ['Order Placed', 'Picked Up', 'In Transit', 'Out for Delivery', 'Delivered'];

const getEventType = (e: TimelineEvent): EventType => e.type || e.event_type || 'system';
const getEventTitle = (e: TimelineEvent) => e.title || e.event_title || 'Event';
const getEventTime = (e: TimelineEvent) => e.timestamp || e.event_time || '';

const eventIcon = (type: EventType) => {
  switch (type) {
    case 'status_change': return <Truck className="w-4 h-4 text-blue-600" />;
    case 'alert': return <AlertTriangle className="w-4 h-4 text-red-600" />;
    case 'handover': return <User className="w-4 h-4 text-purple-600" />;
    case 'system': return <Info className="w-4 h-4 text-slate-600" />;
    case 'manual': return <CheckCircle className="w-4 h-4 text-green-600" />;
    default: return <Clock className="w-4 h-4 text-slate-500" />;
  }
};

const eventColor = (type: EventType) => {
  switch (type) {
    case 'status_change': return 'bg-blue-100 border-blue-300';
    case 'alert': return 'bg-red-100 border-red-300';
    case 'handover': return 'bg-purple-100 border-purple-300';
    case 'system': return 'bg-slate-100 border-slate-300';
    case 'manual': return 'bg-green-100 border-green-300';
    default: return 'bg-slate-100 border-slate-300';
  }
};

// Map shipment status to a milestone index (0-based)
const statusToMilestone = (status: string): number => {
  switch (status) {
    case 'created': return 0;
    case 'loading': return 1;
    case 'in_transit':
    case 'at_risk':
    case 'recovery':
    case 'delayed': return 2;
    case 'delivered':
    case 'closed': return 4;
    default: return 0;
  }
};

const TimelinePage = () => {
  const { user } = useAuth();
  const [shipments, setShipments] = useState<any[]>(mockShipments);
  const [selectedShipment, setSelectedShipment] = useState<string>('');
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/shipments')
      .then(res => {
        const list = res.data?.data;
        if (Array.isArray(list) && list.length) {
          setShipments(list);
          setSelectedShipment(String(list[0].id));
        } else {
          const filtered = getFilteredDataForRole(user?.role_name);
          if (filtered.shipments.length) setSelectedShipment(String(filtered.shipments[0].id));
          else if (mockShipments.length) setSelectedShipment(String(mockShipments[0].id));
        }
      })
      .catch(() => {
        const filtered = getFilteredDataForRole(user?.role_name);
        if (filtered.shipments.length) setSelectedShipment(String(filtered.shipments[0].id));
        else if (mockShipments.length) setSelectedShipment(String(mockShipments[0].id));
      });
  }, []);

  useEffect(() => {
    if (!selectedShipment) return;
    const fetchEvents = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/evidence/timeline/${selectedShipment}`);
        const data = res.data?.data;
        if (Array.isArray(data) && data.length) {
          setEvents(data.sort((a: any, b: any) =>
            new Date(b.timestamp || b.event_time).getTime() - new Date(a.timestamp || a.event_time).getTime()
          ));
        } else {
          const mock = mockTimelineEvents.filter(e => String(e.shipment_id) === String(selectedShipment));
          setEvents(mock.length ? mock : mockTimelineEvents);
        }
      } catch {
        const mock = mockTimelineEvents.filter(e => String(e.shipment_id) === String(selectedShipment));
        setEvents(mock.length ? mock : mockTimelineEvents);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, [selectedShipment]);

  const addEvent = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    try {
      await api.post(`/evidence/timeline/${selectedShipment}`, Object.fromEntries(formData));
      toast.success('Event added successfully.');
      setShowModal(false);
      const res = await api.get(`/evidence/timeline/${selectedShipment}`);
      const data = res.data?.data;
      if (Array.isArray(data)) {
        setEvents(data.sort((a: any, b: any) => new Date(b.timestamp || b.event_time).getTime() - new Date(a.timestamp || a.event_time).getTime()));
      }
    } catch {
      // optimistic local add
      const newEvent: TimelineEvent = {
        id: Date.now(),
        event_type: 'manual',
        event_title: String(formData.get('title')),
        description: String(formData.get('description')),
        event_time: String(formData.get('timestamp')),
        is_system: false,
      };
      setEvents(prev => [newEvent, ...prev]);
      setShowModal(false);
      toast.success('Event added (demo).');
    }
  };

  const shipment = useMemo(
    () => shipments.find(s => String(s.id) === String(selectedShipment)),
    [shipments, selectedShipment]
  );

  const origin = shipment?.origin_city;
  const destination = shipment?.destination_city;
  const originCoords = origin ? cityCoords[origin] : null;
  const destCoords = destination ? cityCoords[destination] : null;

  const currentMilestone = shipment ? statusToMilestone(shipment.status) : 0;

  // Compute current position as midpoint along the route
  const currentCoords = useMemo(() => {
    if (!originCoords || !destCoords) return null;
    const progress = Math.min(1, Math.max(0, (currentMilestone + 1) / milestones.length));
    return [
      originCoords[0] + (destCoords[0] - originCoords[0]) * progress,
      originCoords[1] + (destCoords[1] - originCoords[1]) * progress,
    ] as [number, number];
  }, [originCoords, destCoords, currentMilestone]);

  const mapCenter = currentCoords || originCoords || destCoords || [20.5937, 78.9629];
  const routePositions: [number, number][] = [originCoords, currentCoords, destCoords].filter(Boolean) as [number, number][];

  return (
    <div className="page-container">
      <PageHeader
        title="Shipment Timeline"
        subtitle="Track your shipment from origin to destination with live location, route map, and event history."
        icon={MapPin}
        actions={
          <div className="flex items-center gap-2">
            <select
              value={selectedShipment}
              onChange={e => setSelectedShipment(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-cold-200 focus:border-cold-400 min-w-[220px]"
            >
              <option value="">Select shipment...</option>
              {shipments.map(s => (
                <option key={s.id} value={s.id}>{s.shipment_code} — {s.product_name || ''}</option>
              ))}
            </select>
            <button
              onClick={() => setShowModal(true)}
              disabled={!selectedShipment}
              className="btn-primary flex items-center gap-2"
            >
              <Plus size={18} /> Add Event
            </button>
          </div>
        }
      />

      {shipment && (
        <>
          {/* Milestone tracker */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                <Navigation size={18} className="text-cold-600" /> Shipment Journey
              </h3>
              <span className="text-xs text-slate-500 font-mono">{shipment.shipment_code}</span>
            </div>
            <div className="flex items-center">
              {milestones.map((m, i) => {
                const done = i < currentMilestone;
                const current = i === currentMilestone;
                return (
                  <div key={m} className="flex-1 flex items-center last:flex-none">
                    <div className="flex flex-col items-center">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm border-2 transition-all ${
                        done ? 'bg-green-500 border-green-500 text-white'
                        : current ? 'bg-cold-500 border-cold-500 text-white ring-4 ring-cold-100'
                        : 'bg-white border-slate-300 text-slate-400'
                      }`}>
                        {done ? <CheckCircle size={18} /> : i + 1}
                      </div>
                      <span className={`text-xs mt-1.5 font-medium ${current ? 'text-cold-700' : done ? 'text-green-700' : 'text-slate-400'}`}>
                        {m}
                      </span>
                    </div>
                    {i < milestones.length - 1 && (
                      <div className={`flex-1 h-1 mx-1 rounded ${i < currentMilestone ? 'bg-green-500' : 'bg-slate-200'}`} />
                    )}
                  </div>
                );
              })}
            </div>
            <div className="flex items-center justify-between mt-4 text-xs text-slate-500">
              <span className="flex items-center gap-1"><MapPin size={12} className="text-green-600" /> {origin}</span>
              <span className="flex items-center gap-1"><PackageCheck size={12} className="text-cold-600" /> {destination}</span>
            </div>
          </div>

          {/* Two-column: map + timeline */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Map */}
            <div className="card overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-semibold text-slate-800 flex items-center gap-2">
                  <MapPin size={18} className="text-cold-600" /> Live Route Map
                </h3>
                <span className="text-xs text-slate-500">{origin} → {destination}</span>
              </div>
              <div className="h-[460px] relative">
                {originCoords && destCoords ? (
                  <MapContainer center={mapCenter} zoom={6} style={{ height: '100%', width: '100%' }}>
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution='&copy; OpenStreetMap'
                    />
                    {/* Route polyline */}
                    <Polyline
                      positions={routePositions}
                      pathOptions={{ color: '#0ea5e9', weight: 4, opacity: 0.8, dashArray: '8, 8' }}
                    />
                    {/* Origin marker */}
                    <CircleMarker
                      center={originCoords}
                      radius={10}
                      pathOptions={{ color: '#22c55e', fillColor: '#22c55e', fillOpacity: 0.3, weight: 2 }}
                    />
                    <Marker position={originCoords}>
                      <Popup>
                        <div className="text-sm">
                          <div className="font-bold text-green-700">Origin</div>
                          <div className="text-slate-700">{origin}</div>
                          <div className="text-slate-500 text-xs mt-1">{shipment.product_name}</div>
                        </div>
                      </Popup>
                    </Marker>
                    {/* Destination marker */}
                    <CircleMarker
                      center={destCoords}
                      radius={10}
                      pathOptions={{ color: '#ef4444', fillColor: '#ef4444', fillOpacity: 0.3, weight: 2 }}
                    />
                    <Marker position={destCoords}>
                      <Popup>
                        <div className="text-sm">
                          <div className="font-bold text-red-700">Destination</div>
                          <div className="text-slate-700">{destination}</div>
                        </div>
                      </Popup>
                    </Marker>
                    {/* Current position */}
                    {currentCoords && (
                      <Marker position={currentCoords}>
                        <Popup>
                          <div className="text-sm">
                            <div className="font-bold text-cold-700">Current Position</div>
                            <div className="text-slate-600 text-xs">Stage: {milestones[currentMilestone]}</div>
                            {shipment.current_temp != null && (
                              <div className="text-slate-500 text-xs">Temp: {shipment.current_temp}°C</div>
                            )}
                          </div>
                        </Popup>
                      </Marker>
                    )}
                  </MapContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                    <Package size={32} className="mr-2" /> Route map unavailable for this shipment.
                  </div>
                )}
              </div>
            </div>

            {/* Timeline */}
            <div className="card p-5">
              <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <Clock size={18} className="text-cold-600" /> Event Timeline
              </h3>
              {loading && events.length === 0 ? (
                <div className="flex items-center justify-center py-12 text-slate-400">
                  <Loader2 className="w-6 h-6 animate-spin mr-2" /> Loading events...
                </div>
              ) : events.length === 0 ? (
                <div className="text-center py-12 text-slate-400">No events recorded for this shipment.</div>
              ) : (
                <div className="relative border-l-2 border-slate-200 ml-3 space-y-5 max-h-[420px] overflow-y-auto pr-2">
                  {events.map((event, index) => {
                    const type = getEventType(event);
                    const time = getEventTime(event);
                    return (
                      <div key={event.id || event._id || index} className="relative ml-6">
                        <span className={`absolute -left-[34px] flex items-center justify-center w-7 h-7 rounded-full border-2 bg-white ${eventColor(type)}`}>
                          {eventIcon(type)}
                        </span>
                        <div className="p-3 rounded-lg border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-semibold text-slate-900 text-sm">{getEventTitle(event)}</h4>
                            <span className="text-xs text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200 shrink-0">
                              {time ? new Date(time).toLocaleString() : 'Recent'}
                            </span>
                          </div>
                          <p className="text-sm text-slate-600 mt-1">{event.description}</p>
                          {event.location && (
                            <p className="text-xs text-slate-500 mt-1.5 flex items-center gap-1">
                              <MapPin size={12} /> {event.location}
                            </p>
                          )}
                          {event.user && (
                            <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                              <User size={12} /> By {event.user}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {!shipment && (
        <div className="card p-16 text-center text-slate-500">
          <Package className="w-12 h-12 mx-auto mb-3 text-slate-300" />
          Select a shipment to view its timeline and route.
        </div>
      )}

      {/* Add Event modal */}
      {showModal && (
        createPortal(
          <div className="fixed inset-0 z-[1000] flex items-start justify-center overflow-y-auto bg-slate-950/55 p-3 backdrop-blur-[2px] sm:items-center sm:p-6" onMouseDown={event => { if (event.target === event.currentTarget) setShowModal(false); }}>
            <section role="dialog" aria-modal="true" aria-labelledby="timeline-event-title" className="my-auto flex max-h-[calc(100dvh-1.5rem)] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-cyan-100 bg-white shadow-[0_24px_80px_rgba(9,36,57,0.3)] sm:max-h-[calc(100dvh-3rem)]">
              <div className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-[#102a43] px-5 py-4 text-white sm:px-6">
                <div><p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan-200">Shipment timeline</p><h2 id="timeline-event-title" className="mt-1 text-lg font-semibold">Add manual event</h2></div>
                <button type="button" onClick={() => setShowModal(false)} aria-label="Close dialog" className="rounded-lg p-2 text-slate-300 transition-colors hover:bg-white/10 hover:text-white">
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={addEvent} className="min-h-0 space-y-4 overflow-y-auto p-5 sm:p-6">
                <input type="hidden" name="type" value="manual" />
                <div>
                  <label className="block text-sm font-medium text-slate-700">Title</label>
                  <input name="title" required className="input mt-1" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Description</label>
                  <textarea name="description" required rows={3} className="input mt-1"></textarea>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700">Timestamp</label>
                  <input type="datetime-local" name="timestamp" defaultValue={new Date().toISOString().slice(0, 16)} required className="input mt-1" />
                </div>
                <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                  <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                  <button type="submit" className="btn-primary">Add event</button>
                </div>
              </form>
            </section>
          </div>,
          document.body
        )
      )}
    </div>
  );
};

export default TimelinePage;
