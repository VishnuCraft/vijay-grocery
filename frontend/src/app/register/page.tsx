'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      return setError('Passwords do not match');
    }
    
    setLoading(true);
    setError('');

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          password: formData.password
        }),
      });
      const data = await res.json();
      if (res.ok) {
        login(data);
      } else {
        setError(data.message || 'Registration failed');
      }
    } catch (err) {
      setError('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header />
      <main className="container auth-container">
        <div className="auth-card">
          <h2>Create Account</h2>
          <p>Join Vijay Grocery for fresh deliveries</p>
          {error && <div className="error-box">{error}</div>}
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange} required placeholder="John Doe" />
            </div>
            <div className="form-group grid-2-col">
              <div>
                <label>Email</label>
                <input type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="email@example.com" />
              </div>
              <div>
                <label>Phone</label>
                <input type="tel" name="phone" value={formData.phone} onChange={handleChange} required placeholder="9876543210" />
              </div>
            </div>
            <div className="form-group grid-2-col">
              <div>
                <label>Password</label>
                <input type="password" name="password" value={formData.password} onChange={handleChange} required placeholder="••••••••" />
              </div>
              <div>
                <label>Confirm Password</label>
                <input type="password" name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required placeholder="••••••••" />
              </div>
            </div>
            <button type="submit" className="btn-primary w-100" disabled={loading}>
              {loading ? 'Creating Account...' : 'Register'}
            </button>
          </form>
          <div className="auth-footer">
            Already have an account? <Link href="/login">Login here</Link>
          </div>
        </div>
      </main>
      <Footer />

      <style jsx>{`
        .auth-container { min-height: 85vh; display: flex; align-items: center; justify-content: center; padding: 2rem 0; }
        .auth-card { background: white; padding: 2.5rem; border-radius: var(--border-radius); box-shadow: var(--shadow); width: 100%; max-width: 550px; text-align: center; }
        .auth-card h2 { margin-bottom: 0.5rem; color: var(--text-main); }
        .auth-card p { margin-bottom: 2rem; color: var(--text-muted); }
        .auth-form { text-align: left; }
        .form-group { margin-bottom: 1.2rem; }
        .form-group label { display: block; margin-bottom: 0.4rem; font-weight: 500; font-size: 0.9rem; }
        .grid-2-col { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
        .error-box { background: #fee2e2; color: var(--error); padding: 0.8rem; border-radius: 8px; margin-bottom: 1.5rem; font-size: 0.85rem; }
        .w-100 { width: 100%; }
        .auth-footer { margin-top: 2rem; font-size: 0.9rem; color: var(--text-muted); }
        .auth-footer :global(a) { color: var(--primary); font-weight: 600; }
        @media (max-width: 600px) { .grid-2-col { grid-template-columns: 1fr; } }
      `}</style>
    </>
  );
};

export default RegisterPage;
