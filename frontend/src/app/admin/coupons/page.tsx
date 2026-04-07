'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

const AdminCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState({
    code: '', discount_type: 'percentage', discount_value: '', min_purchase: '', 
    category_id: '', product_id: '', expiry_date: ''
  });
  const [loading, setLoading] = useState(false);
  const { admin } = useAuth();

  const API_URL = `${process.env.NEXT_PUBLIC_API_URL}/coupons`;

  const fetchData = async () => {
    setLoading(true);
    try {
      const authHeader = { Authorization: `Bearer ${admin?.token}` };
      const [cpRes, catRes, pRes] = await Promise.all([
        fetch(API_URL, { headers: authHeader }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories`),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/products`)
      ]);
      setCoupons(await cpRes.json());
      setCategories(await catRes.json());
      setProducts(await pRes.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (admin) fetchData(); }, [admin]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${admin?.token}`
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setFormData({ code: '', discount_type: 'percentage', discount_value: '', min_purchase: '', category_id: '', product_id: '', expiry_date: '' });
        fetchData();
        alert('Coupon created!');
      } else {
        const error = await res.json();
        alert(error.message);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const deleteCoupon = async (id: number) => {
    if (!confirm('Are you sure?')) return;
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${admin?.token}` }
      });
      if (res.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="admin-coupons">
      <div className="card mb-2">
        <h3>Create New Coupon</h3>
        <form onSubmit={handleSubmit} className="admin-form grid-2">
          <div className="form-group">
            <label>Coupon Code</label>
            <input type="text" value={formData.code} onChange={(e) => setFormData({...formData, code: e.target.value.toUpperCase()})} placeholder="e.g. SUMMER50" required />
          </div>
          <div className="form-group">
            <label>Discount Type</label>
            <select value={formData.discount_type} onChange={(e) => setFormData({...formData, discount_type: e.target.value as any})}>
              <option value="percentage">Percentage (%)</option>
              <option value="fixed">Fixed Amount (₹)</option>
            </select>
          </div>
          <div className="form-group">
            <label>Discount Value</label>
            <input type="number" value={formData.discount_value} onChange={(e) => setFormData({...formData, discount_value: e.target.value})} required />
          </div>
          <div className="form-group">
            <label>Min Purchase (₹)</label>
            <input type="number" value={formData.min_purchase} onChange={(e) => setFormData({...formData, min_purchase: e.target.value})} placeholder="0" />
          </div>
          <div className="form-group">
            <label>Apply to Category (Optional)</label>
            <select value={formData.category_id} onChange={(e) => setFormData({...formData, category_id: e.target.value})}>
              <option value="">All Categories</option>
              {categories.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Apply to Product (Optional)</label>
            <select value={formData.product_id} onChange={(e) => setFormData({...formData, product_id: e.target.value})}>
              <option value="">All Products</option>
              {products.map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Expiry Date</label>
            <input type="date" value={formData.expiry_date} onChange={(e) => setFormData({...formData, expiry_date: e.target.value})} />
          </div>
          <div className="form-actions full-width">
            <button type="submit" className="btn-primary">Create Coupon</button>
          </div>
        </form>
      </div>

      <div className="card">
        <h3>Active Coupons</h3>
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Discount</th>
                <th>Validity</th>
                <th>Constraints</th>
                <th>Expiry</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((c: any) => (
                <tr key={c.id}>
                  <td><strong>{c.code}</strong></td>
                  <td>{c.discount_type === 'percentage' ? `${c.discount_value}%` : `₹${c.discount_value}`}</td>
                  <td>Min. ₹{c.min_purchase}</td>
                  <td>
                    {c.product_name ? `Product: ${c.product_name}` : c.category_name ? `Category: ${c.category_name}` : 'Site-wide'}
                  </td>
                  <td>{c.expiry_date ? new Date(c.expiry_date).toLocaleDateString() : 'Never'}</td>
                  <td>
                    <button onClick={() => deleteCoupon(c.id)} className="delete-btn">Delete</button>
                  </td>
                </tr>
              ))}
              {coupons.length === 0 && <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem' }}>No coupons found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <style jsx>{`
        .card { background: white; padding: 2rem; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.02); }
        .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
        .full-width { grid-column: span 2; }
        .admin-table { width: 100%; border-collapse: collapse; margin-top: 1.5rem; }
        .admin-table th, .admin-table td { text-align: left; padding: 1rem; border-bottom: 1px solid #eee; }
        .delete-btn { color: var(--error); font-weight: 700; background: none; }
        @media (max-width: 600px) { .grid-2 { grid-template-columns: 1fr; } .full-width { grid-column: span 1; } }
      `}</style>
    </div>
  );
};

export default AdminCoupons;
