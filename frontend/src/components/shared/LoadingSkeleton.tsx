export function TableSkeleton({ rows = 6, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="card p-0 overflow-hidden">
      <div className="p-4 bg-slate-50 border-b border-slate-100 flex gap-4">
        {Array.from({ length: cols }).map((_, i) => <div key={i} className="skeleton h-3 flex-1" />)}
      </div>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="px-4 py-3 border-b border-slate-50 flex gap-4">
          {Array.from({ length: cols }).map((_, j) => <div key={j} className="skeleton h-3 flex-1" />)}
        </div>
      ))}
    </div>
  );
}

export function CardSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="card h-28">
          <div className="skeleton h-3 w-24 mb-3" />
          <div className="skeleton h-7 w-16 mb-2" />
          <div className="skeleton h-3 w-20" />
        </div>
      ))}
    </div>
  );
}
