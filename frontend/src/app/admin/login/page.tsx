'use client';
import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';

const AdminLoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { adminLogin } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (res.ok) {
        adminLogin(data);
      } else {
        setError(data.message || 'Login failed');
      }
    } catch (err) {
      setError('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="admin-login-container">
      <div className="auth-card">
        <h2 className="admin-title">Admin Control <span>Panel</span></h2>
        <p>Enter your credentials to manage the store</p>
        {error && <div className="error-box">{error}</div>}
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group mb-1">
            <label>Username</label>
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required />
          </div>
          <div className="form-group mb-2">
            <label>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <button type="submit" className="btn-admin w-100" disabled={loading}>
            {loading ? 'Authenticating...' : 'Login to Dashboard'}
          </button>
        </form>
      </div>

      <style jsx>{`
        .admin-login-container { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: #1a1a1a; }
        .auth-card { background: white; padding: 3rem; border-radius: 12px; width: 100%; max-width: 400px; text-align: center; }
        .admin-title { font-weight: 800; font-size: 1.8rem; margin-bottom: 0.5rem; color: #333; }
        .admin-title span { color: #e67e22; }
        .error-box { background: #fee2e2; color: #dc2626; padding: 0.8rem; border-radius: 6px; margin-bottom: 1.5rem; font-size: 0.9rem; }
        .btn-admin { background: #333; color: white; padding: 1rem; font-weight: 700; border-radius: 8px; font-size: 1.1rem; }
        .btn-admin:hover { background: #000; }
        .w-100 { width: 100%; }
        label { display: block; text-align: left; margin-bottom: 0.5rem; font-weight: 600; }
      `}</style>
    </main>
  );
};

export default AdminLoginPage;
