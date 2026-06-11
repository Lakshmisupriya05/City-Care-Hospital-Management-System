'use client';
import { useQuery } from '@tanstack/react-query';
import { fetcher } from '../../../lib/api';
import { useAuthStore } from '../../../store/auth.store';
import { StatusBadge } from '../../../components/shared/StatusBadge';
import { Calendar, FileText, CreditCard, FlaskConical, Pill, Clock } from 'lucide-react';
import { format } from 'date-fns';
import Link from 'next/link';

export default function PatientDashboard() {
  const user = useAuthStore(s => s.user);
  const { data, isLoading } = useQuery({ queryKey: ['dashboard','patient'], queryFn: () => fetcher('/dashboard/patient'), enabled: !!user });

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-gradient-to-r from-primary to-primary-light rounded-2xl p-6 text-white">
        <h2 className="text-xl font-semibold">Welcome back, {user?.patient?.name?.split(' ')[0] || 'Patient'} 👋</h2>
        <p className="text-white/70 text-sm mt-1">Patient ID: {user?.patient?.patientUid}</p>
        <div className="flex gap-3 mt-4">
          <Link href="/appointments" className="inline-flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors"><Calendar className="w-4 h-4" />Book Appointment</Link>
          <Link href="/chatbot" className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white text-sm font-medium px-4 py-2 rounded-xl transition-colors">Ask AI Assistant</Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          <div className="card">
            <div className="flex items-center justify-between mb-4"><h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2"><Calendar className="w-4 h-4 text-primary" />Upcoming Appointments</h3><Link href="/appointments" className="text-xs text-primary hover:underline">View all</Link></div>
            {!data?.upcomingAppts?.length ? <p className="text-sm text-slate-400 text-center py-6">No upcoming appointments</p> : (
              <div className="space-y-3">
                {data.upcomingAppts.map((a: any) => (
                  <div key={a.id} className="flex items-center gap-4 p-3 bg-slate-50 rounded-xl">
                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex flex-col items-center justify-center flex-shrink-0">
                      <span className="text-lg font-bold text-primary leading-none">{format(new Date(a.scheduledAt),'d')}</span>
                      <span className="text-[10px] text-primary/70">{format(new Date(a.scheduledAt),'MMM')}</span>
                    </div>
                    <div className="flex-1"><p className="font-medium text-sm">{a.doctor?.name}</p><p className="text-xs text-slate-400">{a.doctor?.specialization}</p><div className="flex items-center gap-2 mt-1"><Clock className="w-3 h-3 text-slate-400" /><span className="text-xs text-slate-500">{format(new Date(a.scheduledAt),'hh:mm a')}</span></div></div>
                    <StatusBadge status={a.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="card">
            <div className="flex items-center justify-between mb-4"><h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2"><FileText className="w-4 h-4 text-primary" />Recent Consultations</h3><Link href="/ehr" className="text-xs text-primary hover:underline">View all</Link></div>
            {!data?.recentEhr?.length ? <p className="text-sm text-slate-400 text-center py-6">No records yet</p> : (
              <div className="space-y-3">
                {data.recentEhr.map((r: any) => (
                  <div key={r.id} className="p-3 border border-slate-100 rounded-xl">
                    <p className="font-medium text-sm">{r.diagnosis?.slice(0,70)}{r.diagnosis?.length > 70 ? '…' : ''}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-slate-400">{format(new Date(r.createdAt),'dd MMM yyyy')}</span>
                      {r.prescriptions?.length > 0 && <span className="badge bg-blue-50 text-blue-600 text-[10px]">{r.prescriptions.length} medications</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="space-y-5">
          <div className="card text-center py-5">
            <p className="text-2xl font-bold text-accent">{data?.pendingBills || 0}</p>
            <p className="text-xs text-slate-500 mt-1">Pending Bills</p>
            <Link href="/billing" className="btn-primary mt-3 text-xs px-3 py-1.5 justify-center">View Invoices</Link>
          </div>
          <div className="card">
            <h3 className="text-sm font-semibold text-slate-700 mb-3">Quick Actions</h3>
            <div className="space-y-2">
              {[{ icon: Calendar, label: 'Book Appointment', href: '/appointments' }, { icon: CreditCard, label: 'View Bills', href: '/billing' }, { icon: FileText, label: 'Health Records', href: '/ehr' }, { icon: FlaskConical, label: 'Lab Results', href: '/lab' }].map(item => (
                <Link key={item.href} href={item.href} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors text-sm text-slate-700 group">
                  <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center group-hover:bg-primary/20 transition-colors"><item.icon className="w-4 h-4 text-primary" /></div>
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
