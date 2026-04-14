'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { admin, loading, logout, isImpersonating } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading) {
      if (!admin && pathname !== '/admin/login') {
        router.push('/admin/login');
      } else if (admin && isImpersonating && pathname !== '/admin/login') {
        router.push('/');
      }
    }
  }, [admin, loading, pathname, isImpersonating]);

  // Close sidebar on navigation
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [pathname]);

  if (pathname === '/admin/login') return <>{children}</>;
  if (loading || !admin || (isImpersonating && pathname !== '/admin/login')) {
    return <div className="admin-loading">Verifying Access...</div>;
  }

  return (
    <div className="admin-panel">
      {/* Mobile Backdrop */}
      {isSidebarOpen && <div className="admin-backdrop" onClick={() => setIsSidebarOpen(false)}></div>}

      <aside className={`admin-sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="admin-sidebar-header">
          <div className="admin-logo">
            Vijay <span>Admin</span>
          </div>
          <button className="admin-close-btn" onClick={() => setIsSidebarOpen(false)}>×</button>
        </div>
        <nav className="admin-nav">
          <Link href="/admin/dashboard" className={pathname === '/admin/dashboard' ? 'active' : ''}>Dashboard</Link>
          <Link href="/admin/categories" className={pathname === '/admin/categories' ? 'active' : ''}>Categories</Link>
          <Link href="/admin/products" className={pathname === '/admin/products' ? 'active' : ''}>Products</Link>
          <Link href="/admin/orders" className={pathname === '/admin/orders' ? 'active' : ''}>Orders</Link>
          <Link href="/admin/users" className={pathname === '/admin/users' ? 'active' : ''}>Users</Link>
          <Link href="/admin/media" className={pathname === '/admin/media' ? 'active' : ''}>Media Gallery</Link>
          <Link href="/admin/coupons" className={pathname === '/admin/coupons' ? 'active' : ''}>Coupons</Link>
          <button onClick={logout} className="logout-btn">Logout</button>
        </nav>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div className="header-left">
            <button className="admin-menu-toggle" onClick={() => setIsSidebarOpen(true)}>☰</button>
            <h2>{pathname.split('/').pop()?.toUpperCase() || 'DASHBOARD'}</h2>
          </div>
          <div className="admin-user">Welcome, {admin.username}</div>
        </header>
        <div className="admin-content">
          {children}
        </div>
      </main>

      <style jsx>{`
        .admin-panel { display: flex; min-height: 100vh; background: #f4f7f6; }
        
        .admin-sidebar { 
          width: 260px; background: #2c3e50; color: white; padding: 2rem 0; position: fixed; 
          height: 100vh; z-index: 1000; transition: left 0.3s ease; 
        }
        .admin-sidebar-header { display: flex; justify-content: space-between; align-items: center; }
        .admin-close-btn { display: none; background: none; color: white; font-size: 2rem; padding: 0 1.5rem; }
        
        .admin-logo { padding: 0 2rem 3rem; font-size: 1.5rem; font-weight: 800; }
        .admin-logo span { color: #e67e22; }
        
        .admin-nav { display: flex; flex-direction: column; }
        .admin-nav :global(a), .logout-btn { padding: 1rem 2rem; color: #adb5bd; font-weight: 600; transition: 0.3s; }
        .admin-nav :global(a:hover) { background: #34495e; color: white; }
        .admin-nav :global(a.active) { background: #e67e22; color: white; }
        .logout-btn { background: none; text-align: left; color: #e74c3c; margin-top: 2rem; }
        
        .admin-main { flex-grow: 1; margin-left: 260px; width: calc(100% - 260px); }
        .admin-header { background: white; padding: 1.2rem 2rem; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 2px 5px rgba(0,0,0,0.05); sticky; top: 0; z-index: 100; }
        .header-left { display: flex; align-items: center; gap: 1rem; }
        .admin-menu-toggle { display: none; font-size: 1.5rem; background: none; color: #2c3e50; }
        
        .admin-content { padding: 2rem; }
        .admin-loading { height: 100vh; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; font-weight: 700; color: #2c3e50; }
        
        .admin-backdrop { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); z-index: 999; }

        @media (max-width: 992px) {
          .admin-sidebar { left: -260px; }
          .admin-sidebar.open { left: 0; }
          .admin-main { margin-left: 0; width: 100%; }
          .admin-menu-toggle, .admin-close-btn { display: block; }
          .admin-header { padding: 1rem; }
          .admin-content { padding: 1.5rem; }
          .admin-logo { padding-bottom: 0; }
          .admin-sidebar-header { margin-bottom: 2rem; }
        }
      `}</style>
    </div>
  );
}
