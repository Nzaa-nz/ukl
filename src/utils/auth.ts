import Cookies from 'js-cookie';

export interface User {
  id: number;
  username: string;
  role: 'ADMIN' | 'PENUMPANG';
}

export const setAuthToken = (token: string) => {
  Cookies.set('token', token, { expires: 7 });
};

export const setUser = (user: User) => {
  Cookies.set('user', JSON.stringify(user), { expires: 7 });
};

export const getToken = (): string | undefined => {
  return Cookies.get('token');
};

export const getUser = (): User | null => {
  if (typeof window === 'undefined') return null;
  const userStr = Cookies.get('user');
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
};

export const isAuthenticated = (): boolean => {
  if (typeof window === 'undefined') return false;
  return !!getToken();
};

export const isAdmin = (): boolean => {
  const user = getUser();
  return user?.role === 'ADMIN';
};

export const logout = () => {
  Cookies.remove('token');
  Cookies.remove('user');
  if (typeof window !== 'undefined') {
    window.location.href = '/login';
  }
};