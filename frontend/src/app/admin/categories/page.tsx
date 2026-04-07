'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import MediaPicker from '@/components/MediaPicker';

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const { admin } = useAuth();

  const API_URL = `${process.env.NEXT_PUBLIC_API_URL}/categories`;

  const fetchCategories = async () => {
    const res = await fetch(API_URL);
    setCategories(await res.json());
  };

  useEffect(() => { fetchCategories(); }, []);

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
        body: JSON.stringify({ name, description, image })
      });
      if (res.ok) {
        setName(''); setDescription(''); setImage(''); setEditId(null);
        fetchCategories();
      }
    } catch (err) { console.error(err); }
  };

  const deleteCategory = async (id: number) => {
    if (!confirm('Are you sure? This may affect products in this category.')) return;
    await fetch(`${API_URL}/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${admin?.token}` }
    });
    fetchCategories();
  };

  return (
    <div className="admin-categories">
      {showMediaPicker && (
        <MediaPicker 
          onSelect={(url) => { setImage(url); setShowMediaPicker(false); }} 
          onClose={() => setShowMediaPicker(false)} 
        />
      )}
      <div className="card mb-2">
        <h3>{editId ? 'Edit' : 'Add New'} Category</h3>
        <form onSubmit={handleSubmit} className="admin-form">
          <div className="form-group mb-1">
            <label>Category Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="form-group mb-1">
            <label>Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="form-group mb-1">
            <label>Category Image</label>
            <div className="flex-start gap-1 items-center">
              {image && <img src={image} className="preview-img" alt="Preview" />}
              <button type="button" onClick={() => setShowMediaPicker(true)} className="btn-outline">
                {image ? 'Change Image' : 'Select Image'}
              </button>
            </div>
          </div>
          <button type="submit" className="btn-primary">{editId ? 'Update' : 'Add'} Category</button>
          {editId && <button onClick={() => {setEditId(null); setName(''); setDescription(''); setImage('');}} className="btn-outline ml-1">Cancel</button>}
        </form>
      </div>

      <div className="card">
        <h3>Existing Categories</h3>
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((cat: any) => (
              <tr key={cat.id}>
                <td>{cat.id}</td>
                <td><strong>{cat.name}</strong></td>
                <td>{cat.description}</td>
                <td>
                  <button onClick={() => {setEditId(cat.id); setName(cat.name); setDescription(cat.description || '');}} className="edit-btn">Edit</button>
                  <button onClick={() => deleteCategory(cat.id)} className="delete-btn">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <style jsx>{`
        .card { background: white; padding: 2rem; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.02); }
        .admin-form { max-width: 600px; }
        .admin-table { width: 100%; border-collapse: collapse; margin-top: 1.5rem; }
        .admin-table th, .admin-table td { text-align: left; padding: 1rem; border-bottom: 1px solid #eee; }
        .admin-table th { color: #7f8c8d; font-size: 0.9rem; }
        .edit-btn { color: var(--primary); font-weight: 700; margin-right: 1.5rem; background: none; }
        .delete-btn { color: var(--error); font-weight: 700; background: none; }
        .flex-start { display: flex; justify-content: flex-start; }
        .items-center { align-items: center; }
        .gap-1 { gap: 1rem; }
        .preview-img { width: 100px; height: 100px; object-fit: cover; border-radius: 8px; border: 1px solid #ddd; }
        .ml-1 { margin-left: 1rem; }
      `}</style>
    </div>
  );
};

export default AdminCategories;
