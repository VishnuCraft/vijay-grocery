'use client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';

interface MediaItem {
  id: number;
  url: string;
  original_name: string;
}

interface MediaPickerProps {
  onSelect: (url: string) => void;
  onClose: () => void;
}

const MediaPicker = ({ onSelect, onClose }: MediaPickerProps) => {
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

  return (
    <div className="media-picker-overlay">
      <div className="media-picker-modal">
        <div className="modal-header">
          <h3>Media Gallery</h3>
          <button onClick={onClose} className="close-btn">&times;</button>
        </div>
        
        <div className="modal-actions">
          <input type="file" id="media-upload" hidden onChange={handleUpload} accept="image/*" />
          <label htmlFor="media-upload" className="btn-primary">
            {uploading ? 'Uploading...' : 'Upload New Image'}
          </label>
        </div>

        <div className="media-grid">
          {loading ? <p>Loading gallery...</p> : media.map((item) => (
            <div key={item.id} className="media-item" onClick={() => onSelect(item.url)}>
              <img src={item.url} alt={item.original_name} />
              <div className="media-info">
                <span>{item.original_name}</span>
              </div>
            </div>
          ))}
          {media.length === 0 && !loading && <p className="empty-msg">No images in gallery yet.</p>}
        </div>
      </div>

      <style jsx>{`
        .media-picker-overlay {
          position: fixed; top: 0; left: 0; width: 100%; height: 100%;
          background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center;
          z-index: 1000; padding: 2rem;
        }
        .media-picker-modal {
          background: white; width: 100%; max-width: 900px; height: 80vh;
          border-radius: 12px; display: flex; flex-direction: column; overflow: hidden;
        }
        .modal-header { padding: 1.5rem; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: center; }
        .close-btn { background: none; font-size: 2rem; color: #999; }
        .modal-actions { padding: 1rem 1.5rem; background: #f9f9f9; border-bottom: 1px solid #eee; }
        .media-grid { flex: 1; overflow-y: auto; padding: 1.5rem; display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 1rem; }
        .media-item { border: 1px solid #eee; border-radius: 8px; overflow: hidden; cursor: pointer; position: relative; transition: transform 0.2s; }
        .media-item:hover { transform: scale(1.02); border-color: var(--primary); }
        .media-item img { width: 100%; height: 120px; object-fit: cover; }
        .media-info { padding: 0.5rem; font-size: 0.75rem; background: rgba(255,255,255,0.9); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .empty-msg { grid-column: 1/-1; text-align: center; padding: 3rem; color: #999; }
      `}</style>
    </div>
  );
};

export default MediaPicker;
