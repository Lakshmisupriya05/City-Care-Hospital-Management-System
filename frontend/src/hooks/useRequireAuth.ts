'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../store/auth.store';
import type { Role } from '../types';

export function useRequireAuth(allowedRoles?: Role[]) {
  const router = useRouter();
  const { isAuthenticated, user, loadProfile } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) { router.push('/auth/login'); return; }
    if (!user) { loadProfile(); return; }
    if (allowedRoles && user.role && !allowedRoles.includes(user.role)) {
      router.push('/auth/login');
    }
  }, [isAuthenticated, user]);

  return { user, isAuthenticated };
}
