import { clsx } from 'clsx';
import type { LucideIcon } from 'lucide-react';
interface Props { title: string; value: string; icon: LucideIcon; color: 'blue'|'purple'|'teal'|'amber'|'red'|'green'; change?: string; }
const cm = { blue:{ring:'bg-blue-100',icon:'text-blue-600'}, purple:{ring:'bg-purple-100',icon:'text-purple-600'}, teal:{ring:'bg-teal-100',icon:'text-teal-600'}, amber:{ring:'bg-amber-100',icon:'text-amber-600'}, red:{ring:'bg-red-100',icon:'text-red-600'}, green:{ring:'bg-green-100',icon:'text-green-600'} };
export function StatsCard({ title, value, icon: Icon, color, change }: Props) {
  const c = cm[color];
  return (
    <div className="card-hover cursor-default">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500 mb-1">{title}</p>
          <p className="text-2xl font-bold text-slate-900">{value}</p>
          {change && <p className="text-xs text-slate-400 mt-1">{change}</p>}
        </div>
        <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center', c.ring)}>
          <Icon className={clsx('w-5 h-5', c.icon)} />
        </div>
      </div>
    </div>
  );
}
