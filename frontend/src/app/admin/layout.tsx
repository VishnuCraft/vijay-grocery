'use client';
import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { admin, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !admin && pathname !== '/admin/login') {
      router.push('/admin/login');
    }
  }, [admin, loading, pathname]);

  if (pathname === '/admin/login') return <>{children}</>;
  if (loading || !admin) return <div className="admin-loading">Verifying Admin Access...</div>;

  return (
    <div className="admin-panel">
      <aside className="admin-sidebar">
        <div className="admin-logo">
          Vijay <span>Admin</span>
        </div>
        <nav className="admin-nav">
          <Link href="/admin/dashboard" className={pathname === '/admin/dashboard' ? 'active' : ''}>Dashboard</Link>
          <Link href="/admin/categories" className={pathname === '/admin/categories' ? 'active' : ''}>Categories</Link>
          <Link href="/admin/products" className={pathname === '/admin/products' ? 'active' : ''}>Products</Link>
          <Link href="/admin/orders" className={pathname === '/admin/orders' ? 'active' : ''}>Orders</Link>
          <Link href="/admin/media" className={pathname === '/admin/media' ? 'active' : ''}>Media Gallery</Link>
          <Link href="/admin/coupons" className={pathname === '/admin/coupons' ? 'active' : ''}>Coupons</Link>
          <button onClick={logout} className="logout-btn">Logout</button>
        </nav>
      </aside>
      <main className="admin-main">
        <header className="admin-header">
          <h2>{pathname.split('/').pop()?.toUpperCase()}</h2>
          <div className="admin-user">Welcome, {admin.username}</div>
        </header>
        <div className="admin-content">
          {children}
        </div>
      </main>

      <style jsx>{`
        .admin-panel { display: flex; min-height: 100vh; background: #f4f7f6; }
        .admin-sidebar { width: 260px; background: #2c3e50; color: white; padding: 2rem 0; position: fixed; height: 100vh; }
        .admin-logo { padding: 0 2rem 3rem; font-size: 1.5rem; font-weight: 800; }
        .admin-logo span { color: #e67e22; }
        .admin-nav { display: flex; flex-direction: column; }
        .admin-nav :global(a), .logout-btn { padding: 1rem 2rem; color: #adb5bd; font-weight: 600; transition: 0.3s; }
        .admin-nav :global(a:hover) { background: #34495e; color: white; }
        .admin-nav :global(a.active) { background: #e67e22; color: white; }
        .logout-btn { background: none; text-align: left; color: #e74c3c; margin-top: 2rem; }
        .admin-main { flex-grow: 1; margin-left: 260px; }
        .admin-header { background: white; padding: 1.5rem 2rem; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 2px 5px rgba(0,0,0,0.05); }
        .admin-content { padding: 2rem; }
        .admin-loading { height: 100vh; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; font-weight: 700; color: #2c3e50; }
      `}</style>
    </div>
  );
}
