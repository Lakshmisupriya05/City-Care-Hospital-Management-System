'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetcher } from '../../lib/api';
import { StatusBadge } from '../../components/shared/StatusBadge';
import { TableSkeleton } from '../../components/shared/LoadingSkeleton';
import { Search, Plus, Eye, Phone, Droplets } from 'lucide-react';
import Link from 'next/link';
import { differenceInYears, format } from 'date-fns';

const CAT_COLORS: Record<string,string> = { ADULT:'bg-blue-50 text-blue-700', PEDIATRIC:'bg-green-50 text-green-700', GERIATRIC:'bg-purple-50 text-purple-700', PREGNANT:'bg-pink-50 text-pink-700', NEWBORN:'bg-orange-50 text-orange-700' };

export default function PatientsPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const { data, isLoading } = useQuery({ queryKey: ['patients', search, category, page], queryFn: () => fetcher(`/patients?search=${search}&category=${category}&page=${page}&limit=15`), placeholderData: prev => prev });

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative w-72"><Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" /><input placeholder="Search name, ID, phone…" className="input pl-9" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} /></div>
          <select className="input w-40" value={category} onChange={e => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {['ADULT','PEDIATRIC','GERIATRIC','PREGNANT','NEWBORN'].map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <Link href="/patients/register" className="btn-primary"><Plus className="w-4 h-4" />Register Patient</Link>
      </div>
      <p className="text-sm text-slate-500">{data?.total || 0} patients found</p>
      {isLoading ? <TableSkeleton /> : (
        <div className="card p-0">
          <div className="overflow-x-auto">
            <table className="hms-table">
              <thead><tr><th>Patient</th><th>ID</th><th>Age/Gender</th><th>Blood</th><th>Contact</th><th>Category</th><th>Registered</th><th></th></tr></thead>
              <tbody>
                {!data?.patients?.length && <tr><td colSpan={8} className="text-center py-12 text-slate-400">No patients found</td></tr>}
                {data?.patients?.map((p: any) => (
                  <tr key={p.id}>
                    <td><div className="flex items-center gap-3"><div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-semibold text-xs">{p.name[0]}</div><span className="font-medium">{p.name}</span></div></td>
                    <td className="font-mono text-xs text-slate-500">{p.patientUid}</td>
                    <td>{differenceInYears(new Date(), new Date(p.dob))}y · {p.gender[0]}</td>
                    <td><span className="flex items-center gap-1 text-xs"><Droplets className="w-3 h-3 text-red-400" />{p.bloodGroup||'—'}</span></td>
                    <td><span className="flex items-center gap-1 text-xs text-slate-500"><Phone className="w-3 h-3" />{p.phone}</span></td>
                    <td><span className={`badge text-[11px] ${CAT_COLORS[p.category]||'bg-slate-100 text-slate-600'}`}>{p.category}</span></td>
                    <td className="text-xs text-slate-400">{format(new Date(p.createdAt),'dd MMM yyyy')}</td>
                    <td><Link href={`/patients/${p.id}`} className="btn-secondary py-1.5 px-3 text-xs"><Eye className="w-3 h-3" />View</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {(data?.pages||0) > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100">
              <p className="text-xs text-slate-500">Page {page} of {data?.pages}</p>
              <div className="flex gap-1">
                <button className="btn-secondary py-1.5 px-3 text-xs" disabled={page<=1} onClick={() => setPage(p=>p-1)}>Previous</button>
                <button className="btn-secondary py-1.5 px-3 text-xs" disabled={page>=data?.pages} onClick={() => setPage(p=>p+1)}>Next</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
