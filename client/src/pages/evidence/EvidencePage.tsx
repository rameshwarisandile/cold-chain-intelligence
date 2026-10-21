import React, { useState, useEffect, useMemo } from 'react';
import {
  ShieldCheck, FileText, Image as ImageIcon, Signature, Barcode, FileSpreadsheet, MapPinned, Download,
  MapPin, Thermometer, DoorOpen, Cpu, CheckCircle, Plus, X, Search,
  Clock, Camera, FileCheck,
} from 'lucide-react';
import api from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';
import { mockEvidence, mockShipments, getFilteredDataForRole } from '../../data/mockData';
import { PageHeader } from '../../components/common/PageHeader';
import toast from 'react-hot-toast';

type EvidenceType =
  | 'photo' | 'document' | 'signature' | 'temperature_log' | 'gps_track'
  | 'door_log' | 'reefer_log' | 'action_proof' | 'note' | string;

interface EvidenceItem {
  id?: number;
  _id?: string;
  shipment_id?: number;
  evidence_code?: string;
  title?: string;
  description: string;
  type?: EvidenceType;
  evidence_type?: EvidenceType;
  url?: string;
  file_name?: string;
  file_path?: string;
  file_type?: string;
  verified?: boolean;
  is_verified?: boolean;
  source?: string;
  recorded_at?: string;
  createdAt?: string;
  system_generated?: boolean;
}

const typeMeta: Record<EvidenceType, { icon: React.ReactNode; label: string; color: string }> = {
  photo: { icon: <ImageIcon size={20} />, label: 'Photo', color: 'bg-pink-100 text-pink-600' },
  document: { icon: <FileText size={20} />, label: 'Document', color: 'bg-blue-100 text-blue-600' },
  signature: { icon: <Signature size={20} />, label: 'Signature', color: 'bg-purple-100 text-purple-600' },
  temperature_log: { icon: <Thermometer size={20} />, label: 'Temperature Log', color: 'bg-red-100 text-red-600' },
  humidity_log: { icon: <Thermometer size={20} />, label: 'Humidity Log', color: 'bg-cyan-100 text-cyan-600' },
  gps_track: { icon: <MapPin size={20} />, label: 'GPS Track', color: 'bg-green-100 text-green-600' },
  door_log: { icon: <DoorOpen size={20} />, label: 'Door Log', color: 'bg-amber-100 text-amber-600' },
  reefer_log: { icon: <Cpu size={20} />, label: 'Reefer Log', color: 'bg-cyan-100 text-cyan-600' },
  action_proof: { icon: <FileCheck size={20} />, label: 'Action Proof', color: 'bg-indigo-100 text-indigo-600' },
  note: { icon: <FileText size={20} />, label: 'Note', color: 'bg-slate-100 text-slate-600' },
};

const getType = (e: EvidenceItem): EvidenceType => e.type || e.evidence_type || 'document';
const isSystemSource = (e: EvidenceItem) => {
  const s = (e.source || '').toLowerCase();
  return e.system_generated || s === 'system' || s === 'iot sensor' || s === 'telematics';
};

const normalizeEvidence = (item: any): EvidenceItem => ({
  ...item,
  type: item.type || item.evidence_type || 'document',
  url: item.url || item.file_path || undefined,
  file_path: item.file_path || undefined,
  file_name: item.file_name || undefined,
  file_type: item.file_type || undefined,
  verified: item.verified ?? item.is_verified,
  description: item.description || 'Evidence attachment',
  recorded_at: item.recorded_at || item.created_at,
});

