'use client';
import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CategoryGrid from '@/components/CategoryGrid';
import ProductCard from '@/components/ProductCard';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const [wishlist, setWishlist] = useState<number[]>([]);
  const { user } = useAuth();

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  const fetchWishlist = async () => {
    if (!user) return;
    try {
      const res = await fetch(`${API_URL}/user/wishlist`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      const data = await res.json();
      if (Array.isArray(data)) {
        setWishlist(data.map((i: any) => i.id || i.product_id));
      }
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, prodRes] = await Promise.all([
          fetch(`${API_URL}/categories`),
          fetch(`${API_URL}/products`)
        ]);
        const catData = await catRes.json();
        const prodData = await prodRes.json();
        setCategories(catData);
        
        // For each product, fetch its variations (since getProducts doesn't include them in listing for optimization)
        // Wait, I should probably update getProducts to include variations if they exist or just fetch them here?
        // Actually, let's update the backend to include basic variation info in getProducts to avoid N+1.
        setProducts(prodData.slice(0, 8));
      } catch (err) {
        console.error('Failed to fetch home data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    if (user) fetchWishlist();
  }, [user]);

  const toggleWishlist = async (productId: number) => {
    if (!user) return alert('Please login to use wishlist');
    try {
      const method = wishlist.includes(productId) ? 'DELETE' : 'POST';
      const res = await fetch(`${API_URL}/user/wishlist`, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`
        },
        body: JSON.stringify({ product_id: productId })
      });
      if (res.ok) fetchWishlist();
    } catch (err) { console.error(err); }
  };

  return (
    <>
      <Header />
      <main className="container">
        {/* Hero Section */}
        <section className="hero">
          <div className="hero-content">
            <h1>Fresh Groceries <br /> <span>Delivered Daily</span></h1>
            <p>Quality products from local farms to your kitchen. High standards, low prices.</p>
            <a href="#products" className="btn-primary mt-1 inline-block">Shop Now</a>
          </div>
          <div className="hero-image">
            <img src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=600" alt="Grocery" />
          </div>
        </section>

        <CategoryGrid categories={categories} />

        <section id="products" className="featured-products mb-2">
          <div className="section-header">
            <h2>Featured Products</h2>
            <p>Handpicked for you this week</p>
          </div>
          {loading ? (
            <div className="text-center">Loading products...</div>
          ) : (
            <div className="grid grid-4 product-grid">
              {products.map((product: any) => (
                <ProductCard 
                  key={product.id} 
                  product={product} 
                  addToCart={addToCart} 
                  isInWishlist={wishlist.includes(product.id)}
                  toggleWishlist={toggleWishlist}
                />
              ))}
            </div>
          )}
        </section>
      </main>
      <Footer />

      <style jsx>{`
        .hero {
          display: flex;
          align-items: center;
          background: #eef7f2;
          padding: 4rem;
          border-radius: 20px;
          margin: 2rem 0;
          gap: 2rem;
          overflow: hidden;
        }
        .hero-content { flex: 1; z-index: 2; }
        .hero-content h1 { font-size: 3.5rem; line-height: 1.1; color: var(--text-main); margin-bottom: 1.5rem; }
        .hero-content span { color: var(--primary); }
        .hero-content p { font-size: 1.15rem; color: var(--text-muted); margin-bottom: 2rem; max-width: 500px; }
        .hero-image { flex: 1; text-align: right; }
        .hero-image img { width: 100%; max-width: 500px; border-radius: 15px; box-shadow: var(--shadow); transition: transform 0.3s ease; }
        .hero-image img:hover { transform: scale(1.02); }
        
        .section-header { margin-bottom: 2.5rem; border-left: 4px solid var(--primary); padding-left: 1.5rem; }
        .section-header h2 { font-size: 2.2rem; color: var(--text-main); }
        .section-header p { color: var(--text-muted); font-size: 1rem; }

        .inline-block { display: inline-block; }

        @media (max-width: 1024px) {
          .hero { padding: 3rem; }
          .hero-content h1 { font-size: 2.8rem; }
        }

        @media (max-width: 768px) {
          .hero { flex-direction: column; padding: 2.5rem 1.5rem; text-align: center; margin: 1rem 0; }
          .hero-content h1 { font-size: 2.2rem; margin-bottom: 1rem; }
          .hero-content p { font-size: 1rem; margin-bottom: 1.5rem; margin-left: auto; margin-right: auto; }
          .hero-image { order: -1; width: 100%; text-align: center; }
          .hero-image img { max-width: 100%; }
          .section-header { padding-left: 1rem; margin-bottom: 1.5rem; }
          .section-header h2 { font-size: 1.8rem; }
        }
      `}</style>
    </>
  );
}
