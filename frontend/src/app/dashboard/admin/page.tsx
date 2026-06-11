'use client';
import { useQuery } from '@tanstack/react-query';
import { fetcher } from '../../../lib/api';
import { StatsCard } from '../../../components/shared/StatsCard';
import { WeeklyChart } from '../../../components/charts/WeeklyChart';
import { BedChart } from '../../../components/charts/BedChart';
import { CardSkeleton } from '../../../components/shared/LoadingSkeleton';
import { StatusBadge } from '../../../components/shared/StatusBadge';
import { Users, Calendar, BedDouble, FlaskConical, IndianRupee, AlertCircle, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({ queryKey: ['dashboard','admin'], queryFn: () => fetcher('/dashboard/admin'), refetchInterval: 30000 });
  const { data: appts } = useQuery({ queryKey: ['appts-today'], queryFn: () => fetcher('/appointments?limit=8'), refetchInterval: 30000 });

  if (isLoading) return <div className="space-y-5"><CardSkeleton count={5} /></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <StatsCard title="Total Patients"    value={data?.totalPatients?.toLocaleString() || '0'} icon={Users}        color="blue"   change="Registered patients" />
        <StatsCard title="Today's Appts"     value={String(data?.todayAppointments || 0)}          icon={Calendar}     color="purple" change="Scheduled today" />
        <StatsCard title="Bed Occupancy"     value={`${data?.bedOccupancy?.rate || 0}%`}           icon={BedDouble}    color={data?.bedOccupancy?.rate > 80 ? 'red' : 'teal'} change={`${data?.bedOccupancy?.occupied||0}/${data?.bedOccupancy?.total||0} beds`} />
        <StatsCard title="Pending Lab Tests" value={String(data?.pendingLabTests || 0)}            icon={FlaskConical} color="amber"  change="Awaiting results" />
        <StatsCard title="Today's Revenue"   value={`₹${(data?.todayRevenue || 0).toLocaleString('en-IN')}`} icon={IndianRupee} color="green" change="Payments received" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" />Weekly Patient Registrations</h2>
          <WeeklyChart />
        </div>
        <div className="card">
          <h2 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2"><BedDouble className="w-4 h-4 text-primary" />Bed Occupancy by Ward</h2>
          <BedChart />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card p-0">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-700 flex items-center gap-2"><Calendar className="w-4 h-4 text-primary" />Today's Appointments</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="hms-table">
              <thead><tr><th>Patient</th><th>Doctor</th><th>Time</th><th>Type</th><th>Token</th><th>Status</th></tr></thead>
              <tbody>
                {!appts?.appointments?.length && <tr><td colSpan={6} className="text-center py-8 text-slate-400">No appointments today</td></tr>}
                {appts?.appointments?.map((a: any) => (
                  <tr key={a.id}>
                    <td><div><p className="font-medium">{a.patient?.name}</p><p className="text-xs text-slate-400">{a.patient?.patientUid}</p></div></td>
                    <td><div><p className="font-medium">{a.doctor?.name}</p><p className="text-xs text-slate-400">{a.doctor?.specialization}</p></div></td>
                    <td className="font-mono text-xs">{format(new Date(a.scheduledAt),'hh:mm a')}</td>
                    <td><span className="badge bg-slate-100 text-slate-600">{a.type}</span></td>
                    <td><span className="font-bold text-primary">#{a.queueNo}</span></td>
                    <td><StatusBadge status={a.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card">
          <h2 className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2"><AlertCircle className="w-4 h-4 text-accent" />System Alerts</h2>
          <div className="space-y-3">
            {(data?.bedOccupancy?.rate || 0) > 80 && <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-xs text-red-700"><p className="font-semibold">High bed occupancy</p><p className="opacity-80">{data?.bedOccupancy?.rate}% beds occupied</p></div>}
            {(data?.pendingLabTests || 0) > 10 && <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl text-xs text-amber-700"><p className="font-semibold">Lab backlog</p><p className="opacity-80">{data?.pendingLabTests} tests pending</p></div>}
            <div className="p-3 bg-green-50 border border-green-100 rounded-xl text-xs text-green-700"><p className="font-semibold">System status</p><p className="opacity-80">All services running normally</p></div>
          </div>
          <div className="mt-6 flex items-center gap-2 text-xs text-slate-400">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse-soft" />Live — refreshing every 30s
          </div>
        </div>
      </div>
    </div>
  );
}
