import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowDown, ArrowLeft, ArrowRight, CalendarClock, Check, CircleHelp, MapPin,
  Package, Save, ShieldCheck, Thermometer, Truck,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { createShipment } from '../../services/shipmentService';
import './ShipmentCreatePage.css';

export default function ShipmentCreatePage() {
  const navigate = useNavigate();
  const { register, handleSubmit, getValues, formState: { errors, isSubmitting } } = useForm<any>({
    defaultValues: {
      unit: 'kg', priority: 'medium', temp_min: 2, temp_max: 8, target_temp: 5,
      humidity_min: 30, humidity_max: 60, status: 'created', transport_mode: 'road',
      origin_country: 'India', destination_country: 'India',
    },
  });

  const onSubmit = async (data: any) => {
    try {
      const response = await createShipment({
        ...data,
        category_id: data.category_id ? Number(data.category_id) : null,
        quantity: Number(data.quantity),
        temp_min: Number(data.temp_min),
        temp_max: Number(data.temp_max),
        target_temp: Number(data.target_temp),
        humidity_min: Number(data.humidity_min),
        humidity_max: Number(data.humidity_max),
      });
      toast.success('Shipment created successfully.');
      navigate(`/shipments/${response.shipmentId}`);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Could not create shipment. Please review the details and try again.');
    }
  };

  return (
    <div className="page-container shipment-create-page">
      <div className="shipment-create-topline">
        <button type="button" onClick={() => navigate(-1)} className="shipment-back-button" aria-label="Go back">
          <ArrowLeft size={18} />
        </button>
        <div className="min-w-0">
          <div className="shipment-breadcrumb">SHIPMENTS <span>/</span> NEW RECORD</div>
          <h1>Create shipment</h1>
          <p>Set up the cargo, safe handling range and route for this cold-chain journey.</p>
        </div>
      </div>

      <div className="shipment-create-intro">
        <div className="shipment-create-intro-icon"><Package size={22} /></div>
        <div className="min-w-0 flex-1">
          <strong>Start with the shipment details</strong>
          <p>These details will be used throughout monitoring, alerts and the shipment record.</p>
        </div>
        <span className="shipment-draft-chip"><span /> New shipment</span>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="shipment-create-form">
        <SectionCard number="01" title="Cargo details" description="Identify the product and how it should be handled." icon={Package}>
          <div className="grid grid-cols-1 gap-x-5 gap-y-4 md:grid-cols-2 xl:grid-cols-3">
            <Field label="Shipment ID" hint="Use a unique reference your team recognizes." error={errors.shipment_code}>
              <input {...register('shipment_code', { required: 'Enter a shipment ID.' })} className="input" placeholder="e.g. CHL-10483" />
            </Field>
            <Field label="Product name" error={errors.product_name}>
              <input {...register('product_name', { required: 'Enter a product name.' })} className="input" placeholder="e.g. Temperature-sensitive vaccines" />
            </Field>
            <Field label="Product category">
              <select {...register('category_id')} className="input"><option value="1">Pharmaceutical / Vaccines</option><option value="2">Pharma / Insulin</option><option value="3">Dairy</option><option value="5">Agricultural / Fresh fruit</option><option value="7">Frozen seafood</option><option value="8">Frozen food</option></select>
            </Field>
            <Field label="Quantity" error={errors.quantity}>
              <input type="number" min="0.01" step="0.01" {...register('quantity', { required: 'Enter the cargo quantity.', min: { value: 0.01, message: 'Quantity must be greater than zero.' } })} className="input" placeholder="e.g. 1000" />
            </Field>
            <Field label="Unit">
              <select {...register('unit')} className="input"><option>kg</option><option>units</option><option>cases</option><option>pallets</option></select>
            </Field>
            <Field label="Shipment priority">
              <select {...register('priority')} className="input"><option value="urgent">Urgent</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select>
            </Field>
          </div>
        </SectionCard>

        <SectionCard number="02" title="Safe handling range" description="Set the product limits that monitoring and alerts will use." icon={Thermometer}>
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50/70 px-3.5 py-3 text-sm text-blue-900">
            <CircleHelp className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
            <span>Enter the approved handling limits for this product. The target temperature should stay between the minimum and maximum.</span>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-4 lg:grid-cols-5">
            <Field label="Minimum temperature" suffix="°C" error={errors.temp_min}>
              <input type="number" step="0.1" {...register('temp_min', { required: 'Enter the minimum temperature.' })} className="input" />
            </Field>
            <Field label="Target temperature" suffix="°C" error={errors.target_temp}>
              <input type="number" step="0.1" {...register('target_temp', { required: 'Enter the target temperature.', validate: value => Number(value) >= Number(getValues('temp_min')) && Number(value) <= Number(getValues('temp_max')) || 'Target must be within the safe range.' })} className="input" />
            </Field>
            <Field label="Maximum temperature" suffix="°C" error={errors.temp_max}>
              <input type="number" step="0.1" {...register('temp_max', { required: 'Enter the maximum temperature.', validate: value => Number(value) >= Number(getValues('temp_min')) || 'Maximum must be at least the minimum.' })} className="input" />
            </Field>
            <Field label="Humidity minimum" suffix="%">
              <input type="number" min="0" max="100" step="1" {...register('humidity_min')} className="input" />
            </Field>
            <Field label="Humidity maximum" suffix="%">
              <input type="number" min="0" max="100" step="1" {...register('humidity_max')} className="input" />
            </Field>
          </div>
        </SectionCard>

        <SectionCard number="03" title="Journey route" description="Record where custody begins and where the shipment is headed." icon={MapPin}>
          <div className="shipment-route-grid">
            <LocationFields prefix="origin" label="Origin" register={register} error={errors.origin_city} />
            <div className="shipment-route-connector" aria-hidden="true"><span /><ArrowRight size={17} /><span /></div>
            <LocationFields prefix="destination" label="Destination" register={register} error={errors.destination_city} />
          </div>
        </SectionCard>

        <SectionCard number="04" title="Transport & schedule" description="Choose the transport mode and planned delivery window." icon={Truck}>
          <div className="grid grid-cols-1 gap-x-5 gap-y-4 sm:grid-cols-2 xl:grid-cols-4">
            <Field label="Transport mode"><select {...register('transport_mode')} className="input"><option value="road">Road</option><option value="rail">Rail</option><option value="sea">Sea</option><option value="air">Air</option><option value="multi_modal">Multi-modal</option></select></Field>
            <Field label="Initial status"><select {...register('status')} className="input"><option value="created">Planned</option><option value="loading">Ready for pickup</option><option value="in_transit">In transit</option></select></Field>
            <Field label="Pickup / departure"><input type="datetime-local" {...register('departure_time')} className="input" /></Field>
            <Field label="Expected delivery"><input type="datetime-local" {...register('expected_delivery')} className="input" /></Field>
          </div>
          <div className="mt-5 border-t border-slate-100 pt-5">
            <Field label="Operational notes" hint="Optional handling instructions, carrier references or handover details.">
              <textarea {...register('notes')} rows={3} className="input min-h-24 py-3" placeholder="Add any information the operations team should know..." />
            </Field>
          </div>
        </SectionCard>

        <div className="shipment-form-footer">
          <div className="hidden items-center gap-2 text-xs text-slate-500 sm:flex"><ShieldCheck size={16} className="text-emerald-600" />Shipment details are saved to your workspace.</div>
          <div className="flex items-center justify-end gap-3">
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="btn-primary min-w-44"><Save size={16} />{isSubmitting ? 'Creating shipment…' : 'Create shipment'}</button>
          </div>
        </div>
      </form>
    </div>
  );
}

