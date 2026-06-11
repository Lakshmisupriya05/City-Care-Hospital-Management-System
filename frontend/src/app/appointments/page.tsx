'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetcher } from '../../lib/api';
import api from '../../lib/api';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { TableSkeleton } from '../../components/shared/LoadingSkeleton';
import { Calendar, Clock, Plus, X, Search } from 'lucide-react';
import { format } from 'date-fns';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

export default function AppointmentsPage() {
  const [showBook, setShowBook] = useState(false);
  const [date, setDate] = useState(format(new Date(),'yyyy-MM-dd'));
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey:['appointments',date], queryFn:() => fetcher(`/appointments?date=${date}&limit=30`), refetchInterval: 15000 });
  const cancelMut = useMutation({ mutationFn:(id:string) => api.delete(`/appointments/${id}`), onSuccess:() => { toast.success('Cancelled'); qc.invalidateQueries({queryKey:['appointments']}); } });
  const appts = data?.appointments || [];
  const live = appts.filter((a:any) => a.status==='IN_PROGRESS');
  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative"><Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" /><input type="date" className="input pl-9" value={date} onChange={e => setDate(e.target.value)} /></div>
          <p className="text-sm text-slate-500">{appts.length} appointment(s)</p>
        </div>
        <button onClick={() => setShowBook(true)} className="btn-primary"><Plus className="w-4 h-4" />Book Appointment</button>
      </div>
      {live.length > 0 && <div className="p-4 bg-primary/5 border border-primary/20 rounded-2xl flex items-center gap-3"><div className="w-2 h-2 bg-primary rounded-full animate-pulse-soft" /><p className="text-sm text-primary font-medium">Now serving: Token #{live[0].queueNo} — {live[0].patient?.name} with {live[0].doctor?.name}</p></div>}
      {isLoading ? <TableSkeleton /> : (
        <div className="card p-0">
          <div className="overflow-x-auto">
            <table className="hms-table">
              <thead><tr><th>Token</th><th>Patient</th><th>Doctor</th><th>Time</th><th>Type</th><th>Reason</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {!appts.length && <tr><td colSpan={8} className="text-center py-12 text-slate-400">No appointments for this date</td></tr>}
                {appts.map((a:any) => (
                  <tr key={a.id}>
                    <td><span className="w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm flex items-center justify-center">{a.queueNo}</span></td>
                    <td><div><p className="font-medium">{a.patient?.name}</p><p className="text-xs text-slate-400">{a.patient?.patientUid}</p></div></td>
                    <td><div><p className="font-medium">{a.doctor?.name}</p><p className="text-xs text-slate-400">{a.doctor?.specialization}</p></div></td>
                    <td className="font-mono text-xs flex items-center gap-1"><Clock className="w-3 h-3 text-slate-400" />{format(new Date(a.scheduledAt),'hh:mm a')}</td>
                    <td><span className="badge bg-slate-100 text-slate-600 text-xs">{a.type}</span></td>
                    <td className="max-w-xs truncate text-slate-500 text-xs">{a.reason||'—'}</td>
                    <td><StatusBadge status={a.status} /></td>
                    <td>{!['COMPLETED','CANCELLED','NO_SHOW'].includes(a.status) && <button onClick={() => { if(confirm('Cancel this appointment?')) cancelMut.mutate(a.id); }} className="text-accent hover:bg-red-50 p-1.5 rounded-lg"><X className="w-4 h-4" /></button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {showBook && <BookingModal onClose={() => setShowBook(false)} onSuccess={() => { setShowBook(false); qc.invalidateQueries({queryKey:['appointments']}); }} />}
    </div>
  );
}

function BookingModal({ onClose, onSuccess }: any) {
  const { register, handleSubmit, formState:{isSubmitting} } = useForm();
  const { data: patients } = useQuery({ queryKey:['patients-all'], queryFn:()=>fetcher('/patients?limit=100') });
  const { data: depts } = useQuery({ queryKey:['depts'], queryFn:()=>fetcher('/departments') });
  const onSubmit = async (data:any) => {
    try {
      await api.post('/appointments', { ...data, scheduledAt: new Date(`${data.date}T${data.time}`).toISOString() });
      toast.success('Appointment booked!');
      onSuccess();
    } catch(err:any) { toast.error(err?.response?.data?.message||'Booking failed'); }
  };
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-modal w-full max-w-lg animate-slide-up">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100"><h2 className="font-semibold">Book Appointment</h2><button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100"><X className="w-4 h-4" /></button></div>
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <div><label className="label">Patient *</label><select className="input" {...register('patientId',{required:true})}><option value="">Select patient…</option>{patients?.patients?.map((p:any) => <option key={p.id} value={p.id}>{p.name} ({p.patientUid})</option>)}</select></div>
          <div><label className="label">Doctor *</label><select className="input" {...register('doctorId',{required:true})}><option value="">Select doctor…</option>{depts?.flatMap((d:any) => d.doctors?.map((doc:any) => <option key={doc.id} value={doc.id}>{doc.name} — {doc.specialization}</option>))}</select></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Date *</label><input type="date" className="input" {...register('date',{required:true})} min={format(new Date(),'yyyy-MM-dd')} /></div>
            <div><label className="label">Time *</label><input type="time" className="input" {...register('time',{required:true})} /></div>
          </div>
          <div><label className="label">Type</label><select className="input" {...register('type')}><option value="OPD">OPD</option><option value="IPD">IPD</option><option value="FOLLOW_UP">Follow-up</option><option value="EMERGENCY">Emergency</option></select></div>
          <div><label className="label">Reason</label><input className="input" placeholder="Reason for visit" {...register('reason')} /></div>
          <div className="flex gap-3 pt-2"><button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button><button type="submit" disabled={isSubmitting} className="btn-primary flex-1 justify-center">{isSubmitting ? 'Booking…' : 'Book Appointment'}</button></div>
        </form>
      </div>
    </div>
  );
}
