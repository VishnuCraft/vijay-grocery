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
        .product-detail-main { padding: 2rem 0; min-height: 80vh; }
        .product-layout { 
          display: grid; 
          grid-template-columns: 1fr 1.2fr; 
          gap: 3rem; 
          background: white; 
          padding: 3rem; 
          border-radius: 20px; 
          box-shadow: var(--shadow); 
          align-items: start;
        }
        .product-gallery { 
          overflow: hidden; 
          border-radius: 15px; 
          background: #fafafa; 
          display: flex; 
          align-items: center; 
          justify-content: center; 
          height: 480px; 
          border: 1px solid #f0f0f0;
        }
        .product-gallery img { max-width: 95%; max-height: 95%; object-fit: contain; }
        
        .product-details { display: flex; flex-direction: column; }
        .cat-badge { background: #eef7f2; color: var(--primary); padding: 0.5rem 1.2rem; border-radius: 20px; font-weight: 700; width: fit-content; margin-bottom: 1.2rem; text-transform: uppercase; font-size: 0.75rem; letter-spacing: 0.5px; }
        .product-details h1 { font-size: 2.8rem; color: var(--text-main); line-height: 1.1; margin-bottom: 1rem; font-weight: 800; }
        .price-tag { font-size: 2.2rem; font-weight: 800; color: var(--primary); margin-bottom: 1.5rem; }
        .description { color: var(--text-muted); font-size: 1.05rem; margin-bottom: 2rem; line-height: 1.7; }
        
        .stock-info { margin-bottom: 2rem; }
        .in-stock { color: var(--primary); font-weight: 700; padding-left: 1.5rem; position: relative; font-size: 0.95rem; }
        .in-stock::before { content: '✓'; position: absolute; left: 0; color: var(--primary); }
        .out-of-stock { color: var(--error); font-weight: 700; font-size: 0.95rem; }
        
        .purchase-section { display: flex; gap: 1.2rem; align-items: center; background: #fdfdfd; padding: 1.5rem; border-radius: 12px; border: 1px solid #f0f0f0; }
        .qty-control { display: flex; align-items: center; border: 1px solid #ddd; border-radius: 30px; overflow: hidden; height: 45px; background: white; }
        .qty-control button { width: 40px; height: 100%; background: none; font-size: 1.2rem; transition: var(--transition); }
        .qty-control button:hover { background: #f5f5f5; }
        .qty-control span { width: 40px; text-align: center; font-weight: 800; font-size: 1.1rem; }
        .flex-grow { flex-grow: 1; height: 45px; font-size: 1rem; border-radius: 30px; }

        @media (max-width: 1024px) {
          .product-layout { gap: 2rem; padding: 2rem; }
          .product-gallery { height: 400px; }
          .product-details h1 { font-size: 2.2rem; }
        }

        @media (max-width: 768px) {
          .product-layout { grid-template-columns: 1fr; padding: 1.5rem; }
          .product-gallery { height: 320px; }
          .product-details h1 { font-size: 1.8rem; }
          .price-tag { font-size: 1.8rem; margin-bottom: 1rem; }
          .purchase-section { flex-direction: column; gap: 1rem; }
          .qty-control { width: 100%; justify-content: space-between; }
          .qty-control button { width: 60px; }
          .flex-grow { width: 100%; }
          .product-detail-main { padding-top: 1rem; }
        }
      `}</style>
    </>
  );
};

export default ProductDetailPage;
