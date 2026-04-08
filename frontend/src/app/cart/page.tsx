'use client';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useCart } from '@/context/CartContext';

const CartPage = () => {
  const { cart, updateQuantity, removeFromCart, cartTotal } = useCart();

  return (
    <>
      <Header />
      <main className="container cart-main">
        <h1 className="mb-2">Your Shopping Cart</h1>

        {cart.length === 0 ? (
          <div className="empty-cart card">
            <p>Your cart is empty.</p>
            <Link href="/" className="btn-primary mt-1 inline-block">Start Shopping</Link>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-items">
              {cart.map((item) => (
                <div key={item.cart_id} className="cart-item card">
                  <div className="item-img">
                    <img src={item.image || '/placeholder.png'} alt={item.name} />
                  </div>
                  <div className="item-info">
                    <h3>{item.product_name || item.name}</h3>
                    {item.variation_name && <p className="item-variation">Variation: {item.variation_name}</p>}
                    <p className="item-price">₹{item.price}</p>
                    <div className="item-controls">
                      <div className="qty-picker">
                        <button onClick={() => updateQuantity(item.cart_id, Math.max(1, item.quantity - 1))}>-</button>
                        <span>{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.cart_id, item.quantity + 1)}>+</button>
                      </div>
                      <button onClick={() => removeFromCart(item.cart_id)} className="remove-btn">Remove</button>
                    </div>
                  </div>
                  <div className="item-total">
                    ₹{(item.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-summary card">
              <h3>Order Summary</h3>
              <div className="summary-row">
                <span>Subtotal</span>
                <span>₹{cartTotal.toFixed(2)}</span>
              </div>
              <div className="summary-row">
                <span>Delivery</span>
                <span className="free">FREE</span>
              </div>
              <hr />
              <div className="summary-row total">
                <span>Total</span>
                <span>₹{cartTotal.toFixed(2)}</span>
              </div>
              <Link href="/checkout" className="btn-primary w-100 mt-2 text-center block">
                Proceed to Checkout
              </Link>
            </div>
          </div>
        )}
      </main>
      <Footer />

      <style jsx>{`
        .cart-main { padding: 2rem 0; min-height: 70vh; }
        .card { background: white; border-radius: 12px; box-shadow: var(--shadow); padding: 1.5rem; }
        .cart-layout { display: grid; grid-template-columns: 2fr 1fr; gap: 2rem; align-items: start; }
        
        .cart-item { display: flex; align-items: center; gap: 1.5rem; margin-bottom: 1.2rem; position: relative; }
        .item-img { width: 90px; height: 90px; background: #f9f9f9; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .item-img img { max-width: 85%; max-height: 85%; object-fit: contain; }
        
        .item-info { flex-grow: 1; }
        .item-info h3 { font-size: 1.05rem; margin-bottom: 0.2rem; color: var(--text-main); }
        .item-variation { font-size: 0.8rem; color: var(--primary); font-weight: 600; margin-bottom: 0.5rem; }
        .item-price { color: var(--text-muted); font-weight: 500; font-size: 0.95rem; margin-bottom: 0.8rem; }
        
        .item-controls { display: flex; align-items: center; gap: 1.5rem; }
        .qty-picker { display: flex; align-items: center; border: 1px solid #eee; border-radius: 20px; background: #f8f8f8; padding: 2px; }
        .qty-picker button { width: 32px; height: 32px; background: white; border-radius: 50%; border: 1px solid #eee; font-weight: bold; }
        .qty-picker span { width: 35px; text-align: center; font-weight: 700; }
        .remove-btn { color: var(--error); font-size: 0.8rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; background: none; }
        
        .item-total { font-weight: 800; font-size: 1.15rem; color: var(--text-main); }

        .cart-summary { position: sticky; top: 100px; }
        .cart-summary h3 { margin-bottom: 1.5rem; border-bottom: 1px solid #f0f0f0; padding-bottom: 0.8rem; }
        .summary-row { display: flex; justify-content: space-between; margin-bottom: 1rem; color: var(--text-muted); }
        .summary-row.total { font-size: 1.4rem; font-weight: 800; color: var(--primary); margin-top: 1rem; }
        .free { color: var(--primary); font-weight: 700; }
        
        @media (max-width: 900px) {
          .cart-layout { grid-template-columns: 1fr; gap: 1.5rem; }
          .cart-main { padding-top: 1.5rem; }
          .cart-main h1 { font-size: 1.8rem; }
        }

        @media (max-width: 600px) {
          .cart-item { flex-wrap: wrap; gap: 1rem; padding: 1.2rem; }
          .item-img { width: 70px; height: 70px; }
          .item-total { width: 100%; text-align: right; border-top: 1px solid #f5f5f5; padding-top: 0.8rem; margin-top: 0.5rem; }
          .item-info { width: calc(100% - 85px); }
          .item-controls { width: 100%; justify-content: space-between; }
        }
      `}</style>
    </>
  );
};

export default CartPage;
