'use client';
import { useAuth } from '@/context/AuthContext';

export default function ImpersonationBar() {
  const { isImpersonating, stopImpersonating, user, admin } = useAuth();

  if (!isImpersonating || !admin) return null;

  return (
    <div className="impersonation-bar">
      <div className="impersonation-content">
        <span>
          Viewing as <strong>{user?.name}</strong> (<strong>{user?.email}</strong>)
        </span>
        <button onClick={stopImpersonating} className="stop-btn">
          Switch Back to Admin ({admin.username})
        </button>
      </div>

      <style jsx>{`
        .impersonation-bar {
          background: #e67e22;
          color: white;
          padding: 10px 20px;
          position: sticky;
          top: 0;
          z-index: 9999;
          box-shadow: 0 2px 10px rgba(0,0,0,0.2);
          font-family: inherit;
        }
        .impersonation-content {
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .stop-btn {
          background: white;
          color: #e67e22;
          border: none;
          padding: 6px 15px;
          border-radius: 4px;
          font-weight: 700;
          cursor: pointer;
          transition: 0.2s;
        }
        .stop-btn:hover {
          background: #fdfdfd;
          transform: translateY(-1px);
        }
        @media (max-width: 768px) {
          .impersonation-content { flex-direction: column; gap: 10px; text-align: center; }
        }
      `}</style>
    </div>
  );
}
