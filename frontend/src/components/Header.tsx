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
    }
  };

  return (
    <header className="header">
      {/* Main Header */}
      <div className="main-header">
        <div className="container nav-container">
          <Link href="/" className="logo">
            Vijay <span>Grocery</span>
          </Link>

          <form className="search-bar" onSubmit={handleSearch}>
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
                <div className="user-menu-wrapper">
                  <Link href="/dashboard" className="account-link">👤 Account</Link>
                  <button onClick={logout} className="logout-btn">Logout</button>
                </div>
              ) : (
                <li><Link href="/login" className="login-link">Login</Link></li>
              )}
            </ul>
          </nav>
        </div>
      </div>

      {/* Sub-Header: Category Navigation */}
      <div className="sub-header">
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

      <style jsx>{`
        .header { background: var(--white); position: sticky; top: 0; z-index: 1000; box-shadow: 0 2px 10px rgba(0,0,0,0.05); }
        .main-header { padding: 1rem 0; border-bottom: 1px solid #f0f0f0; }
        .nav-container { display: flex; justify-content: space-between; align-items: center; gap: 2rem; }
        
        .logo { font-size: 1.6rem; font-weight: 800; color: var(--text-main); white-space: nowrap; }
        .logo span { color: var(--primary); }

        .search-bar { flex: 1; display: flex; background: #f5f5f5; border-radius: 8px; overflow: hidden; max-width: 600px; }
        .search-bar input { border: none; background: none; padding: 0.8rem 1.2rem; flex: 1; outline: none; font-size: 0.95rem; }
        .search-bar button { background: none; border: none; padding: 0 1rem; cursor: pointer; font-size: 1.1rem; }

        .nav-links { display: flex; gap: 1.5rem; align-items: center; }
        .cart-link { position: relative; font-size: 1.4rem; }
        .cart-link span { position: absolute; top: -8px; right: -10px; background: var(--primary); color: white; font-size: 0.7rem; padding: 2px 6px; border-radius: 10px; font-weight: 800; border: 2px solid white; }
        
        .user-menu-wrapper { display: flex; align-items: center; gap: 1rem; }
        .account-link { font-weight: 600; color: var(--text-main); font-size: 0.9rem; }
        .logout-btn { color: var(--error); font-size: 0.85rem; font-weight: 600; opacity: 0.8; }
        .login-link { background: var(--primary); color: white !important; padding: 0.6rem 1.5rem; border-radius: 8px; font-weight: 700; transition: 0.3s; }
        .login-link:hover { transform: translateY(-2px); box-shadow: 0 4px 10px rgba(74, 175, 105, 0.3); }

        .sub-header { background: #1a1a1a; color: white; padding: 0.6rem 0; overflow-x: auto; }
        .sub-nav-container { display: flex; align-items: center; gap: 2rem; }
        .all-cats { font-weight: 700; background: #333; padding: 0.4rem 1rem; border-radius: 4px; cursor: pointer; white-space: nowrap; font-size: 0.9rem; }
        .cat-links { display: flex; gap: 1.5rem; }
        .cat-links :global(a) { color: rgba(255,255,255,0.8); font-size: 0.9rem; font-weight: 500; white-space: nowrap; transition: 0.2s; }
        .cat-links :global(a:hover) { color: white; }

        @media (max-width: 900px) {
          .nav-container { flex-direction: column; gap: 1rem; }
          .search-bar { max-width: 100%; order: 3; }
          .sub-nav-container { gap: 1rem; }
        }
      `}</style>
    </header>
  );
};

export default Header;
