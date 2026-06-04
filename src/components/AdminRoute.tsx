'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminRoute({ children }: { children: React.ReactNode }) {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    
    console.log('👑 AdminRoute - Token:', token ? 'ADA' : 'TIDAK');
    console.log('👑 AdminRoute - User:', userStr);
    
    if (!token || !userStr) {
      console.log('👑 AdminRoute - Redirect ke login (no token/user)');
      router.push('/login');
      return;
    }
    
    try {
      const user = JSON.parse(userStr);
      console.log('👑 AdminRoute - Role:', user.role);
      
      if (user.role !== 'ADMIN') {
        console.log('👑 AdminRoute - Bukan admin, redirect ke dashboard');
        router.push('/dashboard');
        return;
      }
      
      console.log('👑 AdminRoute - Admin terverifikasi ✅');
      setIsAdmin(true);
    } catch (e) {
      console.error('👑 AdminRoute - Error parse user:', e);
      router.push('/login');
    }
  }, [router]);

  if (isAdmin === null) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!isAdmin) {
    return null;
  }

  return <>{children}</>;
}