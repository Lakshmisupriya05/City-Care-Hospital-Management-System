'use client';
import { useQuery } from '@tanstack/react-query';
import { fetcher } from '../../../lib/api';
import { StatsCard } from '../../../components/shared/StatsCard';
import { StatusBadge } from '../../../components/shared/StatusBadge';
import { CardSkeleton } from '../../../components/shared/LoadingSkeleton';
import { Calendar, Users, CheckCircle, Clock } from 'lucide-react';
import { format } from 'date-fns';

export default function DoctorDashboard() {
  const { data, isLoading } = useQuery({ queryKey: ['dashboard','doctor'], queryFn: () => fetcher('/dashboard/doctor'), refetchInterval: 30000 });
  if (isLoading) return <div className="space-y-5"><CardSkeleton count={4} /></div>;
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Today's Patients" value={String(data?.todayAppts?.length || 0)} icon={Calendar}     color="blue" />
        <StatsCard title="Pending"          value={String(data?.pendingAppts || 0)}        icon={Clock}        color="amber" />
        <StatsCard title="Completed Today"  value={String(data?.todayAppts?.filter((a: any) => a.status === 'COMPLETED').length || 0)} icon={CheckCircle} color="teal" />
        <StatsCard title="Total Patients"   value={String(data?.recentPatients?.length || 0)} icon={Users}     color="purple" />
      </div>
      <div className="card p-0">
        <div className="px-6 py-4 border-b border-slate-100"><h2 className="text-sm font-semibold text-slate-700 flex items-center gap-2"><Calendar className="w-4 h-4 text-primary" />Today's Schedule</h2></div>
        <div className="overflow-x-auto">
          <table className="hms-table">
            <thead><tr><th>Token</th><th>Patient</th><th>Time</th><th>Type</th><th>Reason</th><th>Status</th></tr></thead>
            <tbody>
              {!data?.todayAppts?.length && <tr><td colSpan={6} className="text-center py-8 text-slate-400">No appointments today</td></tr>}
              {data?.todayAppts?.map((a: any) => (
                <tr key={a.id}>
                  <td><span className="w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm flex items-center justify-center">{a.queueNo}</span></td>
                  <td><div><p className="font-medium">{a.patient?.name}</p><p className="text-xs text-slate-400">{a.patient?.patientUid}</p></div></td>
                  <td className="font-mono text-xs">{format(new Date(a.scheduledAt),'hh:mm a')}</td>
                  <td><span className="badge bg-slate-100 text-slate-600">{a.type}</span></td>
                  <td className="text-xs text-slate-500 max-w-xs truncate">{a.reason||'—'}</td>
                  <td><StatusBadge status={a.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="card">
        <h2 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2"><Users className="w-4 h-4 text-primary" />Recent Patients</h2>
        <div className="space-y-2">
          {data?.recentPatients?.map((rec: any) => (
            <div key={rec.id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
              <div><p className="font-medium text-sm">{rec.patient?.name}</p><p className="text-xs text-slate-400 max-w-sm truncate">{rec.diagnosis}</p></div>
              <span className="text-xs text-slate-400 flex-shrink-0 ml-4">{format(new Date(rec.createdAt),'dd MMM')}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
