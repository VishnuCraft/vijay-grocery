'use client';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { admin, impersonateUser } = useAuth();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/users`, {
        headers: { Authorization: `Bearer ${admin.token}` }
      });
      const data = await res.json();
      setUsers(data);
    } catch (err) {
      console.error('Failed to fetch users:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchUser = async (userId: number) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/switch-user/${userId}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${admin.token}` }
      });
      const data = await res.json();
      if (res.ok) {
        impersonateUser(data);
      } else {
        alert(data.message || 'Failed to switch user');
      }
    } catch (err) {
      console.error('Switch user error:', err);
      alert('Error switching user');
    }
  };

  if (loading) return <div>Loading Users...</div>;

  return (
    <div className="users-page">
      <div className="admin-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Joined At</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id}>
                <td>{user.id}</td>
                <td style={{ fontWeight: 600 }}>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.phone}</td>
                <td>{new Date(user.created_at).toLocaleDateString()}</td>
                <td>
                  <button 
                    onClick={() => handleSwitchUser(user.id)} 
                    className="switch-btn"
                  >
                    Switch to Account
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <style jsx>{`
        .admin-card { background: white; padding: 1.5rem; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
        .admin-table { width: 100%; border-collapse: collapse; }
        .admin-table th, .admin-table td { padding: 1rem; text-align: left; border-bottom: 1px solid #eee; }
        .admin-table th { color: #7f8c8d; font-size: 0.9rem; text-transform: uppercase; }
        .switch-btn { 
          background: #3498db; color: white; border: none; padding: 0.5rem 1rem; 
          border-radius: 4px; cursor: pointer; font-weight: 600; font-size: 0.85rem;
          transition: 0.2s;
        }
        .switch-btn:hover { background: #2980b9; }
      `}</style>
    </div>
  );
}
