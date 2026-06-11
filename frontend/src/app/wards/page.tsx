'use client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fetcher } from '../../lib/api';
import { BedDouble, AlertCircle } from 'lucide-react';
import { clsx } from 'clsx';
import { useEffect } from 'react';
import { getSocket } from '../../lib/socket';
import { useAuthStore } from '../../store/auth.store';

export default function WardsPage() {
  const qc = useQueryClient();
  const { isAuthenticated } = useAuthStore();
  const { data: wards = [], isLoading } = useQuery({ queryKey:['wards'], queryFn:()=>fetcher('/wards') });

  useEffect(() => {
    if (!isAuthenticated) return;
    const s = getSocket();
    s.on('bed_status_updated', () => qc.invalidateQueries({queryKey:['wards']}));
    return () => { s.off('bed_status_updated'); };
  }, [isAuthenticated]);

  const total = wards.reduce((s:number,w:any)=>s+w.totalBeds,0);
  const occupied = wards.reduce((s:number,w:any)=>s+(w.occupiedBeds||0),0);
  const rate = total ? Math.round((occupied/total)*100) : 0;

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="grid grid-cols-3 gap-4">
        {[{label:'Total Beds',value:total,color:'text-slate-900'},{label:'Occupied',value:occupied,color:'text-accent'},{label:'Available',value:total-occupied,color:'text-green-600'}].map(s=>(
          <div key={s.label} className="card text-center py-4"><p className={`text-2xl font-bold ${s.color}`}>{s.value}</p><p className="text-xs text-slate-500 mt-0.5">{s.label}</p></div>
        ))}
      </div>
      {rate > 80 && <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-100 rounded-xl text-red-700 text-sm"><AlertCircle className="w-4 h-4 flex-shrink-0" />High occupancy: {rate}% beds occupied. Consider discharge planning.</div>}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">{Array.from({length:6}).map((_,i)=><div key={i} className="card h-48 skeleton" />)}</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {wards.map((ward:any) => {
            const occ = ward.occupiedBeds||0;
            const avail = ward.availableBeds||(ward.totalBeds-occ);
            const pct = ward.totalBeds ? Math.round((occ/ward.totalBeds)*100) : 0;
            return (
              <div key={ward.id} className="card space-y-4">
                <div className="flex items-start justify-between">
                  <div><h3 className="font-semibold">{ward.name}</h3><p className="text-xs text-slate-400">{ward.department?.name} · Floor {ward.floorNo||1}</p></div>
                  <span className={clsx('badge text-xs', pct>80?'bg-red-50 text-red-600':pct>60?'bg-amber-50 text-amber-600':'bg-green-50 text-green-600')}>{pct}% full</span>
                </div>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs text-slate-500"><span>{occ} occupied</span><span>{avail} available</span></div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden"><div className={clsx('h-full rounded-full transition-all duration-500', pct>80?'bg-accent':pct>60?'bg-amber-400':'bg-green-500')} style={{width:`${pct}%`}} /></div>
                </div>
                <div className="grid grid-cols-6 gap-1.5">
                  {Array.from({length:ward.totalBeds}).map((_,i)=>{
                    const isOcc = i < occ;
                    return <div key={i} title={`Bed ${i+1} — ${isOcc?'Occupied':'Available'}`} className={clsx('aspect-square rounded-md flex items-center justify-center', isOcc?'bg-red-100 border border-red-200':'bg-green-100 border border-green-200')}><BedDouble className={clsx('w-3 h-3', isOcc?'text-accent':'text-green-600')} /></div>;
                  })}
                </div>
                <div className="flex gap-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1"><span className="w-2 h-2 bg-green-200 border border-green-400 rounded-sm" />Available</span>
                  <span className="flex items-center gap-1"><span className="w-2 h-2 bg-red-200 border border-red-400 rounded-sm" />Occupied</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
