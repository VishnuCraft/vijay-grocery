'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';

const Header = () => {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const [search, setSearch] = useState('');
  const [categories, setCategories] = useState([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories`)
      .then(res => res.json())
      .then(data => setCategories(data.slice(0, 8))) // Show top 8 categories
      .catch(err => console.error(err));
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      router.push(`/search?q=${encodeURIComponent(search)}`);
      setIsMenuOpen(false);
    }
  };

  return (
    <header className="header">
      {/* Main Header */}
      <div className="main-header">
        <div className="container nav-container">
          <div className="header-left">
            <button className="menu-toggle" onClick={() => setIsMenuOpen(!isMenuOpen)}>☰</button>
            <Link href="/" className="logo">
              Vijay <span>Grocery</span>
            </Link>
          </div>

          <form className="search-bar desktop-search" onSubmit={handleSearch}>
            <input 
              type="text" 
              placeholder="Search for 'Rice', 'Milk', 'Pampers'..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit">🔍</button>
          </form>

          <nav className="nav">
            <ul className="nav-links">
              <li><Link href="/cart" className="cart-link">🛒 <span>{cart.length}</span></Link></li>
              {user ? (
                <div className="user-menu-wrapper desktop-user">
                  <Link href="/dashboard" className="account-link">👤 Account</Link>
                  <button onClick={logout} className="logout-btn">Logout</button>
                </div>
              ) : (
                <li className="desktop-user"><Link href="/login" className="login-link">Login</Link></li>
              )}
            </ul>
          </nav>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="container mobile-search">
        <form className="search-bar" onSubmit={handleSearch}>
          <input 
            type="text" 
            placeholder="Search products..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit">🔍</button>
        </form>
      </div>

      {/* Sub-Header: Category Navigation (Hidden on Mobile, replaced by Menu) */}
      <div className="sub-header desktop-sub">
        <div className="container sub-nav-container">
          <div className="all-cats">☰ All Categories</div>
          <div className="cat-links">
            {categories.map((cat: any) => (
              <Link key={cat.id} href={`/category/${cat.id}`}>
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile Menu Backdrop */}
      {isMenuOpen && <div className="menu-backdrop" onClick={() => setIsMenuOpen(false)}></div>}

      {/* Mobile Menu Sidebar */}
      <div className={`mobile-sidebar ${isMenuOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="logo">Vijay <span>Grocery</span></div>
          <button onClick={() => setIsMenuOpen(false)} className="close-btn">×</button>
        </div>
        <div className="sidebar-content">
          <div className="sidebar-section">
            <h4>User Account</h4>
            {user ? (
              <>
                <Link href="/dashboard" onClick={() => setIsMenuOpen(false)}>My Profile</Link>
                <Link href="/admin/orders" onClick={() => setIsMenuOpen(false)}>My Orders</Link>
                <button onClick={() => { logout(); setIsMenuOpen(false); }} className="text-error">Logout</button>
              </>
            ) : (
              <Link href="/login" onClick={() => setIsMenuOpen(false)} className="btn-primary-sm">Login / Register</Link>
            )}
          </div>
          <div className="sidebar-section">
            <h4>Shop by Category</h4>
            {categories.map((cat: any) => (
              <Link key={cat.id} href={`/category/${cat.id}`} onClick={() => setIsMenuOpen(false)}>
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        .header { background: var(--white); position: sticky; top: 0; z-index: 1000; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
        .main-header { padding: 1rem 0; border-bottom: 1px solid #f0f0f0; }
        .nav-container { display: flex; justify-content: space-between; align-items: center; gap: 2rem; }
        .header-left { display: flex; align-items: center; gap: 1rem; }
        
        .menu-toggle { display: none; font-size: 1.5rem; background: none; color: var(--text-main); padding: 0.5rem; }
        
        .logo { font-size: 1.6rem; font-weight: 800; color: var(--text-main); white-space: nowrap; }
        .logo span { color: var(--primary); }

        .search-bar { flex: 1; display: flex; background: #f5f5f5; border-radius: 8px; overflow: hidden; max-width: 600px; }
        .search-bar input { border: none; background: none; padding: 0.8rem 1.2rem; flex: 1; outline: none; font-size: 0.95rem; }
        .search-bar button { background: none; border: none; padding: 0 1rem; cursor: pointer; font-size: 1.1rem; }

        .nav-links { display: flex; gap: 1.5rem; align-items: center; margin: 0; padding: 0; }
        .cart-link { position: relative; font-size: 1.4rem; padding-right: 5px; }
        .cart-link span { position: absolute; top: -8px; right: -10px; background: var(--primary); color: white; font-size: 0.7rem; padding: 2px 6px; border-radius: 10px; font-weight: 800; border: 2px solid white; }
        
        .user-menu-wrapper { display: flex; align-items: center; gap: 1.2rem; }
        .account-link { font-weight: 600; color: var(--text-main); font-size: 0.95rem; }
        .logout-btn { color: var(--error); font-size: 0.85rem; font-weight: 600; background: none; padding: 0; }
        .login-link { background: var(--primary); color: white !important; padding: 0.6rem 1.2rem; border-radius: 8px; font-weight: 700; font-size: 0.9rem; }

        .sub-header { background: #1a1a1a; color: white; padding: 0.6rem 0; }
        .sub-nav-container { display: flex; align-items: center; gap: 2rem; }
        .all-cats { font-weight: 700; background: #333; padding: 0.4rem 1rem; border-radius: 4px; cursor: pointer; white-space: nowrap; font-size: 0.9rem; }
        .cat-links { display: flex; gap: 1.5rem; }
        .cat-links :global(a) { color: rgba(255,255,255,0.8); font-size: 0.9rem; font-weight: 500; white-space: nowrap; transition: 0.2s; }
        .cat-links :global(a:hover) { color: white; }

        .mobile-search { display: none; padding-bottom: 1rem; }
        .menu-backdrop { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); z-index: 1001; }
        
        .mobile-sidebar { 
          position: fixed; top: 0; left: -280px; width: 280px; height: 100vh; background: white; 
          z-index: 1002; transition: left 0.3s ease; box-shadow: 2px 0 10px rgba(0,0,0,0.1); 
          display: flex; flex-direction: column;
        }
        .mobile-sidebar.open { left: 0; }
        .sidebar-header { padding: 1.5rem; border-bottom: 1px solid #f0f0f0; display: flex; justify-content: space-between; align-items: center; }
        .close-btn { font-size: 2rem; background: none; line-height: 1; padding: 0.5rem; }
        .sidebar-content { padding: 1.5rem; overflow-y: auto; }
        .sidebar-section { margin-bottom: 2rem; display: flex; flex-direction: column; gap: 0.8rem; }
        .sidebar-section h4 { font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 0.5rem; }
        .sidebar-section :global(a) { font-weight: 500; color: var(--text-main); font-size: 1rem; }
        .text-error { color: var(--error); text-align: left; font-weight: 500; background: none; padding: 0; }
        .btn-primary-sm { background: var(--primary); color: white !important; padding: 0.8rem; text-align: center; border-radius: 8px; font-weight: 700; }

        @media (max-width: 900px) {
          .menu-toggle { display: block; }
          .desktop-search, .desktop-user, .desktop-sub { display: none; }
          .mobile-search { display: block; }
          .logo { font-size: 1.3rem; }
          .nav-container { gap: 1rem; }
        }
      `}</style>
    </header>
  );
};

export default Header;
