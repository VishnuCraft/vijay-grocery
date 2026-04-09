'use client';
import dynamic from 'next/dynamic';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useAuth } from '@/context/AuthContext';

const LocationMap = dynamic(() => import('@/components/LocationMap'), { ssr: false });

const UserDashboard = () => {
  const { user, loading, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number, lng: number, id: number } | null>(null);
  const [wishlist, setWishlist] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [profile, setProfile] = useState({ name: '', phone: '', password: '' });
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [profilePreview, setProfilePreview] = useState<string>('');
  const [dataLoading, setDataLoading] = useState(false);
  const router = useRouter();

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  useEffect(() => {
    if (!loading && !user) router.push('/login');
    if (user) {
      setProfile({ name: user.name, phone: user.phone, password: '' });
      if (user.profile_image) setProfilePreview(user.profile_image);
      fetchDashboardData();
    }
  }, [user, loading, activeTab]);

  const fetchDashboardData = async () => {
    setDataLoading(true);
    try {
      const headers = { Authorization: `Bearer ${user?.token}` };
      if (activeTab === 'orders') {
        const res = await fetch(`${API_URL}/orders/my-orders`, { headers });
        setOrders(await res.json());
      } else if (activeTab === 'wishlist') {
        const res = await fetch(`${API_URL}/user/wishlist`, { headers });
        setWishlist(await res.json());
      } else if (activeTab === 'recent') {
        const res = await fetch(`${API_URL}/user/recently-viewed`, { headers });
        setRecentlyViewed(await res.json());
      } else if (activeTab === 'profile') {
        const res = await fetch(`${API_URL}/user/profile`, { headers });
        const data = await res.json();
        setProfile({ name: data.name, phone: data.phone, password: '' });
        if (data.profile_image) setProfilePreview(data.profile_image);
      }
    } catch (err) {
      console.error('Failed to fetch dashboard data', err);
    } finally {
      setDataLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = new FormData();
    data.append('name', profile.name);
    data.append('phone', profile.phone);
    if (profile.password) data.append('password', profile.password);
    if (profileImage) data.append('profile_image', profileImage);

    try {
      const res = await fetch(`${API_URL}/user/profile`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${user?.token}`,
        },
        body: data,
      });
      if (res.ok) {
        const updated = await res.json();
        alert('Profile updated successfully!');
        if (updated.profile_image) setProfilePreview(updated.profile_image);
      }
      else alert('Failed to update profile');
    } catch (err) {
      alert('Error updating profile');
    }
  };

  if (loading || !user) return <div className="text-center py-5">Loading Dashboard...</div>;

  return (
    <>
      <Header />
      <main className="container dashboard-main">
        <div className="dashboard-layout">
          <aside className="sidebar card">
            <div className="user-info">
              {profilePreview ? (
                <img src={profilePreview} className="avatar-img" alt={user.name} />
              ) : (
                <div className="avatar">{user.name[0]}</div>
              )}
              <h3>{user.name}</h3>
              <p>{user.email}</p>
            </div>
            <nav className="side-nav">
              <button className={activeTab === 'orders' ? 'active' : ''} onClick={() => setActiveTab('orders')}>My Orders</button>
              <button className={activeTab === 'wishlist' ? 'active' : ''} onClick={() => setActiveTab('wishlist')}>Wishlist</button>
              <button className={activeTab === 'recent' ? 'active' : ''} onClick={() => setActiveTab('recent')}>Recently Viewed</button>
              <button className={activeTab === 'profile' ? 'active' : ''} onClick={() => setActiveTab('profile')}>Profile Settings</button>
              <button className="logout-side" onClick={logout}>Logout</button>
            </nav>
          </aside>

          <section className="dashboard-content card">
            {activeTab === 'orders' && (
              <>
                <h2>Order History</h2>
                {dataLoading ? <p>Loading orders...</p> : (
                  <div className="order-list">
                    {!Array.isArray(orders) || orders.length === 0 ? <p>No orders yet.</p> : orders.map((order: any) => (
                      <div key={order.id} className="order-group mb-1">
                        <div className="order-item-row">
                          <div className="order-main-info">
                            <span className="order-id">Order ID: #{order.id}</span>
                            <span className="order-date">{new Date(order.created_at).toLocaleDateString()}</span>
                            <div style={{ fontSize: '0.8rem', color: '#666', marginTop: '0.5rem' }}>{order.address}</div>
                          </div>
                          <div className="order-status-info" style={{ textAlign: 'right' }}>
                            <div className="flex gap-1 items-center justify-end mb-1">
                              {order.latitude && order.longitude && (
                                <button 
                                  onClick={() => setSelectedLocation(selectedLocation?.id === order.id ? null : { lat: Number(order.latitude), lng: Number(order.longitude), id: order.id })}
                                  className="btn-outline btn-sm"
                                  title="View Delivery Location"
                                >
                                  📍 {selectedLocation?.id === order.id ? 'Hide Map' : 'View Location'}
                                </button>
                              )}
                              <span className={`status-pill ${order.status.toLowerCase()}`}>{order.status}</span>
                            </div>
                            <div className="order-total">₹{order.total_price}</div>
                            {order.discount_amount > 0 && (
                              <small style={{ color: 'var(--primary)', display: 'block' }}>Saved ₹{order.discount_amount}</small>
                            )}
                          </div>
                        </div>
                        {selectedLocation && selectedLocation.id === order.id && (
                          <div className="order-map-view mt-1 p-1 card" style={{ background: '#f9f9f9', border: '1px solid #eee' }}>
                            <LocationMap lat={selectedLocation.lat} lng={selectedLocation.lng} />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {activeTab === 'wishlist' && (
              <>
                <h2>My Wishlist</h2>
                <div className="grid grid-2">
                  {!Array.isArray(wishlist) || wishlist.length === 0 ? <p>Your wishlist is empty.</p> : wishlist.map((item: any) => (
                    <div key={item.id} className="wish-card">
                      <img src={item.image || '/placeholder.png'} alt={item.name} />
                      <div className="wish-info">
                        <h4>{item.name}</h4>
                        <p>₹{item.price}</p>
                        <button onClick={() => router.push(`/product/${item.id}`)} className="btn-outline">View Product</button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {activeTab === 'recent' && (
              <>
                <h2>Recently Viewed</h2>
                <div className="grid grid-2">
                  {!Array.isArray(recentlyViewed) || recentlyViewed.length === 0 ? <p>No recently viewed products.</p> : recentlyViewed.map((item: any) => (
                    <div key={item.id} className="wish-card">
                      <img src={item.image || '/placeholder.png'} alt={item.name} />
                      <div className="wish-info">
                        <h4>{item.name}</h4>
                        <p>₹{item.price}</p>
                        <button onClick={() => router.push(`/product/${item.id}`)} className="btn-outline">View Product</button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {activeTab === 'profile' && (
              <>
                <h2>Profile Settings</h2>
                <form onSubmit={handleUpdateProfile} className="profile-form">
                  <div className="form-group mb-1">
                    <label>Full Name</label>
                    <input type="text" value={profile.name} onChange={(e) => setProfile({...profile, name: e.target.value})} />
                  </div>
                  <div className="form-group mb-1">
                    <label>Phone Number</label>
                    <input type="tel" value={profile.phone} onChange={(e) => setProfile({...profile, phone: e.target.value})} />
                  </div>
                  <div className="form-group mb-2">
                    <label>Profile Image</label>
                    <input type="file" accept="image/*" onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setProfileImage(file);
                        setProfilePreview(URL.createObjectURL(file));
                      }
                    }} />
                  </div>
                  <div className="form-group mb-2">
                    <label>New Password (leave blank to keep current)</label>
                    <input type="password" value={profile.password} onChange={(e) => setProfile({...profile, password: e.target.value})} />
                  </div>
                  <button type="submit" className="btn-primary">Save Changes</button>
                </form>
              </>
            )}
          </section>
        </div>
      </main>
      <Footer />

      <style jsx>{`
        .dashboard-main { padding: 2rem 0; min-height: 85vh; }
        .dashboard-layout { display: grid; grid-template-columns: 280px 1fr; gap: 2rem; align-items: start; }
        .card { background: white; border-radius: 12px; box-shadow: var(--shadow); padding: 1.5rem; }
        
        .user-info { text-align: center; margin-bottom: 1.5rem; padding-bottom: 1.5rem; border-bottom: 1px solid #f0f0f0; }
        .avatar, .avatar-img { width: 70px; height: 70px; border-radius: 50%; object-fit: cover; margin: 0 auto 0.8rem; border: 3px solid #eef7f2; }
        .avatar { background: var(--primary); color: white; display: flex; align-items: center; justify-content: center; font-size: 2rem; font-weight: 800; }
        .user-info h3 { font-size: 1.2rem; color: var(--text-main); margin-bottom: 0.2rem; }
        .user-info p { font-size: 0.85rem; color: var(--text-muted); }
        
        .side-nav { display: flex; flex-direction: column; gap: 0.4rem; }
        .side-nav button { width: 100%; text-align: left; padding: 0.8rem 1rem; border-radius: 8px; font-weight: 600; color: var(--text-muted); background: none; transition: var(--transition); font-size: 0.95rem; }
        .side-nav button.active { background: #eef7f2; color: var(--primary); }
        .side-nav button:hover:not(.active) { background: #f8f9fa; color: var(--text-main); }
        .logout-side { color: var(--error) !important; margin-top: 1rem !important; border-top: 1px solid #f9f9f9; padding-top: 1rem !important; }
        
        .dashboard-content h2 { margin-bottom: 1.5rem; color: var(--text-main); font-size: 1.5rem; }
        
        .order-item-row { border: 1px solid #f0f0f0; padding: 1.2rem; border-radius: 10px; margin-bottom: 1rem; display: flex; justify-content: space-between; align-items: center; transition: var(--transition); }
        .order-item-row:hover { border-color: var(--primary); background: #fdfdfd; }
        .order-id { font-weight: 700; display: block; margin-bottom: 0.2rem; color: var(--text-main); }
        .order-date { font-size: 0.85rem; color: var(--text-muted); }
        .status-pill { padding: 0.35rem 0.8rem; border-radius: 20px; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; }
        .status-pill.pending { background: #fff8e1; color: #ffa000; }
        .status-pill.delivered { background: #e8f5e9; color: #2e7d32; }
        .order-total { font-weight: 800; font-size: 1.1rem; margin-top: 0.3rem; }
        
        .wish-card { display: flex; gap: 1rem; border: 1px solid #eee; padding: 1rem; border-radius: 10px; align-items: center; }
        .wish-card img { width: 60px; height: 60px; object-fit: contain; }
        .wish-info h4 { font-size: 0.95rem; margin-bottom: 0.2rem; }
        .wish-info p { color: var(--primary); font-weight: 700; margin-bottom: 0.5rem; font-size: 0.9rem; }
        
        .profile-form { max-width: 500px; }
        .form-group label { display: block; font-size: 0.85rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.4rem; }
        .form-group input { width: 100%; padding: 0.8rem; border: 1px solid #ddd; border-radius: 8px; font-size: 0.95rem; }

        @media (max-width: 900px) { 
          .dashboard-layout { grid-template-columns: 1fr; gap: 1.5rem; }
          .sidebar { padding: 1rem; }
          .user-info { display: flex; align-items: center; text-align: left; gap: 1rem; border-bottom: none; margin-bottom: 1rem; padding-bottom: 0; }
          .avatar, .avatar-img { margin: 0; width: 50px; height: 50px; font-size: 1.5rem; }
          .side-nav { flex-direction: row; overflow-x: auto; padding-bottom: 0.5rem; -webkit-overflow-scrolling: touch; }
          .side-nav button { white-space: nowrap; width: auto; padding: 0.6rem 1rem; font-size: 0.85rem; }
          .logout-side { margin-top: 0 !important; border-top: none; padding-top: 0.6rem !important; }
        }

        @media (max-width: 600px) {
          .order-item-row { flex-direction: column; align-items: flex-start; gap: 1rem; }
          .order-status-info { width: 100%; display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #f5f5f5; padding-top: 0.8rem; }
          .status-pill { margin-right: 0; }
          .dashboard-main h1 { font-size: 1.8rem; }
        }
      `}</style>
    </>
  );
};

export default UserDashboard;
