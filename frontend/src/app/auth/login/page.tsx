'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Stethoscope, Lock, Mail } from 'lucide-react';
import { useAuthStore } from '../../../store/auth.store';
import type { Role } from '../../../types';

const schema = z.object({ email: z.string().email(), password: z.string().min(6) });
type Form = z.infer<typeof schema>;

const REDIRECTS: Record<Role, string> = {
  ADMIN: '/dashboard/admin', DOCTOR: '/dashboard/doctor', NURSE: '/dashboard/doctor',
  RECEPTIONIST: '/dashboard/admin', PATIENT: '/dashboard/patient',
};

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuthStore();
  const [showPwd, setShowPwd] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Form>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: Form) => {
    try {
      const result = await login(data.email, data.password);
      if (result.mfaRequired) { router.push(`/auth/mfa?userId=${result.userId}`); return; }
      const user = useAuthStore.getState().user;
      toast.success('Welcome back!');
      router.push(REDIRECTS[user?.role || 'PATIENT']);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Invalid credentials');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-white to-accent/5 flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-slide-up">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-2xl shadow-lg mb-4">
            <Stethoscope className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">City Care HMS</h1>
          <p className="text-slate-500 text-sm mt-1">Sign in to your account</p>
        </div>
        <div className="card shadow-modal">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="label">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input type="email" className={`input pl-9 ${errors.email ? 'border-accent' : ''}`} placeholder="you@example.com" {...register('email')} />
              </div>
              {errors.email && <p className="text-xs text-accent mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input type={showPwd ? 'text' : 'password'} className={`input pl-9 pr-10 ${errors.password ? 'border-accent' : ''}`} placeholder="••••••••" {...register('password')} />
                <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-accent mt-1">{errors.password.message}</p>}
            </div>
            <button type="submit" disabled={isSubmitting} className="btn-primary w-full justify-center py-3">
              {isSubmitting ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Signing in…</> : 'Sign in'}
            </button>
          </form>
          <div className="mt-6 p-4 bg-slate-50 rounded-xl border border-slate-100">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Demo Credentials</p>
            <div className="space-y-1 text-xs text-slate-600 font-mono">
              <div className="flex justify-between"><span>Admin:</span><span>admin@hms.com / Admin@123</span></div>
              <div className="flex justify-between"><span>Doctor:</span><span>dr.sharma@hms.com / Doctor@123</span></div>
              <div className="flex justify-between"><span>Staff:</span><span>reception@hms.com / Staff@123</span></div>
              <div className="flex justify-between"><span>Patient:</span><span>patient1@hms.com / Patient@123</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
