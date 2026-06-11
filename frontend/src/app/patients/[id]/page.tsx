'use client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetcher } from '../../../lib/api';
import api from '../../../lib/api';
import { StatusBadge } from '../../../components/shared/StatusBadge';
import { ArrowLeft, User, Phone, Droplets, Calendar, FileText, FlaskConical, CreditCard, BedDouble, Edit, Download } from 'lucide-react';
import { format, differenceInYears } from 'date-fns';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useState } from 'react';

const CAT_COLORS: Record<string,string> = {
  ADULT:'bg-blue-50 text-blue-700', PEDIATRIC:'bg-green-50 text-green-700',
  GERIATRIC:'bg-purple-50 text-purple-700', PREGNANT:'bg-pink-50 text-pink-700', NEWBORN:'bg-orange-50 text-orange-700'
};

export default function PatientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [tab, setTab] = useState<'overview'|'ehr'|'labs'|'billing'|'admissions'>('overview');

  const { data: patient, isLoading } = useQuery({
    queryKey: ['patient', id],
    queryFn: () => fetcher(`/patients/${id}`),
  });

  const { data: history } = useQuery({
    queryKey: ['patient-history', id],
    queryFn: () => fetcher(`/patients/${id}/history`),
    enabled: !!id,
  });

  const downloadInvoicePdf = async (invoiceId: string, invoiceNo: string) => {
    try {
      const res = await api.get(`/billing/${invoiceId}/pdf`, { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const a = document.createElement('a'); a.href = url; a.download = `${invoiceNo}.pdf`; a.click();
    } catch { toast.error('Download failed'); }
  };

  if (isLoading) return (
    <div className="space-y-5 animate-fade-in">
      <div className="skeleton h-8 w-48" />
      <div className="card h-48 skeleton" />
    </div>
  );

  if (!patient) return <div className="card text-center py-12 text-slate-400">Patient not found</div>;

  const age = differenceInYears(new Date(), new Date(patient.dob));
  const TABS = [
    { key: 'overview',   label: 'Overview',     icon: User },
    { key: 'ehr',        label: 'Consultations', icon: FileText },
    { key: 'labs',       label: 'Lab Tests',     icon: FlaskConical },
    { key: 'billing',    label: 'Billing',       icon: CreditCard },
    { key: 'admissions', label: 'Admissions',    icon: BedDouble },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Back + title */}
      <div className="flex items-center gap-3">
        <Link href="/patients" className="btn-secondary py-2 px-3"><ArrowLeft className="w-4 h-4" /></Link>
        <div>
          <h1 className="text-xl font-semibold text-slate-900">{patient.name}</h1>
          <p className="text-xs text-slate-400">{patient.patientUid}</p>
        </div>
        <div className="ml-auto flex gap-2">
          <button className="btn-secondary text-xs py-1.5"><Edit className="w-3 h-3" />Edit</button>
        </div>
      </div>

      {/* Profile card */}
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-6">
          {/* Avatar */}
          <div className="flex flex-col items-center gap-2">
            <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold text-3xl">
              {patient.name[0]}
            </div>
            <span className={`badge text-xs ${CAT_COLORS[patient.category] || 'bg-slate-100 text-slate-600'}`}>
              {patient.category}
            </span>
          </div>

          {/* Info grid */}
          <div className="flex-1 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {[
              { icon: User,     label: 'Age / Gender',  value: `${age}y / ${patient.gender}` },
              { icon: Calendar, label: 'Date of Birth',  value: format(new Date(patient.dob), 'dd MMM yyyy') },
              { icon: Phone,    label: 'Phone',          value: patient.phone },
              { icon: Droplets, label: 'Blood Group',    value: patient.bloodGroup || '—' },
            ].map(item => (
              <div key={item.label}>
                <p className="text-xs text-slate-400 flex items-center gap-1 mb-0.5">
                  <item.icon className="w-3 h-3" />{item.label}
                </p>
                <p className="text-sm font-medium text-slate-800">{item.value}</p>
              </div>
            ))}
            {patient.allergies && (
              <div className="col-span-2">
                <p className="text-xs text-slate-400 mb-0.5">Allergies</p>
                <p className="text-sm font-medium text-red-600">{patient.allergies}</p>
              </div>
            )}
            {patient.chronicConds && (
              <div className="col-span-2">
                <p className="text-xs text-slate-400 mb-0.5">Chronic Conditions</p>
                <p className="text-sm font-medium text-amber-600">{patient.chronicConds}</p>
              </div>
            )}
          </div>

          {/* Counts */}
          <div className="flex sm:flex-col gap-3 sm:gap-2 shrink-0">
            {[
              { label: 'Appointments', value: patient._count?.appointments || 0, color: 'text-blue-600' },
              { label: 'Records',      value: patient._count?.ehrRecords || 0,   color: 'text-purple-600' },
              { label: 'Admissions',   value: patient._count?.admissions || 0,   color: 'text-orange-600' },
            ].map(c => (
              <div key={c.label} className="text-center bg-slate-50 rounded-xl p-2 min-w-[72px]">
                <p className={`text-xl font-bold ${c.color}`}>{c.value}</p>
                <p className="text-[10px] text-slate-400">{c.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setTab(key as any)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              tab === key ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}>
            <Icon className="w-3 h-3" />{label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="card">
            <h3 className="text-sm font-semibold text-slate-700 mb-3">Personal Details</h3>
            <dl className="space-y-2">
              {[
                ['Address', patient.address || '—'],
                ['Emergency Contact', patient.emergencyContact || '—'],
                ['Registered', format(new Date(patient.createdAt), 'dd MMM yyyy')],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between text-sm">
                  <dt className="text-slate-400">{k}</dt>
                  <dd className="text-slate-700 font-medium text-right max-w-xs">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="card">
            <h3 className="text-sm font-semibold text-slate-700 mb-3">Recent Prescriptions</h3>
            {!history?.prescriptions?.length
              ? <p className="text-sm text-slate-400">No prescriptions</p>
              : history.prescriptions.slice(0,4).map((rx: any) => (
                  <div key={rx.id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                    <div>
                      <p className="text-sm font-medium text-blue-700">{rx.medicine} <span className="text-blue-500 font-normal">{rx.dosage}</span></p>
                      <p className="text-xs text-slate-400">{rx.frequency} · {rx.duration}</p>
                    </div>
                  </div>
                ))
            }
          </div>
        </div>
      )}

      {tab === 'ehr' && (
        <div className="space-y-3">
          {!history?.ehrRecords?.length
            ? <div className="card text-center py-12 text-slate-400">No consultation records</div>
            : history.ehrRecords.map((rec: any) => (
                <div key={rec.id} className="card">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-semibold text-slate-800">{rec.diagnosis}</p>
                      <p className="text-xs text-slate-400 mt-0.5">Dr. {rec.doctor?.name} — {rec.doctor?.specialization} · {format(new Date(rec.createdAt), 'dd MMM yyyy, hh:mm a')}</p>
                    </div>
                  </div>
                  {rec.clinicalNotes && <p className="text-sm text-slate-600 mb-3">{rec.clinicalNotes}</p>}
                  {rec.vitals && Object.keys(rec.vitals).length > 0 && (
                    <div className="flex gap-2 flex-wrap mb-3">
                      {Object.entries(rec.vitals).map(([k, v]) => (
                        <span key={k} className="badge bg-slate-100 text-slate-600">
                          <span className="text-slate-400 capitalize">{k}:</span> {String(v)}
                        </span>
                      ))}
                    </div>
                  )}
                  {rec.prescriptions?.length > 0 && (
                    <div className="flex gap-2 flex-wrap">
                      {rec.prescriptions.map((rx: any) => (
                        <span key={rx.id} className="badge bg-blue-50 text-blue-700">{rx.medicine} {rx.dosage}</span>
                      ))}
                    </div>
                  )}
                  {rec.followUpDate && (
                    <p className="text-xs text-amber-600 mt-2">Follow-up: {format(new Date(rec.followUpDate), 'dd MMM yyyy')}</p>
                  )}
                </div>
              ))
          }
        </div>
      )}

      {tab === 'labs' && (
        <div className="card p-0">
          <div className="overflow-x-auto">
            <table className="hms-table">
              <thead><tr><th>Test</th><th>Ordered</th><th>Resulted</th><th>Status</th></tr></thead>
              <tbody>
                {!history?.labTests?.length && <tr><td colSpan={4} className="text-center py-12 text-slate-400">No lab tests</td></tr>}
                {history?.labTests?.map((t: any) => (
                  <tr key={t.id}>
                    <td><p className="font-medium">{t.testName}</p></td>
                    <td className="text-xs text-slate-500">{format(new Date(t.orderedAt), 'dd MMM yyyy')}</td>
                    <td className="text-xs text-slate-500">{t.resultedAt ? format(new Date(t.resultedAt), 'dd MMM yyyy') : '—'}</td>
                    <td><StatusBadge status={t.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'billing' && (
        <div className="card p-0">
          <div className="overflow-x-auto">
            <table className="hms-table">
              <thead><tr><th>Invoice</th><th>Amount</th><th>Status</th><th>Date</th><th></th></tr></thead>
              <tbody>
                {!history?.invoices?.length && <tr><td colSpan={5} className="text-center py-12 text-slate-400">No invoices</td></tr>}
                {history?.invoices?.map((inv: any) => (
                  <tr key={inv.id}>
                    <td className="font-mono text-xs">{inv.invoiceNo}</td>
                    <td className="font-semibold">₹{Number(inv.totalAmount).toFixed(0)}</td>
                    <td><StatusBadge status={inv.status} /></td>
                    <td className="text-xs text-slate-400">{format(new Date(inv.createdAt), 'dd MMM yyyy')}</td>
                    <td><button onClick={() => downloadInvoicePdf(inv.id, inv.invoiceNo)} className="btn-secondary py-1.5 px-2.5 text-xs"><Download className="w-3 h-3" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'admissions' && (
        <div className="space-y-3">
          {!history?.admissions?.length
            ? <div className="card text-center py-12 text-slate-400">No admissions</div>
            : history.admissions.map((adm: any) => (
                <div key={adm.id} className="card">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold">{adm.bed?.ward?.name} — Bed {adm.bed?.bedNumber}</p>
                      <p className="text-xs text-slate-400">Dr. {adm.doctor?.name}</p>
                    </div>
                    <StatusBadge status={adm.dischargedAt ? 'COMPLETED' : 'IN_PROGRESS'} />
                  </div>
                  <p className="text-sm text-slate-600 mt-2">{adm.reason}</p>
                  <div className="flex gap-4 mt-3 text-xs text-slate-400">
                    <span>Admitted: {format(new Date(adm.admittedAt), 'dd MMM yyyy')}</span>
                    {adm.dischargedAt && <span>Discharged: {format(new Date(adm.dischargedAt), 'dd MMM yyyy')}</span>}
                  </div>
                  {adm.dischargeSummary && <p className="text-xs text-slate-500 mt-2 p-2 bg-slate-50 rounded-lg">{adm.dischargeSummary}</p>}
                </div>
              ))
          }
        </div>
      )}
    </div>
  );
}
