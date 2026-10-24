import { useEffect, useState } from 'react';
import { Activity, Building2, CheckCircle2, KeyRound, LogOut, Mail, Phone, ShieldCheck, UserRound } from 'lucide-react';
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

  return <div className="page-container max-w-[1440px]">
    <header className="profile-page-heading">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-blue-700"><UserRound size={15} /> Account <span className="text-slate-300">/</span> Identity</div>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">My profile</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">Manage your personal information, account security, and access to cold chain operations.</p>
    </header>

    <section className="profile-identity card overflow-hidden">
      <div className="profile-identity-glow" aria-hidden="true" />
      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-2xl font-semibold tracking-wide text-white shadow-inner">{initials}</div>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-xl font-semibold tracking-tight text-white sm:text-2xl">{user?.full_name || 'CHILLNET User'}</h2>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-blue-200/20 bg-blue-400/15 px-3 py-1 text-xs font-medium text-blue-100">{roleName}</span>
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-300"><Building2 size={13} /> {user?.organization_name || 'CHILLNET Logistics'}</span>
          </div>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-300/25 bg-emerald-400/10 px-3 py-2 text-xs font-medium text-emerald-200"><span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_0_3px_rgba(52,211,153,.14)]" /> Active account</span>
      </div>
    </section>

    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(320px,0.9fr)]">
      <section className="card overflow-hidden">
        <div className="border-b border-slate-100 px-6 py-5 sm:px-7">
          <div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><UserRound size={18} /></span><div><h3 className="font-semibold text-slate-900">Personal information</h3><p className="mt-0.5 text-xs text-slate-500">Your details used across the operations workspace.</p></div></div>
        </div>
        <form onSubmit={saveProfile} className="space-y-6 p-6 sm:p-7">
          <div className="grid gap-x-5 gap-y-5 md:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700">Full name<input required value={fullName} onChange={event => setFullName(event.target.value)} className="input mt-2" autoComplete="name" /></label>
            <label className="block text-sm font-medium text-slate-700">Email address<input value={user?.email || ''} readOnly className="input mt-2 bg-slate-50 text-slate-500" autoComplete="email" /><span className="mt-1.5 block text-[11px] font-normal text-slate-400">Email address cannot be changed here.</span></label>
            <label className="block text-sm font-medium text-slate-700">Phone number<input type="tel" value={phone} onChange={event => setPhone(event.target.value)} className="input mt-2" placeholder="Add phone number" autoComplete="tel" /></label>
            <label className="block text-sm font-medium text-slate-700">Organization<input value={user?.organization_name || 'CHILLNET Logistics'} readOnly className="input mt-2 bg-slate-50 text-slate-500" /></label>
          </div>
          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between"><p className="text-xs text-slate-400">Keep your contact details current for shipment coordination.</p><button disabled={saving} className="btn-primary min-w-32">{saving ? 'Saving…' : 'Save changes'}</button></div>
        </form>
      </section>

      <aside className="space-y-5">
        <section className="card p-5 sm:p-6">
          <div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600"><ShieldCheck size={18} /></span><div><h3 className="font-semibold text-slate-900">Account security</h3><p className="mt-0.5 text-xs text-slate-500">Your sign-in and contact details.</p></div></div>
          <div className="mt-5 space-y-4 text-sm"><div className="flex min-w-0 items-center gap-3"><Mail size={16} className="shrink-0 text-slate-400" /><span className="min-w-0 flex-1 truncate text-slate-700">{user?.email}</span><CheckCircle2 size={16} className="shrink-0 text-emerald-600" /></div><div className="flex items-center gap-3"><Phone size={16} className="shrink-0 text-slate-400" /><span className="text-slate-700">{user?.phone || 'Phone number not added'}</span></div><button type="button" className="btn-secondary w-full"><KeyRound size={15} /> Change password</button></div>
        </section>
        <section className="card p-5 sm:p-6">
          <div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700"><Activity size={18} /></span><div><h3 className="font-semibold text-slate-900">Role & permissions</h3><p className="mt-0.5 text-xs text-slate-500">Access assigned to your account.</p></div></div>
          <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50/70 p-4"><p className="text-sm font-semibold text-blue-900">{roleName}</p><p className="mt-1 text-xs leading-5 text-slate-600">Your role controls which shipments and operational tools you can access.</p></div>
          <ul className="mt-4 space-y-3">{permissions.map(permission => <li key={permission} className="flex items-start gap-2.5 text-xs leading-5 text-slate-600"><CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-600" />{permission}</li>)}</ul>
        </section>
      </aside>
    </div>

    <section className="card p-5 sm:p-6">
      <div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600"><Activity size={18} /></span><div><h3 className="font-semibold text-slate-900">Account details</h3><p className="mt-0.5 text-xs text-slate-500">Reference information for this CHILLNET account.</p></div></div>
      <div className="mt-5 grid grid-cols-2 gap-5 border-t border-slate-100 pt-5 text-sm md:grid-cols-4"><div><p className="text-xs text-slate-500">User ID</p><p className="mt-1.5 font-semibold text-slate-800">CHL-USER-{String(user?.id || '').padStart(4, '0')}</p></div><div><p className="text-xs text-slate-500">Joined</p><p className="mt-1.5 font-semibold text-slate-800">{user?.created_at ? new Date(user.created_at).toLocaleDateString() : '—'}</p></div><div><p className="text-xs text-slate-500">Last login</p><p className="mt-1.5 font-semibold text-slate-800">{user?.last_login ? new Date(user.last_login).toLocaleString() : 'Current session'}</p></div><div><p className="text-xs text-slate-500">Account status</p><p className="mt-1.5 inline-flex items-center gap-1.5 font-semibold text-emerald-700"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Active</p></div></div>
    </section>
    <div className="flex justify-end"><button onClick={logout} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-rose-50 hover:text-rose-700"><LogOut size={16} /> Sign out</button></div>
  </div>;
}
