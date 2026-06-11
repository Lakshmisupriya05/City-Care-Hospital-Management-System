'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetcher } from '../../lib/api';
import api from '../../lib/api';
import { Plus, X, Building2, Users, Stethoscope } from 'lucide-react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

export default function DepartmentsPage() {
  const [showCreate, setShowCreate] = useState(false);
  const qc = useQueryClient();

  const { data: depts = [], isLoading } = useQuery({
    queryKey: ['departments-full'],
    queryFn: () => fetcher('/departments'),
  });

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{depts.length} departments</p>
        <button onClick={() => setShowCreate(true)} className="btn-primary">
          <Plus className="w-4 h-4" />New Department
        </button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="card h-48 skeleton" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {depts.map((dept: any) => (
            <div key={dept.id} className="card-hover space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">{dept.name}</h3>
                    <span className="text-xs font-mono text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">{dept.code}</span>
                  </div>
                </div>
                <span className={`badge text-xs ${dept.isActive ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                  {dept.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              {dept.description && (
                <p className="text-sm text-slate-500">{dept.description}</p>
              )}

              <div className="border-t border-slate-100 pt-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-sm text-slate-600">
                    <Stethoscope className="w-4 h-4 text-slate-400" />
                    <span>{dept.doctors?.length || 0} doctors</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm text-slate-600">
                    <Users className="w-4 h-4 text-slate-400" />
                    <span>{dept.doctors?.filter((d: any) => d.isAvailable)?.length || 0} available</span>
                  </div>
                </div>
              </div>

              {dept.doctors?.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Doctors</p>
                  <div className="flex flex-wrap gap-1.5">
                    {dept.doctors.slice(0, 4).map((doc: any) => (
                      <span key={doc.id} className={`badge text-xs ${doc.isAvailable ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-500'}`}>
                        {doc.name.replace('Dr. ', '')}
                      </span>
                    ))}
                    {dept.doctors.length > 4 && (
                      <span className="badge bg-slate-100 text-slate-500 text-xs">+{dept.doctors.length - 4} more</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showCreate && (
        <CreateDeptModal
          onClose={() => setShowCreate(false)}
          onSuccess={() => { setShowCreate(false); qc.invalidateQueries({ queryKey: ['departments-full'] }); }}
        />
      )}
    </div>
  );
}

function CreateDeptModal({ onClose, onSuccess }: any) {
  const { register, handleSubmit, formState: { isSubmitting } } = useForm();
  const onSubmit = async (data: any) => {
    try {
      await api.post('/departments', data);
      toast.success('Department created');
      onSuccess();
    } catch (err: any) { toast.error(err?.response?.data?.message || 'Failed'); }
  };
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-modal w-full max-w-md animate-slide-up">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="font-semibold">New Department</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100"><X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <div><label className="label">Department Name *</label><input className="input" placeholder="e.g. Neurology" {...register('name', { required: true })} /></div>
          <div><label className="label">Code *</label><input className="input" placeholder="e.g. NEURO" {...register('code', { required: true })} /></div>
          <div><label className="label">Description</label><textarea className="input resize-none" rows={3} placeholder="Brief description…" {...register('description')} /></div>
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="btn-primary flex-1 justify-center">{isSubmitting ? 'Creating…' : 'Create'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
