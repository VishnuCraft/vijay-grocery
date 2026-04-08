'use client';
import { useState } from 'react';
import Link from 'next/link';

interface Variation {
  id: number;
  name: string;
  price: number;
  stock: number;
}

interface Product {
  id: number;
  name: string;
  price: number;
  image: string;
  category_name?: string;
  variations?: Variation[];
}

const ProductCard = ({ 
  product, 
  addToCart, 
  isInWishlist, 
  toggleWishlist 
}: { 
  product: Product, 
  addToCart: (p: any, v?: any, q?: number) => void,
  isInWishlist?: boolean,
  toggleWishlist?: (productId: number) => void
}) => {
  const [selectedVarId, setSelectedVarId] = useState<number | null>(
    product.variations && product.variations.length > 0 ? product.variations[0].id : null
  );
  const [quantity, setQuantity] = useState(1);

  const selectedVariation = product.variations?.find(v => v.id === selectedVarId);
  const currentPrice = selectedVariation ? selectedVariation.price : product.price;

  return (
    <div className="product-card">
      <div className="wishlist-toggle" onClick={() => toggleWishlist?.(product.id)}>
        {isInWishlist ? '❤️' : '🤍'}
      </div>
      
      <Link href={`/product/${product.id}`}>
        <div className="product-image">
          <img src={product.image || '/placeholder.png'} alt={product.name} />
        </div>
      </Link>

      <div className="product-info">
        <span className="category-tag">{product.category_name || 'Grocery'}</span>
        <Link href={`/product/${product.id}`}>
          <h3>{product.name}</h3>
        </Link>

        {product.variations && product.variations.length > 0 && (
          <div className="variation-selector">
            <select 
              value={selectedVarId || ''} 
              onChange={(e) => setSelectedVarId(Number(e.target.value))}
            >
              {product.variations.map(v => (
                <option key={v.id} value={v.id}>{v.name} - ₹{v.price}</option>
              ))}
            </select>
          </div>
        )}

        <div className="quantity-control">
          <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>-</button>
          <span>{quantity}</span>
          <button onClick={() => setQuantity(quantity + 1)}>+</button>
        </div>

        <div className="product-footer">
          <span className="price">₹{(currentPrice * quantity).toFixed(2)}</span>
          <button 
            onClick={() => addToCart(product, selectedVariation, quantity)} 
            className="add-btn"
          >
            Add
          </button>
        </div>
      </div>

      <style jsx>{`
        .product-card {
          background: white;
          border-radius: 12px;
          box-shadow: 0 4px 15px rgba(0,0,0,0.05);
          overflow: hidden;
          transition: all 0.3s ease;
          display: flex;
          flex-direction: column;
          position: relative;
          border: 1px solid #f0f0f0;
          height: 100%;
        }
        .product-card:hover { transform: translateY(-3px); box-shadow: 0 10px 25px rgba(0,0,0,0.08); }
        
        .wishlist-toggle {
          position: absolute;
          top: 10px;
          right: 10px;
          z-index: 10;
          cursor: pointer;
          font-size: 1.2rem;
          background: white;
          width: 35px;
          height: 35px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 5px rgba(0,0,0,0.1);
        }

        .product-image {
          height: 160px;
          padding: 0.8rem;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #fafafa;
        }
        .product-image img { max-width: 100%; max-height: 100%; object-fit: contain; }

        .product-info { padding: 1rem; display: flex; flex-direction: column; flex-grow: 1; }
        .category-tag { font-size: 0.65rem; color: var(--primary); font-weight: 700; text-transform: uppercase; margin-bottom: 0.4rem; }
        .product-info h3 { font-size: 0.95rem; font-weight: 700; margin-bottom: 0.6rem; color: var(--text-main); height: 2.5rem; overflow: hidden; line-height: 1.3; }

        .variation-selector select { width: 100%; padding: 0.5rem; border-radius: 6px; border: 1px solid #eee; margin-bottom: 0.8rem; font-size: 0.8rem; outline: none; background: #fff; }

        .quantity-control { display: flex; align-items: center; gap: 0.8rem; margin-bottom: 1rem; background: #f5f5f5; width: fit-content; border-radius: 20px; padding: 3px; }
        .quantity-control button { width: 32px; height: 32px; border-radius: 50%; background: white; border: 1px solid #ddd; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 1.1rem; }
        .quantity-control span { font-weight: 700; min-width: 20px; text-align: center; }

        .product-footer { display: flex; justify-content: space-between; align-items: center; margin-top: auto; padding-top: 0.5rem; border-top: 1px solid #f9f9f9; }
        .price { font-size: 1.1rem; font-weight: 800; color: var(--primary); }
        .add-btn { background: var(--primary); color: white; padding: 0.6rem 1rem; font-weight: 700; border-radius: 8px; font-size: 0.85rem; }
        .add-btn:hover { background: #3d8f58; }

        @media (max-width: 768px) {
          .product-image { height: 140px; }
          .product-info { padding: 0.8rem; }
          .product-info h3 { font-size: 0.9rem; height: 2.4rem; }
          .price { font-size: 1rem; }
          .add-btn { padding: 0.5rem 0.8rem; font-size: 0.8rem; }
          .quantity-control button { width: 30px; height: 30px; }
        }
      `}</style>
    </div>
  );
};

export default ProductCard;
