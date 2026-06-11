'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '../../store/auth.store';
import { clsx } from 'clsx';
import { LayoutDashboard, Users, Calendar, FileText, FlaskConical, CreditCard, BedDouble, UserCheck, Building2, MessageSquare, Bell, LogOut, Stethoscope, ChevronRight, Settings } from 'lucide-react';
import toast from 'react-hot-toast';

const NAV = [
  { label: 'Dashboard',     href: '/dashboard',     Icon: LayoutDashboard, roles: ['ADMIN','DOCTOR','NURSE','RECEPTIONIST','PATIENT'] },
  { label: 'Patients',      href: '/patients',       Icon: Users,           roles: ['ADMIN','DOCTOR','NURSE','RECEPTIONIST'] },
  { label: 'Appointments',  href: '/appointments',   Icon: Calendar,        roles: ['ADMIN','DOCTOR','NURSE','RECEPTIONIST','PATIENT'] },
  { label: 'Health Records',href: '/ehr',            Icon: FileText,        roles: ['ADMIN','DOCTOR','NURSE'] },
  { label: 'Lab Tests',     href: '/lab',            Icon: FlaskConical,    roles: ['ADMIN','DOCTOR','NURSE'] },
  { label: 'Billing',       href: '/billing',        Icon: CreditCard,      roles: ['ADMIN','RECEPTIONIST','PATIENT'] },
  { label: 'Wards & Beds',  href: '/wards',          Icon: BedDouble,       roles: ['ADMIN','NURSE','DOCTOR'] },
  { label: 'Staff',         href: '/staff',          Icon: UserCheck,       roles: ['ADMIN'] },
  { label: 'Departments',   href: '/departments',    Icon: Building2,       roles: ['ADMIN'] },
  { label: 'AI Assistant',  href: '/chatbot',        Icon: MessageSquare,   roles: ['ADMIN','DOCTOR','NURSE','RECEPTIONIST','PATIENT'] },
  { label: 'Notifications', href: '/notifications',  Icon: Bell,            roles: ['ADMIN','DOCTOR','NURSE','RECEPTIONIST','PATIENT'] },
  { label: 'Settings',      href: '/settings',       Icon: Settings,        roles: ['ADMIN'] },
];

const DASH_MAP: Record<string, string> = {
  ADMIN: '/dashboard/admin', DOCTOR: '/dashboard/doctor', NURSE: '/dashboard/doctor',
  RECEPTIONIST: '/dashboard/admin', PATIENT: '/dashboard/patient',
};

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const role = user?.role || 'PATIENT';
  const filteredNav = NAV.filter(n => n.roles.includes(role));
  const dashHref = DASH_MAP[role] || '/dashboard/patient';

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out');
    router.push('/auth/login');
  };

  const displayName = user?.patient?.name || user?.doctor?.name || user?.staff?.name || user?.email?.split('@')[0] || 'User';

  return (
    <aside className="flex flex-col w-64 min-h-screen bg-white border-r border-slate-100 px-4 py-6 flex-shrink-0">
      <div className="flex items-center gap-3 px-2 mb-8">
        <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center">
          <Stethoscope className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="font-bold text-slate-900 text-sm">City Care</p>
          <p className="text-xs text-slate-400">Hospital System</p>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto">
        {filteredNav.map(({ label, href, Icon }) => {
          const resolvedHref = href === '/dashboard' ? dashHref : href;
          const isActive = pathname.startsWith(href === '/dashboard' ? dashHref : href);
          return (
            <Link key={href} href={resolvedHref} className={clsx('nav-item', { active: isActive })}>
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span className="flex-1 truncate">{label}</span>
              {isActive && <ChevronRight className="w-3 h-3 opacity-50" />}
            </Link>
          );
        })}
      </nav>

      <div className="mt-6 border-t border-slate-100 pt-4">
        <div className="flex items-center gap-3 px-2 mb-3">
          <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-primary font-semibold text-sm">
            {displayName[0]?.toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-800 truncate">{displayName}</p>
            <p className="text-xs text-slate-400 capitalize">{role.toLowerCase().replace('_',' ')}</p>
          </div>
        </div>
        <button onClick={handleLogout} className="nav-item w-full text-red-500 hover:bg-red-50 hover:text-red-600">
          <LogOut className="w-4 h-4" /> Sign out
        </button>
      </div>
    </aside>
  );
}
