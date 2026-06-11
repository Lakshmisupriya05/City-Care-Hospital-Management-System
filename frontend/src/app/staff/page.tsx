'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetcher } from '../../lib/api';
import api from '../../lib/api';
import { TableSkeleton } from '../../components/shared/LoadingSkeleton';
import { Search, Plus, LogIn, LogOut, X, UserCheck } from 'lucide-react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function StaffPage() {
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['staff', search],
    queryFn: () => fetcher(`/staff?limit=30`),
  });

  const clockInMut = useMutation({
    mutationFn: (id: string) => api.post(`/staff/${id}/attendance/login`),
    onSuccess: () => { toast.success('Clocked in'); qc.invalidateQueries({ queryKey: ['staff'] }); },
    onError: () => toast.error('Clock-in failed'),
  });

  const clockOutMut = useMutation({
    mutationFn: (id: string) => api.post(`/staff/${id}/attendance/logout`),
    onSuccess: () => { toast.success('Clocked out'); qc.invalidateQueries({ queryKey: ['staff'] }); },
    onError: () => toast.error('Clock-out failed'),
  });

  const staff = data?.staff || [];

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input placeholder="Search staff…" className="input pl-9" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary">
          <Plus className="w-4 h-4" />Add Staff
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Staff',    value: data?.total || 0,                             color: 'text-slate-900' },
          { label: 'Doctors',        value: staff.filter((s: any) => s.user?.role === 'DOCTOR').length,       color: 'text-blue-600' },
          { label: 'Support Staff',  value: staff.filter((s: any) => s.user?.role !== 'DOCTOR').length,      color: 'text-purple-600' },
        ].map(s => (
          <div key={s.label} className="card text-center py-4">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {isLoading ? <TableSkeleton /> : (
        <div className="card p-0">
          <div className="overflow-x-auto">
            <table className="hms-table">
              <thead>
                <tr><th>Staff Member</th><th>Employee ID</th><th>Designation</th><th>Role</th><th>Phone</th><th>Joined</th><th>Attendance</th></tr>
              </thead>
              <tbody>
                {!staff.length && <tr><td colSpan={7} className="text-center py-12 text-slate-400">No staff found</td></tr>}
                {staff.map((s: any) => (
                  <tr key={s.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-semibold text-xs">
                          {s.name[0]}
                        </div>
                        <div>
                          <p className="font-medium">{s.name}</p>
                          <p className="text-xs text-slate-400">{s.user?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="font-mono text-xs text-slate-500">{s.employeeId}</td>
                    <td><span className="badge bg-slate-100 text-slate-600 text-xs">{s.designation}</span></td>
                    <td>
                      <span className={`badge text-xs ${
                        s.user?.role === 'DOCTOR' ? 'bg-blue-50 text-blue-700' :
                        s.user?.role === 'NURSE' ? 'bg-green-50 text-green-700' :
                        'bg-purple-50 text-purple-700'
                      }`}>{s.user?.role}</span>
                    </td>
                    <td className="text-xs text-slate-500">{s.phone}</td>
                    <td className="text-xs text-slate-400">{format(new Date(s.joiningDate), 'dd MMM yyyy')}</td>
                    <td>
                      <div className="flex gap-2">
                        <button onClick={() => clockInMut.mutate(s.id)} className="btn-secondary py-1.5 px-2.5 text-xs text-green-600 hover:bg-green-50">
                          <LogIn className="w-3 h-3" />In
                        </button>
                        <button onClick={() => clockOutMut.mutate(s.id)} className="btn-secondary py-1.5 px-2.5 text-xs text-red-500 hover:bg-red-50">
                          <LogOut className="w-3 h-3" />Out
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showCreate && <CreateStaffModal onClose={() => setShowCreate(false)} onSuccess={() => { setShowCreate(false); qc.invalidateQueries({ queryKey: ['staff'] }); }} />}
    </div>
  );
}

function CreateStaffModal({ onClose, onSuccess }: any) {
  const { register, handleSubmit, formState: { isSubmitting } } = useForm();
  const { data: depts } = useQuery({ queryKey: ['depts'], queryFn: () => fetcher('/departments') });

  const onSubmit = async (data: any) => {
    try {
      // First create user account
      const userRes = await api.post('/auth/register', {
        email: data.email, password: data.password,
        role: data.role, name: data.name, phone: data.phone,
      });
      // Then create staff record
      await api.post('/staff', {
        userId: userRes.data.data.userId, name: data.name,
        designation: data.designation, phone: data.phone,
        employeeId: data.employeeId, joiningDate: data.joiningDate,
        departmentId: data.departmentId || undefined,
      });
      toast.success('Staff member added');
      onSuccess();
    } catch (err: any) { toast.error(err?.response?.data?.message || 'Failed to add staff'); }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-modal w-full max-w-lg my-4 animate-slide-up">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="font-semibold flex items-center gap-2"><UserCheck className="w-4 h-4 text-primary" />Add Staff Member</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100"><X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Full Name *</label><input className="input" placeholder="Dr. Firstname Lastname" {...register('name', { required: true })} /></div>
            <div><label className="label">Employee ID *</label><input className="input" placeholder="EMP-001" {...register('employeeId', { required: true })} /></div>
            <div><label className="label">Email *</label><input type="email" className="input" placeholder="staff@hms.com" {...register('email', { required: true })} /></div>
            <div><label className="label">Password *</label><input type="password" className="input" placeholder="Min 6 chars" {...register('password', { required: true })} /></div>
            <div><label className="label">Role *</label>
              <select className="input" {...register('role', { required: true })}>
                <option value="">Select role…</option>
                <option value="DOCTOR">Doctor</option>
                <option value="NURSE">Nurse</option>
                <option value="RECEPTIONIST">Receptionist</option>
              </select>
            </div>
            <div><label className="label">Designation *</label><input className="input" placeholder="e.g. Senior Nurse" {...register('designation', { required: true })} /></div>
            <div><label className="label">Phone *</label><input className="input" placeholder="+91-9876543210" {...register('phone', { required: true })} /></div>
            <div><label className="label">Joining Date *</label><input type="date" className="input" {...register('joiningDate', { required: true })} /></div>
          </div>
          <div><label className="label">Department</label>
            <select className="input" {...register('departmentId')}>
              <option value="">Select department…</option>
              {depts?.map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="btn-primary flex-1 justify-center">{isSubmitting ? 'Adding…' : 'Add Staff'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
