'use client';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useQueryClient } from '@tanstack/react-query';
import api from '../../../lib/api';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function RegisterPatientPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const { register, handleSubmit, formState: { isSubmitting } } = useForm();
  const onSubmit = async (data: any) => {
    try {
      await api.post('/patients', data);
      toast.success('Patient registered!');
      qc.invalidateQueries({ queryKey: ['patients'] });
      router.push('/patients');
    } catch (err: any) { toast.error(err?.response?.data?.message || 'Failed'); }
  };
  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center gap-3"><Link href="/patients" className="btn-secondary py-2 px-3"><ArrowLeft className="w-4 h-4" /></Link><h1 className="text-xl font-semibold">Register New Patient</h1></div>
      <div className="card">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Full Name *</label><input className="input" placeholder="Full name" {...register('name',{required:true})} /></div>
            <div><label className="label">Date of Birth *</label><input type="date" className="input" {...register('dob',{required:true})} /></div>
            <div><label className="label">Gender *</label><select className="input" {...register('gender',{required:true})}><option value="">Select…</option><option value="MALE">Male</option><option value="FEMALE">Female</option><option value="OTHER">Other</option></select></div>
            <div><label className="label">Phone *</label><input className="input" placeholder="+91-9876543210" {...register('phone',{required:true})} /></div>
            <div><label className="label">Blood Group</label><select className="input" {...register('bloodGroup')}><option value="">Select…</option>{['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(b=><option key={b} value={b}>{b}</option>)}</select></div>
            <div><label className="label">Category</label><select className="input" {...register('category')}><option value="ADULT">Adult</option><option value="PEDIATRIC">Pediatric</option><option value="GERIATRIC">Geriatric</option><option value="PREGNANT">Pregnant</option><option value="NEWBORN">Newborn</option></select></div>
          </div>
          <div><label className="label">Address</label><input className="input" placeholder="Street, City" {...register('address')} /></div>
          <div><label className="label">Allergies</label><input className="input" placeholder="e.g. Penicillin" {...register('allergies')} /></div>
          <div><label className="label">Chronic Conditions</label><input className="input" placeholder="e.g. Diabetes, Hypertension" {...register('chronicConds')} /></div>
          <div><label className="label">Emergency Contact</label><input className="input" placeholder="Name: +91-XXXXXXXXXX" {...register('emergencyContact')} /></div>
          <div className="flex gap-3 pt-2">
            <Link href="/patients" className="btn-secondary flex-1 justify-center">Cancel</Link>
            <button type="submit" disabled={isSubmitting} className="btn-primary flex-1 justify-center">{isSubmitting ? 'Saving…' : 'Register Patient'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
