'use client';
import { useState, useEffect, use } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';

const ProductDetailPage = ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = use(params);
  const [product, setProduct] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { addToCart } = useCart();

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`${API_URL}/products/${id}`);
        const data = await res.json();
        setProduct(data);

        // Record recently viewed if user logged in
        if (user) {
          fetch(`${API_URL}/user/recently-viewed`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${user.token}`,
            },
            body: JSON.stringify({ product_id: id }),
          });
        }
      } catch (err) {
        console.error('Failed to fetch product', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, user]);

  if (loading) return <><Header /><div className="text-center py-5">Loading...</div><Footer /></>;
  if (!product) return <><Header /><div className="text-center py-5">Product not found</div><Footer /></>;

  return (
    <>
      <Header />
      <main className="container product-detail-main">
        <div className="product-layout">
          <div className="product-gallery">
            <img src={product.image || '/placeholder.png'} alt={product.name} />
          </div>
          <div className="product-details">
            <span className="cat-badge">{product.category_name}</span>
            <h1>{product.name}</h1>
            <div className="price-tag">₹{product.price}</div>
            <p className="description">{product.description || 'No description available for this fresh product.'}</p>
            
            <div className="stock-info">
              {product.stock > 0 ? (
                <span className="in-stock">In Stock ({product.stock} available)</span>
              ) : (
                <span className="out-of-stock">Out of Stock</span>
              )}
            </div>

            {product.stock > 0 && (
              <div className="purchase-section">
                <div className="qty-control">
                  <button onClick={() => setQuantity(q => Math.max(1, q - 1))}>-</button>
                  <span>{quantity}</span>
                  <button onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}>+</button>
                </div>
                <button 
                  className="btn-primary flex-grow" 
                  onClick={() => addToCart(product, quantity)}
                >
                  Add to Cart
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />

      <style jsx>{`
        .product-detail-main { padding: 3rem 0; min-height: 80vh; }
        .product-layout { display: grid; grid-template-columns: 1fr 1.2fr; gap: 4rem; background: white; padding: 3rem; border-radius: 20px; box-shadow: var(--shadow); }
        .product-gallery { overflow: hidden; border-radius: 15px; background: #fdfdfd; display: flex; align-items: center; justify-content: center; height: 450px; }
        .product-gallery img { max-width: 100%; max-height: 100%; object-fit: contain; }
        .product-details { display: flex; flex-direction: column; }
        .cat-badge { background: #eef7f2; color: var(--primary); padding: 0.4rem 1rem; border-radius: 20px; font-weight: 700; width: fit-content; margin-bottom: 1.5rem; text-transform: uppercase; font-size: 0.8rem; }
        .product-details h1 { font-size: 3rem; color: var(--text-main); line-height: 1.1; margin-bottom: 1.5rem; }
        .price-tag { font-size: 2.2rem; font-weight: 800; color: var(--primary); margin-bottom: 2rem; }
        .description { color: var(--text-muted); font-size: 1.1rem; margin-bottom: 2rem; line-height: 1.8; }
        .stock-info { margin-bottom: 2.5rem; }
        .in-stock { color: #27ae60; font-weight: 600; padding-left: 1.5rem; position: relative; }
        .in-stock::before { content: '✓'; position: absolute; left: 0; }
        .out-of-stock { color: #e74c3c; font-weight: 600; }
        .purchase-section { display: flex; gap: 1.5rem; align-items: center; }
        .qty-control { display: flex; align-items: center; border: 2px solid #eee; border-radius: 10px; overflow: hidden; height: 50px; }
        .qty-control button { width: 45px; height: 100%; background: #f9f9f9; font-size: 1.2rem; }
        .qty-control span { width: 50px; text-align: center; font-weight: 700; }
        .flex-grow { flex-grow: 1; height: 50px; }
        @media (max-width: 900px) {
          .product-layout { grid-template-columns: 1fr; padding: 1.5rem; gap: 2rem; }
          .product-gallery { height: 300px; }
          .product-details h1 { font-size: 2rem; }
        }
      `}</style>
    </>
  );
};

export default ProductDetailPage;