function EvidenceAttachment({ item }: { item: EvidenceItem }) {
  const [preview, setPreview] = useState('');
  const [textPreview, setTextPreview] = useState('');
  const path = item.file_path || item.url || '';
  const imageFile = Boolean(item.file_type?.startsWith('image/') || /\.(png|jpe?g)$/i.test(item.file_name || ''));
  useEffect(() => {
    let objectUrl = '';
    if (path.startsWith('blob:') && imageFile) {
      setPreview(path);
    } else if (path.startsWith('/evidence/files/') && imageFile) {
      api.get(path, { responseType: 'blob' }).then(response => {
        objectUrl = URL.createObjectURL(response.data);
        setPreview(objectUrl);
      }).catch(() => setPreview(''));
    }
    return () => { if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [path, imageFile]);

  useEffect(() => {
    if (!path.startsWith('/evidence/files/') || imageFile || !/\.(csv|gpx)$/i.test(item.file_name || '')) return;
    api.get(path, { responseType: 'text' }).then(response => setTextPreview(String(response.data).split('\n').slice(0, 6).join('\n'))).catch(() => setTextPreview(''));
  }, [path, imageFile, item.file_name]);

  const download = async () => {
    try {
      if (!path.startsWith('/evidence/files/')) {
        if (path.startsWith('blob:')) {
          const anchor = document.createElement('a'); anchor.href = path; anchor.download = item.file_name || 'evidence-file'; anchor.click();
        } else if (path) window.open(path, '_blank', 'noopener,noreferrer');
        return;
      }
      const response = await api.get(path, { responseType: 'blob' });
      const objectUrl = URL.createObjectURL(response.data);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = item.file_name || 'evidence-file';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch { toast.error('Unable to open this evidence attachment.'); }
  };

  if (!path && !item.file_name) return null;
  const extension = item.file_name?.split('.').pop()?.toUpperCase() || item.file_type?.split('/').pop()?.toUpperCase() || 'FILE';
  return <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 overflow-hidden">
    {imageFile && preview && <img src={preview} alt={item.file_name || 'Evidence image'} className="w-full h-36 object-cover bg-white" />}
    {textPreview && <pre className="max-h-24 overflow-hidden border-b border-slate-200 bg-white p-2 text-[10px] leading-4 text-slate-600">{textPreview}</pre>}
    <div className="flex items-center gap-2 p-2.5 min-w-0">
      <span className="shrink-0 text-cold-700">{imageFile ? <ImageIcon size={17}/> : extension === 'GPX' ? <MapPinned size={17}/> : <FileSpreadsheet size={17}/>}</span>
      <span className="min-w-0 flex-1"><span className="block truncate text-xs font-medium text-slate-700">{item.file_name || 'Evidence attachment'}</span><span className="text-[10px] text-slate-400">{extension} file</span></span>
      <button type="button" onClick={download} className="shrink-0 rounded-md p-1.5 text-cold-700 hover:bg-cold-100" title="Open or download attachment"><Download size={15}/></button>
    </div>
  </div>;
}

const EvidencePage = () => {
  const { user } = useAuth();
  const [shipments, setShipments] = useState<any[]>(mockShipments);
  const [selectedShipment, setSelectedShipment] = useState<string>('');
  const [evidenceList, setEvidenceList] = useState<EvidenceItem[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [view, setView] = useState<'grid' | 'timeline'>('grid');
  const [search, setSearch] = useState('');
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
    setLoading(true);
    api.get(`/evidence/chain/${selectedShipment}`)
      .then(res => {
        const data = res.data?.data;
        if (Array.isArray(data) && data.length) {
          setEvidenceList(data.map(normalizeEvidence));
        } else {
          const mock = mockEvidence.filter(e => String(e.shipment_id) === String(selectedShipment));
          setEvidenceList(mock.length ? mock : mockEvidence);
        }
      })
      .catch(() => {
        const mock = mockEvidence.filter(e => String(e.shipment_id) === String(selectedShipment));
        setEvidenceList(mock.length ? mock : mockEvidence);
      })
      .finally(() => setLoading(false));
  }, [selectedShipment]);

  const verifyEvidence = async (id: string | number) => {
    try {
      await api.patch(`/evidence/${id}/verify`);
      setEvidenceList(prev => prev.map(e => (String(e.id || e._id) === String(id) ? { ...e, verified: true, is_verified: true } : e)));
      toast.success('Evidence verified.');
    } catch {
      setEvidenceList(prev => prev.map(e => (String(e.id || e._id) === String(id) ? { ...e, verified: true, is_verified: true } : e)));
      toast.success('Evidence verified (demo).');
    }
  };

  const addEvidence = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.set('shipment_id', selectedShipment);
    formData.set('evidence_type', String(formData.get('type') || 'document'));
    formData.delete('type');
    formData.set('file_url', String(formData.get('file_url') || ''));
    try {
      await api.post('/evidence', formData);
      toast.success('Evidence added.');
      setShowModal(false);
      const res = await api.get(`/evidence/chain/${selectedShipment}`);
      if (Array.isArray(res.data?.data)) setEvidenceList(res.data.data.map(normalizeEvidence));
    } catch {
      const selectedFile = formData.get('file') as File | null;
      const localFilePath = selectedFile?.size ? URL.createObjectURL(selectedFile) : '';
      const newItem: EvidenceItem = {
        id: Date.now(),
        evidence_type: String(formData.get('type')),
        title: String(formData.get('title')),
        description: String(formData.get('description')),
        source: user?.full_name || 'Manual',
        is_verified: false,
        recorded_at: new Date().toISOString(),
        file_name: selectedFile?.name || '',
        file_type: selectedFile?.type || undefined,
        file_path: localFilePath || undefined,
        url: localFilePath || String(formData.get('file_url') || ''),
      };
      setEvidenceList(prev => [newItem, ...prev]);
      setShowModal(false);
      toast.success('Evidence added (demo).');
    }
  };

  // Role-based: Insurance/QC see all; others see relevant (filtered by shipment above already)
  const filtered = useMemo(() => {
    return evidenceList.filter(e =>
      !search ||
      (e.title || e.evidence_code || '').toLowerCase().includes(search.toLowerCase()) ||
      e.description.toLowerCase().includes(search.toLowerCase())
    );
  }, [evidenceList, search]);

  const stats = useMemo(() => ({
    total: evidenceList.length,
    verified: evidenceList.filter(e => e.verified || e.is_verified).length,
    unverified: evidenceList.filter(e => !(e.verified || e.is_verified)).length,
    system: evidenceList.filter(isSystemSource).length,
  }), [evidenceList]);

  const sortedByTime = useMemo(
    () => [...filtered].sort((a, b) => new Date(b.recorded_at || b.createdAt || 0).getTime() - new Date(a.recorded_at || a.createdAt || 0).getTime()),
    [filtered]
  );

  return (
    <div className="page-container">
      <PageHeader
        title="Chain of Evidence"
        subtitle="Immutable, verifiable evidence trail for every cold-chain shipment — from source to destination."
        icon={ShieldCheck}
        actions={
          <div className="flex items-center gap-2">
            <select
              value={selectedShipment}
              onChange={e => setSelectedShipment(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-cold-200 focus:border-cold-400 min-w-[200px]"
            >
              <option value="">Select shipment...</option>
              {shipments.map(s => (
                <option key={s.id} value={s.id}>{s.shipment_code}</option>
              ))}
            </select>
            <button onClick={() => setShowModal(true)} disabled={!selectedShipment}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50 transition-colors font-medium">
              <Plus size={18} /> Add Evidence
            </button>
          </div>
        }
      />

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card p-5 border-l-4 border-slate-500">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase mb-2"><FileText size={14} /> Total Evidence</div>
          <div className="text-3xl font-bold text-slate-900">{stats.total}</div>
        </div>
        <div className="card p-5 border-l-4 border-green-500">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase mb-2"><CheckCircle size={14} /> Verified</div>
          <div className="text-3xl font-bold text-green-600">{stats.verified}</div>
        </div>
        <div className="card p-5 border-l-4 border-red-500">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase mb-2"><Clock size={14} /> Unverified</div>
          <div className="text-3xl font-bold text-red-600">{stats.unverified}</div>
        </div>
        <div className="card p-5 border-l-4 border-blue-500">
          <div className="flex items-center gap-2 text-slate-500 text-xs font-semibold uppercase mb-2"><Cpu size={14} /> System Generated</div>
          <div className="text-3xl font-bold text-blue-600">{stats.system}</div>
        </div>
      </div>

      {/* View toggle + search */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search evidence..."
            className="pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm w-full focus:outline-none focus:ring-2 focus:ring-cold-200 focus:border-cold-400" />
        </div>
        <div className="flex bg-slate-100 rounded-lg p-1">
          <button onClick={() => setView('grid')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${view === 'grid' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
            Grid
          </button>
          <button onClick={() => setView('timeline')} className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${view === 'timeline' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
            Timeline
          </button>
        </div>
      </div>

      {/* Grid view */}
      {view === 'grid' && (
        loading ? (
          <div className="card p-12 text-center text-slate-500">Loading evidence...</div>
        ) : filtered.length === 0 ? (
          <div className="card p-12 text-center">
            <FileText className="w-12 h-12 mx-auto mb-3 text-slate-300" />
            <h3 className="text-lg font-semibold text-slate-700">No evidence found</h3>
            <p className="text-sm text-slate-500 mt-1">Add evidence or adjust your search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map(item => {
              const meta = typeMeta[getType(item)] || typeMeta.document;
              const verified = item.verified || item.is_verified;
              const isSystem = isSystemSource(item);
              return (
                <div key={item.id || item._id || item.evidence_code} className="card p-4 flex flex-col group">
                  <div className="flex items-start justify-between mb-3">
                    <div className={`p-2.5 rounded-xl ${meta.color}`}>{meta.icon}</div>
                    {verified ? (
                      <span className="badge-green flex items-center gap-1"><CheckCircle size={12} /> Verified</span>
                    ) : (
                      <span className="badge-red flex items-center gap-1"><Clock size={12} /> Unverified</span>
                    )}
                  </div>
                  <h4 className="font-semibold text-slate-900 text-sm leading-tight">{item.title || item.evidence_code || meta.label}</h4>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2 flex-1">{item.description}</p>
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-3">
                    <span className="bg-slate-100 px-1.5 py-0.5 rounded">{meta.label}</span>
                    {isSystem ? (
                      <span className="badge-blue">System</span>
                    ) : (
                      <span className="badge-gray">{item.source || 'Manual'}</span>
                    )}
                  </div>
                  <div className="text-xs text-slate-400 mt-1.5 flex items-center gap-1">
                    <Clock size={11} /> {item.recorded_at ? new Date(item.recorded_at).toLocaleString() : 'N/A'}
                  </div>
                  <EvidenceAttachment item={item} />
                  <div className="flex gap-2 mt-3 pt-3 border-t border-slate-100 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100 transition-opacity">
                    {!verified && (
                      <button onClick={() => verifyEvidence(item.id || item._id || '')}
                        className="flex-1 text-xs bg-green-50 hover:bg-green-100 text-green-700 font-medium py-1.5 rounded-lg flex items-center justify-center gap-1">
                        <CheckCircle size={12} /> Verify
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}

      {/* Timeline view */}
      {view === 'timeline' && (
        <div className="card p-6">
          <h3 className="font-semibold text-slate-800 mb-4">Evidence Chain (Chronological)</h3>
          {sortedByTime.length === 0 ? (
            <div className="text-center text-slate-500 py-8">No evidence recorded.</div>
          ) : (
            <div className="relative border-l-2 border-slate-200 ml-3 space-y-5">
              {sortedByTime.map((item, i) => {
                const meta = typeMeta[getType(item)] || typeMeta.document;
                const verified = item.verified || item.is_verified;
                return (
                  <div key={item.id || item._id || i} className="relative ml-6">
                    <span className={`absolute -left-[34px] flex items-center justify-center w-8 h-8 rounded-full border-2 bg-white ${meta.color}`}>
                      {meta.icon}
                    </span>
                    <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/50">
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <div>
                          <h4 className="font-semibold text-slate-900">{item.title || item.evidence_code || meta.label}</h4>
                          <p className="text-sm text-slate-600 mt-0.5">{item.description}</p>
                        </div>
                        {verified ? (
                          <span className="badge-green shrink-0"><CheckCircle size={12} /> Verified</span>
                        ) : (
                          <button onClick={() => verifyEvidence(item.id || item._id || '')}
                            className="text-xs bg-green-50 hover:bg-green-100 text-green-700 font-medium px-2 py-1 rounded shrink-0">Verify</button>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
                        <span className="bg-slate-100 px-1.5 py-0.5 rounded">{meta.label}</span>
                        <span>{item.source || 'Manual'}</span>
                        <span className="flex items-center gap-1"><Clock size={11} /> {item.recorded_at ? new Date(item.recorded_at).toLocaleString() : 'N/A'}</span>
                      </div>
                      <EvidenceAttachment item={item} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Add Evidence modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-lg font-bold">Add Evidence</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
            </div>
            <form onSubmit={addEvidence} className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700">Title</label>
                <input name="title" required className="input mt-1" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Description</label>
                <textarea name="description" required rows={3} className="input mt-1"></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Type</label>
                <select name="type" required className="input mt-1">
                  <option value="photo">Photo</option>
                  <option value="document">Document</option>
                  <option value="signature">Signature</option>
                  <option value="temperature_log">Temperature Log</option>
                  <option value="gps_track">GPS Track</option>
                  <option value="humidity_log">Humidity Log</option>
                  <option value="door_log">Door Log</option>
                  <option value="reefer_log">Reefer Log</option>
                  <option value="action_proof">Action Proof</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">Attach a file (PNG, JPG, CSV, GPX; up to 10 MB)</label>
                <input name="file" type="file" accept=".png,.jpg,.jpeg,.csv,.gpx,image/png,image/jpeg,text/csv,application/gpx+xml" className="input mt-1" onChange={event => {
                  const file = event.currentTarget.files?.[0];
                  const kind = file?.name.split('.').pop()?.toLowerCase();
                  const typeSelect = event.currentTarget.form?.elements.namedItem('type') as HTMLSelectElement | null;
                  if (typeSelect && ['png', 'jpg', 'jpeg'].includes(kind || '')) typeSelect.value = 'photo';
                  else if (typeSelect && kind === 'gpx') typeSelect.value = 'gps_track';
                  else if (typeSelect && kind === 'csv') typeSelect.value = 'temperature_log';
                }} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700">External attachment URL (Optional)</label>
                <input name="file_url" type="url" className="input mt-1" />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
                <button type="submit" className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium">Add Evidence</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EvidencePage;
