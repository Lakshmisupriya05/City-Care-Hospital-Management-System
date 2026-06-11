'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetcher } from '../../lib/api';
import { Bell, CheckCheck, Mail, MessageSquare, Smartphone } from 'lucide-react';
import { format } from 'date-fns';
import { clsx } from 'clsx';

const CHANNEL_ICONS: Record<string, any> = {
  EMAIL: Mail, SMS: Smartphone, IN_APP: Bell,
};

const STATUS_COLORS: Record<string, string> = {
  SENT: 'bg-green-50 text-green-700',
  PENDING: 'bg-amber-50 text-amber-700',
  FAILED: 'bg-red-50 text-red-700',
};

export default function NotificationsPage() {
  const { data: notifs = [], isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => fetcher('/notifications'),
    refetchInterval: 30000,
  });

  const sent   = notifs.filter((n: any) => n.status === 'SENT').length;
  const failed = notifs.filter((n: any) => n.status === 'FAILED').length;
  const pending = notifs.filter((n: any) => n.status === 'PENDING').length;

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Sent',    value: sent,    color: 'text-green-600' },
          { label: 'Pending', value: pending, color: 'text-amber-600' },
          { label: 'Failed',  value: failed,  color: 'text-red-500'   },
        ].map(s => (
          <div key={s.label} className="card text-center py-4">
            <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => <div key={i} className="card h-20 skeleton" />)}
        </div>
      ) : !notifs.length ? (
        <div className="card flex flex-col items-center justify-center py-16 text-slate-400">
          <Bell className="w-12 h-12 mb-3 opacity-30" />
          <p>No notifications yet</p>
        </div>
      ) : (
        <div className="card p-0 divide-y divide-slate-50">
          {notifs.map((n: any) => {
            const Icon = CHANNEL_ICONS[n.channel] || Bell;
            return (
              <div key={n.id} className="flex items-start gap-4 p-4 hover:bg-slate-50 transition-colors">
                <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Icon className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium text-sm text-slate-800 truncate">{n.title}</p>
                    <span className={clsx('badge text-[10px] flex-shrink-0', STATUS_COLORS[n.status] || 'bg-slate-100 text-slate-500')}>
                      {n.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{n.body}</p>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="badge bg-slate-100 text-slate-500 text-[10px]">{n.channel}</span>
                    <span className="text-[10px] text-slate-400">
                      {n.sentAt ? format(new Date(n.sentAt), 'dd MMM yyyy, hh:mm a') : format(new Date(n.createdAt), 'dd MMM yyyy, hh:mm a')}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