function SectionCard({ number, title, description, icon: Icon, children }: { number: string; title: string; description: string; icon: React.ComponentType<{ className?: string; size?: number }>; children: React.ReactNode }) {
  return (
    <section className="shipment-form-section">
      <div className="shipment-section-heading">
        <span className="shipment-section-number">{number}</span>
        <span className="shipment-section-icon"><Icon size={19} /></span>
        <div className="min-w-0"><h2>{title}</h2><p>{description}</p></div>
        {number === '04' && <CalendarClock className="ml-auto hidden h-5 w-5 text-slate-300 sm:block" />}
      </div>
      <div className="shipment-section-content">{children}</div>
    </section>
  );
}

function Field({ label, hint, error, suffix, children }: { label: string; hint?: string; error?: { message?: string }; suffix?: string; children: React.ReactNode }) {
  return (
    <div className="shipment-field-wrap">
      <label className="shipment-field-label">{label}{suffix && <span>{suffix}</span>}{children}</label>
      {hint && <p className="shipment-field-hint">{hint}</p>}
      {error && <p className="shipment-field-error" role="alert">{error.message || 'This field is required.'}</p>}
    </div>
  );
}

function LocationFields({ prefix, label, register, error }: { prefix: 'origin' | 'destination'; label: string; register: any; error?: { message?: string } }) {
  const isOrigin = prefix === 'origin';
  const types = isOrigin ? ['Farm', 'Supplier', 'Warehouse', 'Cold Storage', 'Port', 'Airport', 'Factory'] : ['Warehouse', 'Hospital', 'Retailer', 'Receiver', 'Cold Storage', 'Port', 'Airport'];
  return (
    <div className={`shipment-location-card ${isOrigin ? 'is-origin' : 'is-destination'}`}>
      <div className="shipment-location-heading"><span className="shipment-location-pin"><MapPin size={16} /></span><div><span>{isOrigin ? 'PICKUP POINT' : 'DELIVERY POINT'}</span><h3>{label}</h3></div><span className="shipment-location-step">{isOrigin ? '01' : '02'}</span></div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-3">
        <Field label="Facility name"><input {...register(`${prefix}_name`)} className="input" placeholder={isOrigin ? 'Supplier or warehouse' : 'Receiver or facility'} /></Field>
        <Field label="Facility type"><select {...register(`${prefix}_type`)} className="input">{types.map(type => <option key={type}>{type}</option>)}</select></Field>
        <Field label="City" error={error}>
          <input {...register(`${prefix}_city`, { required: 'Enter a city.' })} className="input" placeholder={isOrigin ? 'e.g. Mumbai' : 'e.g. Pune'} />
        </Field>
        <Field label="State / province"><input {...register(`${prefix}_state`)} className="input" placeholder="e.g. Maharashtra" /></Field>
        <Field label="Country"><input {...register(`${prefix}_country`)} className="input" /></Field>
        <Field label="Address"><input {...register(`${prefix}_address`)} className="input" placeholder="Street, area or facility address" /></Field>
      </div>
      <details className="shipment-coordinates">
        <summary><MapPin size={13} /> Add map coordinates <ArrowDown size={13} /></summary>
        <div className="grid grid-cols-2 gap-3 pt-3">
          <Field label="Latitude"><input type="number" step="any" {...register(`${prefix}_latitude`)} className="input" placeholder="19.0760" /></Field>
          <Field label="Longitude"><input type="number" step="any" {...register(`${prefix}_longitude`)} className="input" placeholder="72.8777" /></Field>
        </div>
      </details>
    </div>
  );
}
