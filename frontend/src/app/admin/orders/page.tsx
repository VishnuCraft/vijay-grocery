'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { admin } = useAuth();

  const API_URL = `${process.env.NEXT_PUBLIC_API_URL}/orders`;

  const fetchOrders = async () => {
    try {
      const res = await fetch(API_URL, {
        headers: { Authorization: `Bearer ${admin?.token}` }
      });
      setOrders(await res.json());
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (admin) fetchOrders(); }, [admin]);

  const updateStatus = async (id: number, status: string) => {
    try {
      const res = await fetch(`${API_URL}/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${admin?.token}`
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) fetchOrders();
    } catch (err) { console.error(err); }
  };

  return (
    <div className="admin-orders">
      <div className="card">
        <h3>Customer Orders</h3>
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Customer</th>
                <th>Total</th>
                <th>Method</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order: any) => (
                <tr key={order.id}>
                  <td># {order.id}</td>
                  <td><strong>{order.user_name}</strong></td>
                  <td>
                    <div>₹{order.total_price}</div>
                    {order.discount_amount > 0 && (
                      <small style={{ color: 'var(--primary)' }}>-₹{order.discount_amount} ({order.coupon_code})</small>
                    )}
                  </td>
                  <td>{order.payment_method}</td>
                  <td><span className={`status-pill ${order.status.toLowerCase()}`}>{order.status}</span></td>
                  <td>{new Date(order.created_at).toLocaleDateString()}</td>
                  <td>
                    <select 
                      value={order.status} 
                      onChange={(e) => updateStatus(order.id, e.target.value)}
                      className="status-select"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Processing">Processing</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <style jsx>{`
        .card { background: white; padding: 2rem; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.02); }
        .admin-table { width: 100%; border-collapse: collapse; margin-top: 1.5rem; }
        .admin-table th, .admin-table td { text-align: left; padding: 1rem; border-bottom: 1px solid #eee; }
        .status-pill { padding: 0.3rem 0.8rem; border-radius: 20px; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; }
        .status-pill.pending { background: #fff8e1; color: #ffa000; }
        .status-pill.processing { background: #e3f2fd; color: #1976d2; }
        .status-pill.delivered { background: #e8f5e9; color: #388e3c; }
        .status-pill.cancelled { background: #fee2e2; color: #d32f2f; }
        .status-select { padding: 0.4rem; border-radius: 6px; border: 1px solid #ddd; font-size: 0.85rem; }
      `}</style>
    </div>
  );
};

export default AdminOrders;
