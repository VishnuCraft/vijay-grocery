'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

const DashboardPage = () => {
  const [stats, setStats] = useState<any>(null);
  const { admin } = useAuth();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/stats`, {
          headers: { Authorization: `Bearer ${admin?.token}` }
        });
        setStats(await res.json());
      } catch (err) {
        console.error('Failed to fetch stats', err);
      }
    };
    if (admin) fetchStats();
  }, [admin]);

  return (
    <div className="admin-dashboard">
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon orders">🛒</div>
          <div className="stat-info">
            <h4>Total Orders</h4>
            <p className="stat-value">{stats?.totalOrders || 0}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon products">📦</div>
          <div className="stat-info">
            <h4>Products</h4>
            <p className="stat-value">{stats?.totalProducts || 0}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon users">👥</div>
          <div className="stat-info">
            <h4>Total Users</h4>
            <p className="stat-value">{stats?.totalUsers || 0}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon revenue">💰</div>
          <div className="stat-info">
            <h4>Revenue</h4>
            <p className="stat-value">₹{Number(stats?.totalRevenue || 0).toFixed(2)}</p>
          </div>
        </div>
      </div>

      <style jsx>{`
        .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 2rem; }
        .stat-card { background: white; padding: 2rem; border-radius: 12px; display: flex; align-items: center; gap: 1.5rem; box-shadow: 0 4px 6px rgba(0,0,0,0.02); }
        .stat-icon { width: 60px; height: 60px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.8rem; }
        .stat-icon.orders { background: #e3f2fd; }
        .stat-icon.products { background: #f3e5f5; }
        .stat-icon.users { background: #e8f5e9; }
        .stat-icon.revenue { background: #fff3e0; }
        .stat-info h4 { color: #7f8c8d; font-size: 0.9rem; margin-bottom: 0.5rem; }
        .stat-value { font-size: 1.8rem; font-weight: 800; color: #2c3e50; }
      `}</style>
    </div>
  );
};

export default DashboardPage;
