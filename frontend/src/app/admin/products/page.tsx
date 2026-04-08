'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import MediaPicker from '@/components/MediaPicker';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    name: '', category_id: '', price: '', stock: '', description: '', image: '', tags: '',
    variations: [] as { name: string, price: string, stock: string }[],
    attributes: {} as Record<string, string>
  });
  const [newAttr, setNewAttr] = useState({ key: '', value: '' });
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const { admin } = useAuth();

  const API_URL = `${process.env.NEXT_PUBLIC_API_URL}/products`;

  const fetchData = async () => {
    const [pRes, cRes] = await Promise.all([
      fetch(API_URL),
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories`)
    ]);
    const prodData = await pRes.json();
    setProducts(prodData);
    setCategories(await cRes.json());
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = editId ? 'PUT' : 'POST';
    const url = editId ? `${API_URL}/${editId}` : API_URL;

    try {
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${admin?.token}`
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        const product = await res.json();
        const productId = editId || product.id;

        // Save Variations
        if (formData.variations.length > 0) {
          await fetch(`${process.env.NEXT_PUBLIC_API_URL}/variations/product/${productId}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${admin?.token}` }
          });
          
          for (const v of formData.variations) {
            await fetch(`${process.env.NEXT_PUBLIC_API_URL}/variations`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${admin?.token}`
              },
              body: JSON.stringify({ ...v, product_id: productId })
            });
          }
        }

        setFormData({ name: '', category_id: '', price: '', stock: '', description: '', image: '', tags: '', variations: [], attributes: {} });
        setEditId(null);
        fetchData();
      }
    } catch (err) { console.error(err); }
  };

  const addVariation = () => {
    setFormData({...formData, variations: [...formData.variations, { name: '', price: '', stock: '' }]});
  };

  const removeVariation = (index: number) => {
    setFormData({...formData, variations: formData.variations.filter((_, i) => i !== index)});
  };

  const updateVariation = (index: number, field: string, value: string) => {
    const updated = [...formData.variations];
    (updated[index] as any)[field] = value;
    setFormData({...formData, variations: updated});
  };

  const addAttribute = () => {
    if (!newAttr.key || !newAttr.value) return;
    setFormData({
      ...formData, 
      attributes: { ...formData.attributes, [newAttr.key]: newAttr.value }
    });
    setNewAttr({ key: '', value: '' });
  };

  const removeAttribute = (key: string) => {
    const updated = { ...formData.attributes };
    delete updated[key];
    setFormData({ ...formData, attributes: updated });
  };

  const deleteProduct = async (id: number) => {
    if (!confirm('Are you sure?')) return;
    await fetch(`${API_URL}/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${admin?.token}` }
    });
    fetchData();
  };

  return (
    <div className="admin-products">
      {showMediaPicker && (
        <MediaPicker 
          onSelect={(url) => { setFormData({...formData, image: url}); setShowMediaPicker(false); }} 
          onClose={() => setShowMediaPicker(false)} 
        />
      )}
      <div className="card mb-2">
        <h3>{editId ? 'Edit' : 'Add New'} Product</h3>
        <form onSubmit={handleSubmit} className="admin-form grid-2">
          <div className="form-group">
            <label>Product Name</label>
            <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
          </div>
          <div className="form-group">
            <label>Category</label>
            <select value={formData.category_id} onChange={(e) => setFormData({...formData, category_id: e.target.value})} required>
              <option value="">Select Category</option>
              {categories.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Base Price (₹)</label>
            <input type="number" step="0.01" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} required />
          </div>
          <div className="form-group">
            <label>Base Stock Quantity</label>
            <input type="number" value={formData.stock} onChange={(e) => setFormData({...formData, stock: e.target.value})} required />
          </div>
          
          <div className="form-group full-width">
            <label>Search Tags (comma separated, e.g. chaval, basmati, grain)</label>
            <input type="text" value={formData.tags} onChange={(e) => setFormData({...formData, tags: e.target.value})} placeholder="synonyms, keywords..." />
          </div>

          <div className="form-group full-width variations-section">
            <div className="flex-between items-center mb-1">
              <label>Product Variations (Weight/Size)</label>
              <button type="button" onClick={addVariation} className="btn-outline btn-sm">+ Add Variation</button>
            </div>
            {formData.variations.map((v, i) => (
              <div key={i} className="variation-row flex gap-1 mb-1 items-center">
                <input type="text" placeholder="Name (e.g. 5kg)" value={v.name} onChange={(e) => updateVariation(i, 'name', e.target.value)} required />
                <input type="number" placeholder="Price" value={v.price} onChange={(e) => updateVariation(i, 'price', e.target.value)} required />
                <input type="number" placeholder="Stock" value={v.stock} onChange={(e) => updateVariation(i, 'stock', e.target.value)} required />
                <button type="button" onClick={() => removeVariation(i)} className="text-error">×</button>
              </div>
            ))}
          </div>

          <div className="form-group full-width attributes-section">
            <label>Product Specifications (Category-specific fields)</label>
            <div className="attr-input flex gap-1 mb-1">
              <input type="text" placeholder="Key (e.g. Origin)" value={newAttr.key} onChange={(e) => setNewAttr({...newAttr, key: e.target.value})} />
              <input type="text" placeholder="Value (e.g. India)" value={newAttr.value} onChange={(e) => setNewAttr({...newAttr, value: e.target.value})} />
              <button type="button" onClick={addAttribute} className="btn-outline">Add</button>
            </div>
            <div className="attr-list">
              {Object.entries(formData.attributes).map(([k, v]) => (
                <div key={k} className="attr-tag btn-sm btn-outline inline-flex items-center gap-1 mb-1 mr-1">
                  <span><strong>{k}:</strong> {v}</span>
                  <button type="button" onClick={() => removeAttribute(k)} className="text-error">&times;</button>
                </div>
              ))}
            </div>
          </div>

          <div className="form-group full-width">
            <label>Product Image</label>
            <div className="flex-start gap-1 items-center">
              {formData.image && <img src={formData.image} className="preview-img" alt="Preview" />}
              <button type="button" onClick={() => setShowMediaPicker(true)} className="btn-outline">
                {formData.image ? 'Change Image' : 'Select Image'}
              </button>
            </div>
          </div>
          <div className="form-group full-width">
            <label>Description</label>
            <textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} rows={3} />
          </div>
          <div className="form-actions full-width">
            <button type="submit" className="btn-primary">{editId ? 'Update' : 'Add'} Product</button>
            {editId && <button onClick={() => {setEditId(null); setFormData({name: '', category_id: '', price: '', stock: '', description: '', image: '', tags: '', variations: [], attributes: {}});}} className="btn-outline ml-1">Cancel</button>}
          </div>
        </form>
      </div>

      <div className="card">
        <h3>Product Inventory</h3>
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p: any) => (
                <tr key={p.id}>
                  <td><img src={p.image || '/placeholder.png'} className="table-img" /></td>
                  <td><strong>{p.name}</strong></td>
                  <td>{p.category_name}</td>
                  <td>₹{p.price}</td>
                  <td><span className={p.stock < 10 ? 'low-stock' : ''}>{p.stock}</span></td>
                  <td>
                    <button onClick={() => {
                      setEditId(p.id); 
                      setFormData({
                        name: p.name, 
                        category_id: p.category_id, 
                        price: p.price, 
                        stock: p.stock, 
                        description: p.description || '', 
                        image: p.image || '',
                        tags: p.tags || '',
                        variations: p.variations || [],
                        attributes: p.attributes || {}
                      });
                    }} className="edit-btn">Edit</button>
                    <button onClick={() => deleteProduct(p.id)} className="delete-btn">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <style jsx>{`
        .card { background: white; padding: 2rem; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.02); }
        .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
        .full-width { grid-column: span 2; }
        
        .variations-section, .attributes-section { background: #f9f9f9; padding: 1.5rem; border-radius: 8px; border: 1px solid #eee; margin-top: 1rem; }
        .variation-row { display: flex; gap: 0.8rem; margin-bottom: 0.8rem; }
        .variation-row input, .attr-input input { padding: 0.6rem; border-radius: 6px; border: 1px solid #ddd; flex: 1; min-width: 0; font-size: 0.9rem; }
        .attr-input { display: flex; gap: 0.8rem; margin-bottom: 1rem; }
        
        .attr-tag { background: #fff; padding: 0.4rem 0.8rem; border-radius: 20px; font-size: 0.8rem; border: 1px solid var(--primary); color: var(--primary); }
        .flex-between { display: flex; justify-content: space-between; gap: 1rem; }
        .text-error { color: var(--error); font-size: 1.2rem; background: none; }
        
        .table-img { width: 40px; height: 40px; object-fit: contain; }
        .low-stock { color: var(--error); font-weight: 800; }
        .edit-btn { color: var(--primary); font-weight: 700; margin-right: 1.2rem; background: none; }
        .delete-btn { color: var(--error); font-weight: 700; background: none; }
        
        .flex-start { display: flex; justify-content: flex-start; }
        .items-center { align-items: center; }
        .gap-1 { gap: 1rem; }
        .preview-img { width: 80px; height: 80px; object-fit: cover; border-radius: 8px; border: 1px solid #ddd; }

        @media (max-width: 768px) {
          .card { padding: 1.2rem; }
          .grid-2 { grid-template-columns: 1fr; gap: 1rem; }
          .full-width { grid-column: span 1; }
          .variation-row { flex-wrap: wrap; }
          .variation-row input { width: 45%; }
          .variation-row input:first-child { width: 100%; }
          .attr-input { flex-direction: column; }
          .variations-section, .attributes-section { padding: 1rem; }
        }
      `}</style>
    </div>
  );
};

export default AdminProducts;
