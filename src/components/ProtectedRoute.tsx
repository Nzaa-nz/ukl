'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    
    console.log('🔒 ProtectedRoute - Token:', token ? 'ADA' : 'TIDAK');
    console.log('🔒 ProtectedRoute - User:', userStr);
    
    if (!token || !userStr) {
      console.log('🔒 ProtectedRoute - Redirect ke login');
      router.push('/login');
      return;
    }
    
    setIsAuthenticated(true);
  }, [router]);

  if (isAuthenticated === null) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return <>{children}</>;
}