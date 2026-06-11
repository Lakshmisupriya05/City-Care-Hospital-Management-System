'use client';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetcher } from '../../lib/api';
import api from '../../lib/api';
import { FileText, Plus, X, Pill } from 'lucide-react';
import { format } from 'date-fns';
import { useForm, useFieldArray } from 'react-hook-form';
import toast from 'react-hot-toast';

export default function EhrPage() {
  const [selected, setSelected] = useState<any>(null);
  const [showCreate, setShowCreate] = useState(false);
  const { data, isLoading } = useQuery({ queryKey:['ehr'], queryFn:()=>fetcher('/ehr?limit=30') });
  const records = data?.records || [];
  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-sm text-slate-500">{records.length} records</h2>
        <button onClick={() => setShowCreate(true)} className="btn-primary"><Plus className="w-4 h-4" />New EHR Record</button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide px-1">Recent Records</p>
          {isLoading ? Array.from({length:5}).map((_,i) => <div key={i} className="card h-20 skeleton" />) : records.map((rec:any) => (
            <button key={rec.id} onClick={() => setSelected(rec)} className={`w-full card-hover text-left ${selected?.id===rec.id ? 'ring-2 ring-primary' : ''}`}>
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0"><p className="font-medium text-sm truncate">{rec.patient?.name}</p><p className="text-xs text-slate-400 truncate mt-0.5">{rec.diagnosis?.slice(0,60)}…</p></div>
                <span className="text-xs text-slate-400 flex-shrink-0">{format(new Date(rec.createdAt),'dd MMM')}</span>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs text-slate-500">Dr. {rec.doctor?.name?.split(' ').slice(-1)}</span>
                {rec.prescriptions?.length > 0 && <span className="badge bg-blue-50 text-blue-600 text-[10px]">{rec.prescriptions.length} Rx</span>}
              </div>
            </button>
          ))}
        </div>
        <div className="lg:col-span-2">
          {!selected ? (
            <div className="card flex flex-col items-center justify-center h-80 text-slate-400"><FileText className="w-12 h-12 mb-3 opacity-30" /><p className="text-sm">Select a record to view details</p></div>
          ) : (
            <div className="card space-y-5 animate-fade-in">
              <div className="flex items-start justify-between"><div><h2 className="font-semibold">{selected.patient?.name}</h2><p className="text-xs text-slate-400">Dr. {selected.doctor?.name} · {format(new Date(selected.createdAt),'dd MMM yyyy, hh:mm a')}</p></div></div>
              {selected.vitals && Object.keys(selected.vitals).length > 0 && (
                <div><p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Vitals</p>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">{Object.entries(selected.vitals).map(([k,v]) => <div key={k} className="bg-slate-50 rounded-xl p-2.5 text-center"><p className="text-xs text-slate-400 capitalize">{k}</p><p className="font-semibold text-sm">{String(v)}</p></div>)}</div></div>
              )}
              <div><p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Diagnosis</p><p className="text-sm bg-slate-50 rounded-xl p-3">{selected.diagnosis}</p></div>
              {selected.clinicalNotes && <div><p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Notes</p><p className="text-sm text-slate-600">{selected.clinicalNotes}</p></div>}
              {selected.prescriptions?.length > 0 && (
                <div><p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-1"><Pill className="w-3 h-3" />Prescriptions</p>
                <div className="space-y-2">{selected.prescriptions.map((rx:any) => <div key={rx.id} className="flex items-center gap-3 p-2.5 bg-blue-50 rounded-xl text-sm"><span className="font-medium text-blue-800">{rx.medicine}</span><span className="text-blue-600">{rx.dosage}</span><span className="text-xs text-blue-500 ml-auto">{rx.frequency} · {rx.duration}</span></div>)}</div></div>
              )}
              {selected.followUpDate && <div className="flex items-center gap-2 p-3 bg-amber-50 rounded-xl text-sm text-amber-700">Follow-up: {format(new Date(selected.followUpDate),'dd MMM yyyy')}</div>}
            </div>
          )}
        </div>
      </div>
      {showCreate && <CreateEhrModal onClose={() => setShowCreate(false)} onSuccess={() => { setShowCreate(false); }} />}
    </div>
  );
}

function CreateEhrModal({ onClose, onSuccess }: any) {
  const qc = useQueryClient();
  const { register, handleSubmit, control, formState:{isSubmitting} } = useForm({ defaultValues:{ prescriptions:[{medicine:'',dosage:'',frequency:'',duration:''}] } });
  const { fields, append, remove } = useFieldArray({ control, name:'prescriptions' });
  const onSubmit = async (data:any) => {
    try { await api.post('/ehr', data); toast.success('EHR saved'); qc.invalidateQueries({queryKey:['ehr']}); onSuccess(); } catch(err:any) { toast.error(err?.response?.data?.message||'Failed'); }
  };
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-modal w-full max-w-2xl my-4 animate-slide-up">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100"><h2 className="font-semibold">New EHR Record</h2><button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100"><X className="w-4 h-4" /></button></div>
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <div><label className="label">Appointment ID *</label><input className="input font-mono text-xs" placeholder="UUID of completed appointment" {...register('appointmentId',{required:true})} /></div>
          <div><label className="label">Patient ID *</label><input className="input font-mono text-xs" placeholder="Patient UUID" {...register('patientId',{required:true})} /></div>
          <div><label className="label">Diagnosis *</label><textarea className="input min-h-[80px] resize-none" placeholder="Primary diagnosis…" {...register('diagnosis',{required:true})} /></div>
          <div><label className="label">Clinical Notes</label><textarea className="input min-h-[80px] resize-none" placeholder="Observations, history, examination…" {...register('clinicalNotes')} /></div>
          <div className="grid grid-cols-5 gap-2">{['bp','temp','pulse','spo2','weight'].map(v => <div key={v}><label className="label capitalize">{v}</label><input className="input text-xs" placeholder={v==='bp'?'120/80':v==='temp'?'98.6':'—'} {...register(`vitals.${v}`)} /></div>)}</div>
          <div>
            <div className="flex items-center justify-between mb-2"><label className="label mb-0">Prescriptions</label><button type="button" onClick={()=>append({medicine:'',dosage:'',frequency:'',duration:''})} className="text-xs text-primary hover:underline flex items-center gap-1"><Plus className="w-3 h-3" />Add</button></div>
            {fields.map((f,i) => <div key={f.id} className="grid grid-cols-4 gap-2 mb-2 items-center"><input className="input text-xs" placeholder="Medicine" {...register(`prescriptions.${i}.medicine`)} /><input className="input text-xs" placeholder="Dosage" {...register(`prescriptions.${i}.dosage`)} /><input className="input text-xs" placeholder="Frequency" {...register(`prescriptions.${i}.frequency`)} /><div className="flex gap-1"><input className="input text-xs flex-1" placeholder="Duration" {...register(`prescriptions.${i}.duration`)} />{i>0&&<button type="button" onClick={()=>remove(i)} className="text-accent p-1.5 hover:bg-red-50 rounded-lg"><X className="w-3 h-3" /></button>}</div></div>)}
          </div>
          <div><label className="label">Follow-up Date</label><input type="date" className="input" {...register('followUpDate')} /></div>
          <div className="flex gap-3 pt-2"><button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button><button type="submit" disabled={isSubmitting} className="btn-primary flex-1 justify-center">{isSubmitting ? 'Saving…' : 'Save Record'}</button></div>
        </form>
      </div>
    </div>
  );
}
