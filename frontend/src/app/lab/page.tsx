'use client';
import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetcher } from '../../lib/api';
import api from '../../lib/api';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { FlaskConical, Upload, Download, X } from 'lucide-react';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const STEPS = ['ORDERED','SAMPLE_COLLECTED','PROCESSING','COMPLETED'];

export default function LabPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const [uploadModal, setUploadModal] = useState<any>(null);
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey:['lab',statusFilter], queryFn:()=>fetcher(`/lab?status=${statusFilter}&limit=30`), refetchInterval:20000 });
  const statusMut = useMutation({ mutationFn:({id,status}:any)=>api.patch(`/lab/${id}/status`,{status}), onSuccess:()=>{ toast.success('Updated'); qc.invalidateQueries({queryKey:['lab']}); } });

  const downloadPdf = async (id:string, name:string) => {
    try {
      const res = await api.get(`/lab/${id}/pdf`,{responseType:'blob'});
      const url = URL.createObjectURL(new Blob([res.data],{type:'application/pdf'}));
      const a = document.createElement('a'); a.href=url; a.download=`${name.replace(/\s+/g,'_')}.pdf`; a.click();
    } catch { toast.error('Download failed'); }
  };

  const tests = data?.tests || [];
  const stats = STEPS.reduce((acc:any,s) => { acc[s] = tests.filter((t:any)=>t.status===s).length; return acc; },{});

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="grid grid-cols-4 gap-3">
        {STEPS.map(s => (
          <button key={s} onClick={()=>setStatusFilter(statusFilter===s?'':s)} className={`card-hover text-center py-3 ${statusFilter===s?'ring-2 ring-primary':''}`}>
            <p className={`text-xl font-bold ${s==='COMPLETED'?'text-green-600':s==='PROCESSING'?'text-purple-600':s==='SAMPLE_COLLECTED'?'text-blue-600':'text-amber-600'}`}>{stats[s]||0}</p>
            <p className="text-xs text-slate-500 mt-0.5">{s.replace('_',' ')}</p>
          </button>
        ))}
      </div>
      <div className="card p-0">
        <div className="overflow-x-auto">
          <table className="hms-table">
            <thead><tr><th>Test</th><th>Patient</th><th>Ordered</th><th>Status</th><th>Progress</th><th>Actions</th></tr></thead>
            <tbody>
              {isLoading && <tr><td colSpan={6} className="text-center py-8 text-slate-400">Loading…</td></tr>}
              {!isLoading && !tests.length && <tr><td colSpan={6} className="text-center py-12 text-slate-400">No lab tests found</td></tr>}
              {tests.map((t:any) => {
                const step = STEPS.indexOf(t.status);
                return (
                  <tr key={t.id}>
                    <td><div className="flex items-center gap-2"><FlaskConical className="w-4 h-4 text-purple-400" /><span className="font-medium">{t.testName}</span></div></td>
                    <td><div><p className="font-medium">{t.patient?.name}</p><p className="text-xs text-slate-400">{t.patient?.patientUid}</p></div></td>
                    <td className="text-xs text-slate-500">{format(new Date(t.orderedAt),'dd MMM, hh:mm a')}</td>
                    <td><StatusBadge status={t.status} /></td>
                    <td><div className="flex gap-0.5 w-24">{STEPS.map((_,i)=><div key={i} className={`h-1.5 flex-1 rounded-full ${i<=step?'bg-primary':'bg-slate-200'}`} />)}</div></td>
                    <td>
                      <div className="flex items-center gap-2">
                        {step < STEPS.length-1 && <button onClick={()=>statusMut.mutate({id:t.id,status:STEPS[step+1]})} className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 px-2 py-1 rounded-lg">→ {STEPS[step+1]?.replace('_',' ')}</button>}
                        {t.status !== 'COMPLETED' && <button onClick={()=>setUploadModal(t)} className="btn-secondary py-1.5 px-2.5 text-xs"><Upload className="w-3 h-3" /></button>}
                        {t.status === 'COMPLETED' && <button onClick={()=>downloadPdf(t.id,t.testName)} className="btn-primary py-1.5 px-2.5 text-xs"><Download className="w-3 h-3" /></button>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      {uploadModal && <UploadModal test={uploadModal} onClose={()=>setUploadModal(null)} onSuccess={()=>{ setUploadModal(null); qc.invalidateQueries({queryKey:['lab']}); }} />}
    </div>
  );
}

function UploadModal({ test, onClose, onSuccess }: any) {
  const [resultData, setResultData] = useState('{}');
  const [file, setFile] = useState<File|null>(null);
  const [loading, setLoading] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  const submit = async () => {
    setLoading(true);
    try {
      const form = new FormData();
      form.append('resultData', resultData);
      if (file) form.append('report', file);
      await api.post(`/lab/${test.id}/result`, form, { headers:{ 'Content-Type':'multipart/form-data' } });
      toast.success('Result uploaded');
      onSuccess();
    } catch { toast.error('Upload failed'); } finally { setLoading(false); }
  };
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-modal w-full max-w-md animate-slide-up">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100"><h2 className="font-semibold">Upload Result — {test.testName}</h2><button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100"><X className="w-4 h-4" /></button></div>
        <div className="p-6 space-y-4">
          <div><label className="label">Result Data (JSON)</label><textarea className="input font-mono text-xs min-h-[120px] resize-none" value={resultData} onChange={e=>setResultData(e.target.value)} placeholder={'{ "Hemoglobin": "14.2 g/dL", "WBC": "7500/μL" }'} /></div>
          <div><label className="label">Report PDF (optional)</label><input ref={ref} type="file" accept=".pdf,.jpg,.png" className="hidden" onChange={e=>setFile(e.target.files?.[0]||null)} /><button onClick={()=>ref.current?.click()} className="btn-secondary w-full justify-center py-3"><Upload className="w-4 h-4" />{file ? file.name : 'Choose file'}</button></div>
          <div className="flex gap-3"><button onClick={onClose} className="btn-secondary flex-1">Cancel</button><button onClick={submit} disabled={loading} className="btn-primary flex-1 justify-center">{loading ? 'Uploading…' : 'Upload'}</button></div>
        </div>
      </div>
    </div>
  );
}
