'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

interface MediaItem {
  id: number;
  url: string;
  filename: string;
  original_name: string;
  mime_type: string;
  size: number;
  created_at: string;
}

const AdminMedia = () => {
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const { admin } = useAuth();

  const API_URL = `${process.env.NEXT_PUBLIC_API_URL}/media`;

  const fetchMedia = async () => {
    setLoading(true);
    try {
      const res = await fetch(API_URL, {
        headers: { Authorization: `Bearer ${admin?.token}` }
      });
      if (res.ok) setMedia(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMedia(); }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { Authorization: `Bearer ${admin?.token}` },
        body: formData
      });
      if (res.ok) {
        const newItem = await res.json();
        setMedia([newItem, ...media]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const deleteMedia = async (id: number) => {
    if (!confirm('Are you sure you want to delete this image? This cannot be undone.')) return;

    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${admin?.token}` }
      });
      if (res.ok) {
        setMedia(media.filter(m => m.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="admin-media">
      <div className="card mb-2">
        <div className="flex-between">
          <h2>Media Gallery</h2>
          <div>
            <input type="file" id="media-bulk-upload" hidden onChange={handleUpload} accept="image/*" />
            <label htmlFor="media-bulk-upload" className="btn-primary">
              {uploading ? 'Uploading...' : 'Upload New Media'}
            </label>
          </div>
        </div>
      </div>

      <div className="card">
        {loading ? <p>Loading gallery...</p> : (
          <div className="media-grid">
            {media.map((item) => (
              <div key={item.id} className="media-card">
                <img src={item.url} alt={item.original_name} />
                <div className="media-details">
                  <p className="filename" title={item.original_name}>{item.original_name}</p>
                  <p className="meta">{(item.size / 1024).toFixed(1)} KB | {item.mime_type.split('/')[1]}</p>
                  <button onClick={() => deleteMedia(item.id)} className="delete-btn">Delete</button>
                </div>
              </div>
            ))}
            {media.length === 0 && !loading && <p className="empty">No media found. Start by uploading some images!</p>}
          </div>
        )}
      </div>

      <style jsx>{`
        .card { background: white; padding: 2rem; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.01); }
        .flex-between { display: flex; justify-content: space-between; align-items: center; }
        .media-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 1.5rem; }
        .media-card { border: 1px solid #eee; border-radius: 10px; overflow: hidden; background: #fff; transition: var(--transition); }
        .media-card:hover { transform: translateY(-3px); box-shadow: 0 10px 20px rgba(0,0,0,0.05); }
        .media-card img { width: 100%; height: 150px; object-fit: cover; border-bottom: 1px solid #eee; }
        .media-details { padding: 0.8rem; }
        .filename { font-size: 0.85rem; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-bottom: 0.2rem; }
        .meta { font-size: 0.7rem; color: #999; margin-bottom: 0.8rem; }
        .delete-btn { width: 100%; padding: 0.4rem; background: #fff1f1; color: var(--error); font-size: 0.75rem; font-weight: 700; border-radius: 6px; }
        .delete-btn:hover { background: var(--error); color: white; }
        .empty { grid-column: 1/-1; text-align: center; padding: 4rem; color: #999; }
      `}</style>
    </div>
  );
};

export default AdminMedia;
