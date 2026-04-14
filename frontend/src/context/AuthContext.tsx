'use client';
import { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  token: string;
  profile_image?: string;
  isAdmin?: boolean;
}

interface AuthContextType {
  user: User | null;
  admin: any | null;
  login: (userData: User) => void;
  adminLogin: (adminData: any) => void;
  logout: () => void;
  loading: boolean;
  isImpersonating: boolean;
  impersonateUser: (userData: User) => void;
  stopImpersonating: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [admin, setAdmin] = useState<any | null>(null);
  const [isImpersonating, setIsImpersonating] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const savedAdmin = localStorage.getItem('admin');
    const impersonating = localStorage.getItem('isImpersonating') === 'true';

    if (savedUser) setUser(JSON.parse(savedUser));
    if (savedAdmin) setAdmin(JSON.parse(savedAdmin));
    setIsImpersonating(impersonating);
    setLoading(false);
  }, []);

  const login = (userData: User) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    router.push('/');
  };

  const adminLogin = (adminData: any) => {
    setAdmin(adminData);
    localStorage.setItem('admin', JSON.stringify(adminData));
    router.push('/admin/dashboard');
  };

  const logout = () => {
    setUser(null);
    setAdmin(null);
    setIsImpersonating(false);
    localStorage.removeItem('user');
    localStorage.removeItem('admin');
    localStorage.removeItem('isImpersonating');
    router.push('/login');
  };

  const impersonateUser = (userData: User) => {
    setIsImpersonating(true);
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('isImpersonating', 'true');
    router.push('/');
  };

  const stopImpersonating = () => {
    setIsImpersonating(false);
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('isImpersonating');
    router.push('/admin/users');
  };

  return (
    <AuthContext.Provider value={{ 
      user, admin, login, adminLogin, logout, loading, 
      isImpersonating, impersonateUser, stopImpersonating 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
