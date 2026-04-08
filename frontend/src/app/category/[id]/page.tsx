'use client';
import { useState, useEffect, use } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';

const CategoryPage = ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = use(params);
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const { user } = useAuth();
  const { addToCart } = useCart();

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
    const fetchCategoryData = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          fetch(`${API_URL}/products?category=${id}`),
          fetch(`${API_URL}/categories`)
        ]);
        const prodData = await prodRes.json();
        const cats = await catRes.json();
        setProducts(prodData);
        setCategory(cats.find((c: any) => c.id === parseInt(id)));
      } catch (err) {
        console.error('Failed to fetch category data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCategoryData();
    if (user) fetchWishlist();
  }, [id, user]);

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
      <main className="container category-main">
        {loading ? (
          <div className="text-center py-5">Loading products...</div>
        ) : (
          <>
            <div className="category-header">
              <h1>{category?.name || 'Category'}</h1>
              <p>{category?.description || `Browse our selection of ${category?.name || 'items'}`}</p>
            </div>

            {products.length === 0 ? (
              <div className="no-products">
                <h3>No products found in this category.</h3>
                <p>Check back later for fresh stock!</p>
              </div>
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
          </>
        )}
      </main>
      <Footer />

      <style jsx>{`
        .category-main { padding: 2rem 0; min-height: 70vh; }
        .category-header { 
          margin-bottom: 2.5rem; 
          background: var(--white); 
          padding: 2.5rem; 
          border-radius: 15px; 
          box-shadow: var(--shadow); 
          border-left: 5px solid var(--primary); 
        }
        .category-header h1 { font-size: 2.5rem; color: var(--text-main); margin-bottom: 0.5rem; }
        .category-header p { color: var(--text-muted); font-size: 1.1rem; }
        .no-products { text-align: center; padding: 5rem 0; color: var(--text-muted); }

        @media (max-width: 768px) {
          .category-main { padding: 1.5rem 0; }
          .category-header { padding: 1.5rem; margin-bottom: 1.5rem; border-left-width: 4px; }
          .category-header h1 { font-size: 1.8rem; }
          .category-header p { font-size: 0.95rem; }
          .no-products { padding: 3rem 0; }
        }
      `}</style>
    </>
  );
};

export default CategoryPage;
