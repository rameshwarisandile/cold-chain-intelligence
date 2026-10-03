import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, ArrowLeft, MapPin, Thermometer, Truck, CalendarClock } from 'lucide-react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { createShipment } from '../../services/shipmentService';

export default function ShipmentCreatePage() {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm<any>({ defaultValues: { unit: 'kg', priority: 'medium', temp_min: 2, temp_max: 8, target_temp: 5, humidity_min: 30, humidity_max: 60, status: 'created', transport_mode: 'road' } });

  const onSubmit = async (data: any) => {
    try {
      const response = await createShipment({ ...data, category_id: data.category_id ? Number(data.category_id) : null, quantity: Number(data.quantity), temp_min: Number(data.temp_min), temp_max: Number(data.temp_max), humidity_min: Number(data.humidity_min), humidity_max: Number(data.humidity_max) });
      toast.success('Shipment created successfully!');
      navigate(`/shipments/${response.shipmentId}`);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to create shipment');
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-100 rounded-full"><ArrowLeft size={20} /></button>
        <div><h1 className="text-2xl font-bold text-slate-900">Create shipment</h1><p className="text-sm text-slate-500 mt-1">Set the handling limits first. These values drive monitoring and anomaly detection.</p></div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <section className="card p-6"><div className="flex items-center gap-2 mb-5"><Truck size={18} className="text-cold-700" /><h2 className="font-semibold">Shipment information</h2></div><div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Field label="Shipment ID" error={errors.shipment_code}><input {...register('shipment_code', { required: 'Shipment ID is required' })} className="input" placeholder="CHL-10483" /></Field>
          <Field label="Product name" error={errors.product_name}><input {...register('product_name', { required: 'Product name is required' })} className="input" placeholder="Vaccines" /></Field>
          <Field label="Category"><select {...register('category_id')} className="input"><option value="1">Pharmaceutical / Vaccines</option><option value="2">Pharma / Insulin</option><option value="3">Dairy</option><option value="5">Agricultural / Fresh fruit</option><option value="7">Frozen seafood</option><option value="8">Frozen food</option></select></Field>
          <Field label="Quantity" error={errors.quantity}><input type="number" min="0.01" step="0.01" {...register('quantity', { required: 'Quantity is required', min: 0.01 })} className="input" placeholder="1000" /></Field>
          <Field label="Unit"><select {...register('unit')} className="input"><option>kg</option><option>units</option><option>cases</option><option>pallets</option></select></Field>
          <Field label="Priority"><select {...register('priority')} className="input"><option value="urgent">Urgent</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select></Field>
        </div></section>

        <section className="card p-6"><div className="flex items-center gap-2 mb-5"><Thermometer size={18} className="text-cold-700" /><div><h2 className="font-semibold">Temperature and humidity requirements</h2><p className="text-xs text-slate-500">These limits are stored with the shipment and used by monitoring.</p></div></div><div className="grid grid-cols-2 md:grid-cols-5 gap-5">
          <Field label="Minimum °C"><input type="number" step="0.1" {...register('temp_min', { required: true })} className="input" /></Field><Field label="Target °C"><input type="number" step="0.1" {...register('target_temp')} className="input" /></Field><Field label="Maximum °C"><input type="number" step="0.1" {...register('temp_max', { required: true })} className="input" /></Field><Field label="Humidity min %"><input type="number" step="1" {...register('humidity_min')} className="input" /></Field><Field label="Humidity max %"><input type="number" step="1" {...register('humidity_max')} className="input" /></Field>
        </div></section>

        <section className="card p-6"><div className="flex items-center gap-2 mb-5"><MapPin size={18} className="text-cold-700" /><h2 className="font-semibold">Origin and destination</h2></div><div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <LocationFields prefix="origin" label="Origin" register={register} />
          <LocationFields prefix="destination" label="Destination" register={register} />
        </div></section>

        <section className="card p-6"><div className="flex items-center gap-2 mb-5"><CalendarClock size={18} className="text-cold-700" /><h2 className="font-semibold">Transport and schedule</h2></div><div className="grid grid-cols-1 md:grid-cols-4 gap-5">
          <Field label="Transport mode"><select {...register('transport_mode')} className="input"><option value="road">Road</option><option value="rail">Rail</option><option value="sea">Sea</option><option value="air">Air</option><option value="multi_modal">Multi-modal</option></select></Field>
          <Field label="Status"><select {...register('status')} className="input"><option value="created">Planned</option><option value="loading">Ready for pickup</option><option value="in_transit">In transit</option></select></Field>
          <Field label="Pickup / departure"><input type="datetime-local" {...register('departure_time')} className="input" /></Field>
          <Field label="Expected delivery"><input type="datetime-local" {...register('expected_delivery')} className="input" /></Field>
        </div><div className="mt-5"><label className="block text-sm font-medium text-slate-700 mb-1">Operational notes</label><textarea {...register('notes')} rows={3} className="input" placeholder="Handling instructions, handover notes, or carrier reference" /></div></section>
          
          <div className="flex justify-end pt-2 gap-3">
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary flex items-center gap-2"><Save size={16} /> Create Shipment</button>
          </div>
      </form>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: { message?: string }; children: React.ReactNode }) {
  return <div><label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>{children}{error && <p className="text-xs text-red-600 mt-1">{error.message || 'Required'}</p>}</div>;
}

function LocationFields({ prefix, label, register }: { prefix: 'origin' | 'destination'; label: string; register: any }) {
  const types = prefix === 'origin' ? ['Farm', 'Supplier', 'Warehouse', 'Cold Storage', 'Port', 'Airport', 'Factory'] : ['Warehouse', 'Hospital', 'Retailer', 'Receiver', 'Cold Storage', 'Port', 'Airport'];
  return <div className="border border-slate-200 p-4 rounded-lg"><h3 className="font-medium text-slate-800 mb-4">{label}</h3><div className="grid grid-cols-2 gap-4"><Field label="Name"><input {...register(`${prefix}_name`)} className="input" /></Field><Field label="Type"><select {...register(`${prefix}_type`)} className="input">{types.map(type => <option key={type}>{type}</option>)}</select></Field><Field label="City"><input {...register(`${prefix}_city`, { required: true })} className="input" placeholder={prefix === 'origin' ? 'Mumbai' : 'Pune'} /></Field><Field label="State"><input {...register(`${prefix}_state`)} className="input" /></Field><Field label="Country"><input {...register(`${prefix}_country`)} className="input" defaultValue="India" /></Field><Field label="Latitude"><input type="number" step="any" {...register(`${prefix}_latitude`)} className="input" /></Field><Field label="Longitude"><input type="number" step="any" {...register(`${prefix}_longitude`)} className="input" /></Field><div className="col-span-2"><Field label="Address"><input {...register(`${prefix}_address`)} className="input" /></Field></div></div></div>;
}
