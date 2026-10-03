import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Clock, Plus, Info, CheckCircle, AlertTriangle, Truck, User, X } from 'lucide-react';

interface TimelineEvent {
  _id: string;
  shipmentId: string;
  type: 'status_change' | 'alert' | 'handover' | 'system' | 'manual';
  title: string;
  description: string;
  timestamp: string;
  user?: string;
}

const TimelinePage = () => {
  const [shipments, setShipments] = useState<any[]>([]);
  const [selectedShipment, setSelectedShipment] = useState<string>('');
  const [events, setEvents] = useState<TimelineEvent[]>([]);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const fetchShipments = async () => {
      try {
        const { data } = await axios.get('/api/shipments');
        setShipments(data);
        if (data.length > 0) setSelectedShipment(data[0]._id);
      } catch (err) {
        console.error(err);
      }
    };
    fetchShipments();
  }, []);

  useEffect(() => {
    if (!selectedShipment) return;
    const fetchEvents = async () => {
      try {
        const { data } = await axios.get(`/api/evidence/timeline/${selectedShipment}`);
        // Ensure newest first
        setEvents(data.sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
      } catch (err) {
        console.error(err);
      }
    };
    fetchEvents();
  }, [selectedShipment]);

  const addEvent = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    try {
      await axios.post(`/api/evidence/timeline/${selectedShipment}`, Object.fromEntries(formData));
      setShowModal(false);
      // Refresh
      const { data } = await axios.get(`/api/evidence/timeline/${selectedShipment}`);
      setEvents(data.sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()));
    } catch (err) {
      console.error(err);
    }
  };

  const getEventIcon = (type: string) => {
    switch(type) {
      case 'status_change': return <Truck className="w-5 h-5 text-blue-500" />;
      case 'alert': return <AlertTriangle className="w-5 h-5 text-red-500" />;
      case 'handover': return <User className="w-5 h-5 text-purple-500" />;
      case 'system': return <Info className="w-5 h-5 text-gray-500" />;
      case 'manual': return <CheckCircle className="w-5 h-5 text-green-500" />;
      default: return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const getEventColor = (type: string) => {
    switch(type) {
      case 'status_change': return 'bg-blue-100 border-blue-200';
      case 'alert': return 'bg-red-100 border-red-200';
      case 'handover': return 'bg-purple-100 border-purple-200';
      case 'system': return 'bg-gray-100 border-gray-200';
      case 'manual': return 'bg-green-100 border-green-200';
      default: return 'bg-gray-100 border-gray-200';
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold flex items-center gap-2"><Clock /> Event Timeline</h1>
        <div className="flex gap-4">
          <select 
            value={selectedShipment} 
            onChange={e => setSelectedShipment(e.target.value)}
            className="border rounded p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select Shipment...</option>
            {shipments.map(s => (
              <option key={s._id} value={s._id}>{s.code}</option>
            ))}
          </select>
          <button 
            onClick={() => setShowModal(true)}
            disabled={!selectedShipment}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
          >
            <Plus size={18} /> Add Event
          </button>
        </div>
      </div>

      <div className="relative border-l-2 border-gray-200 ml-3 md:ml-6 mt-8 space-y-8">
        {events.length === 0 ? (
          <div className="ml-8 text-gray-500 py-4">No events found for this shipment.</div>
        ) : (
          events.map((event, index) => (
            <div key={event._id || index} className="relative ml-8">
              <span className={`absolute -left-11 flex items-center justify-center w-8 h-8 rounded-full border-2 bg-white ${getEventColor(event.type).split(' ')[1]}`}>
                {getEventIcon(event.type)}
              </span>
              <div className={`p-4 rounded-lg border shadow-sm ${getEventColor(event.type)} bg-opacity-30`}>
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-bold text-gray-900">{event.title}</h3>
                  <span className="text-xs text-gray-500 bg-white px-2 py-1 rounded shadow-sm border">
                    {new Date(event.timestamp).toLocaleString()}
                  </span>
                </div>
                <p className="text-gray-700 mt-2">{event.description}</p>
                {event.user && (
                  <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                    <User size={12} /> By {event.user}
                  </p>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-lg font-bold">Add Manual Event</h2>
              <button onClick={() => setShowModal(false)}><X className="text-gray-500 hover:text-gray-700" /></button>
            </div>
            <form onSubmit={addEvent} className="p-4 space-y-4">
              <input type="hidden" name="type" value="manual" />
              <div>
                <label className="block text-sm font-medium text-gray-700">Title</label>
                <input name="title" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <textarea name="description" required rows={3} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Timestamp</label>
                <input type="datetime-local" name="timestamp" defaultValue={new Date().toISOString().slice(0, 16)} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
              </div>
              <div className="pt-4 flex justify-end gap-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded text-gray-700 hover:bg-gray-50">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Add Event</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TimelinePage;
