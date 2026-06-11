import { clsx } from 'clsx';
const MAP: Record<string, { label: string; cls: string }> = {
  CONFIRMED:      { label: 'Confirmed',    cls: 'bg-blue-50 text-blue-700' },
  COMPLETED:      { label: 'Completed',    cls: 'bg-green-50 text-green-700' },
  CANCELLED:      { label: 'Cancelled',    cls: 'bg-red-50 text-red-700' },
  PENDING:        { label: 'Pending',      cls: 'bg-amber-50 text-amber-700' },
  IN_PROGRESS:    { label: 'In Progress',  cls: 'bg-purple-50 text-purple-700' },
  NO_SHOW:        { label: 'No Show',      cls: 'bg-slate-100 text-slate-500' },
  AVAILABLE:      { label: 'Available',    cls: 'bg-emerald-50 text-emerald-700' },
  OCCUPIED:       { label: 'Occupied',     cls: 'bg-red-50 text-red-700' },
  MAINTENANCE:    { label: 'Maintenance',  cls: 'bg-orange-50 text-orange-700' },
  PAID:           { label: 'Paid',         cls: 'bg-green-50 text-green-700' },
  ISSUED:         { label: 'Issued',       cls: 'bg-blue-50 text-blue-700' },
  PARTIALLY_PAID: { label: 'Partial',      cls: 'bg-amber-50 text-amber-700' },
  OVERDUE:        { label: 'Overdue',      cls: 'bg-red-50 text-red-700' },
  ORDERED:        { label: 'Ordered',      cls: 'bg-blue-50 text-blue-700' },
  PROCESSING:     { label: 'Processing',   cls: 'bg-purple-50 text-purple-700' },
  SAMPLE_COLLECTED:{ label: 'Collected',   cls: 'bg-cyan-50 text-cyan-700' },
  DRAFT:          { label: 'Draft',        cls: 'bg-slate-100 text-slate-600' },
};
export function StatusBadge({ status }: { status: string }) {
  const s = MAP[status] || { label: status, cls: 'bg-slate-100 text-slate-600' };
  return <span className={clsx('badge', s.cls)}>{s.label}</span>;
}
