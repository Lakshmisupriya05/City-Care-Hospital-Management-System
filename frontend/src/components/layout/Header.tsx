'use client';
import { Bell, Search } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '../../store/auth.store';

const TITLES: Record<string, string> = {
  '/dashboard/admin': 'Admin Dashboard', '/dashboard/doctor': 'Doctor Dashboard',
  '/dashboard/patient': 'My Health Portal', '/patients': 'Patient Management',
  '/appointments': 'Appointments', '/ehr': 'Health Records', '/lab': 'Laboratory',
  '/billing': 'Billing & Payments', '/wards': 'Wards & Beds', '/staff': 'Staff Management',
  '/departments': 'Departments', '/chatbot': 'AI Assistant',
};

export function Header() {
  const pathname = usePathname();
  const user = useAuthStore(s => s.user);
  const title = TITLES[pathname] || Object.entries(TITLES).find(([k]) => pathname.startsWith(k))?.[1] || 'HMS';
  const displayName = user?.patient?.name || user?.doctor?.name || user?.staff?.name || user?.email || 'U';

  return (
    <header className="h-16 border-b border-slate-100 bg-white flex items-center justify-between px-6 flex-shrink-0">
      <div>
        <h1 className="text-base font-semibold text-slate-800">{title}</h1>
        <p className="text-xs text-slate-400">{new Date().toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}</p>
      </div>
      <div className="flex items-center gap-3">
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input type="text" placeholder="Search patients, doctors…" className="pl-9 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl w-64 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition-colors" />
        </div>
        <button className="relative w-9 h-9 flex items-center justify-center rounded-xl hover:bg-slate-100 transition-colors">
          <Bell className="w-4 h-4 text-slate-500" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-accent rounded-full" />
        </button>
        <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center text-white font-semibold text-sm">
          {displayName[0]?.toUpperCase()}
        </div>
      </div>
    </header>
  );
}
