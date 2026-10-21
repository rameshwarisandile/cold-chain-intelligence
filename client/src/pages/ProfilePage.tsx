import { useEffect, useState } from 'react';
import { Activity, CheckCircle2, KeyRound, LogOut, Mail, Phone, ShieldCheck, UserRound } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import * as authService from '../services/authService';

const rolePermissions: Record<string, string[]> = {
  Admin: ['Full platform administration', 'Manage users and roles', 'View and manage all shipments', 'Configure alerts, AI and reports'],
  'Logistics Manager': ['View all shipments', 'Create and manage shipments', 'Live tracking and monitoring', 'Manage incidents and rescue actions', 'View evidence and reports', 'Analytics and dashboards'],
  'Fleet Manager': ['Manage vehicles and drivers', 'Monitor road shipments', 'View route and GPS telemetry', 'Manage fleet alerts'],
  Driver: ['View assigned shipments', 'Update shipment status', 'Complete rescue actions', 'Confirm handovers'],
  'Warehouse Manager': ['Manage incoming and outgoing shipments', 'Record handovers', 'Upload evidence', 'View monitoring data'],
  Supplier: ['View own shipments', 'View shipment condition', 'Track delivery progress'],
  Receiver: ['View incoming shipments', 'Confirm delivery handover', 'View shipment evidence'],
};

export default function ProfilePage() {
  const { user, logout, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => { setFullName(user?.full_name || ''); setPhone(user?.phone || ''); }, [user]);

  const saveProfile = async (event: React.FormEvent) => {
    event.preventDefault(); setSaving(true);
    try { await authService.updateProfile({ full_name: fullName.trim(), phone: phone || undefined }); await refreshProfile(); toast.success('Profile updated successfully'); }
    catch (error: any) { toast.error(error?.response?.data?.message || 'Unable to update profile'); }
    finally { setSaving(false); }
  };

  const roleName = user?.role_name || 'User';
  const permissions = user?.permissions?.length ? user.permissions : rolePermissions[roleName] || [];
  const initials = (user?.full_name || 'User').split(' ').map(name => name[0]).join('').slice(0, 2).toUpperCase();

  return <div className="page-container max-w-6xl">
    <div><p className="text-xs font-semibold tracking-widest uppercase text-cold-700">Account / Identity</p><h1 className="text-3xl font-bold text-slate-900 mt-1">My Profile</h1><p className="text-slate-500 mt-1">Manage your personal information, role access and account security.</p></div>
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
      <section className="xl:col-span-2 card overflow-hidden"><div className="flex flex-col items-center gap-5 border-b border-slate-100 bg-slate-50 p-6 sm:flex-row sm:items-start"><div className="flex h-20 w-20 items-center justify-center rounded-full border border-slate-200 bg-white text-2xl font-semibold text-slate-700">{initials}</div><div className="text-center sm:text-left"><h2 className="text-xl font-semibold text-slate-900">{user?.full_name || 'CHILLNET User'}</h2><p className="mt-1 text-sm font-medium text-cold-800">{roleName}</p><p className="mt-2 text-sm text-slate-600">{user?.organization_name || 'CHILLNET Logistics'}</p></div><div className="sm:ml-auto flex items-center gap-2 rounded-md border border-emerald-200 bg-white px-3 py-2 text-xs font-medium text-emerald-700"><CheckCircle2 size={14} /> Active account</div></div>
        <form onSubmit={saveProfile} className="p-6 space-y-5"><div className="flex items-center gap-2 border-b border-slate-200 pb-3"><UserRound size={18} className="text-cold-700" /><h3 className="font-semibold">Personal information</h3></div><div className="grid md:grid-cols-2 gap-5"><label className="block text-sm font-medium text-slate-700">Full name<input required value={fullName} onChange={event => setFullName(event.target.value)} className="input mt-1" /></label><label className="block text-sm font-medium text-slate-700">Email address<input value={user?.email || ''} readOnly className="input mt-1 bg-slate-50" /></label><label className="block text-sm font-medium text-slate-700">Phone number<input value={phone} onChange={event => setPhone(event.target.value)} className="input mt-1" placeholder="Add phone number" /></label><label className="block text-sm font-medium text-slate-700">Organization<input value={user?.organization_name || 'CHILLNET Logistics'} readOnly className="input mt-1 bg-slate-50" /></label></div><div className="flex justify-end"><button disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save changes'}</button></div></form>
      </section>
      <div className="space-y-5"><section className="card p-6"><div className="flex items-center gap-2"><ShieldCheck size={18} className="text-cold-700" /><h3 className="font-semibold">Account security</h3></div><div className="space-y-4 mt-5 text-sm"><div className="flex items-center gap-3"><Mail size={16} className="text-slate-400" /><span className="flex-1 truncate">{user?.email}</span><CheckCircle2 size={15} className="text-emerald-600" /></div><div className="flex items-center gap-3"><Phone size={16} className="text-slate-400" /><span className="flex-1">{user?.phone || 'Not added'}</span></div><button type="button" className="btn-secondary w-full flex items-center justify-center gap-2"><KeyRound size={15} /> Change password</button></div></section><section className="card p-6"><h3 className="font-semibold">Role & permissions</h3><div className="mt-4 bg-cold-50 border border-cold-100 rounded-lg p-4"><p className="font-semibold text-cold-900">{roleName}</p><p className="text-xs text-slate-600 mt-1">Your access is controlled by your assigned role.</p></div><ul className="mt-4 space-y-3">{permissions.map(permission => <li key={permission} className="text-sm flex gap-2"><CheckCircle2 size={15} className="text-emerald-600 shrink-0 mt-0.5" />{permission}</li>)}</ul></section></div>
    </div>
    <section className="card p-6"><div className="flex items-center gap-2"><Activity size={18} className="text-cold-700" /><h3 className="font-semibold">Account details</h3></div><div className="grid grid-cols-2 md:grid-cols-4 gap-5 mt-5 text-sm"><div><p className="text-slate-500">User ID</p><p className="font-semibold mt-1">CHL-USER-{String(user?.id || '').padStart(4, '0')}</p></div><div><p className="text-slate-500">Joined</p><p className="font-semibold mt-1">{user?.created_at ? new Date(user.created_at).toLocaleDateString() : '—'}</p></div><div><p className="text-slate-500">Last login</p><p className="font-semibold mt-1">{user?.last_login ? new Date(user.last_login).toLocaleString() : 'Current session'}</p></div><div><p className="text-slate-500">Account status</p><p className="font-semibold text-emerald-600 mt-1">Active</p></div></div></section>
    <button onClick={logout} className="w-full md:w-auto border border-red-200 text-red-700 hover:bg-red-50 font-medium px-5 py-2.5 rounded-lg inline-flex items-center justify-center gap-2"><LogOut size={16} /> Logout</button>
  </div>;
}
