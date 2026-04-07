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
        .cart-main { padding: 3rem 0; min-height: 70vh; }
        .card { background: white; border-radius: 12px; box-shadow: var(--shadow); padding: 1.5rem; }
        .cart-layout { display: grid; grid-template-columns: 2fr 1fr; gap: 2rem; }
        .cart-item { display: flex; align-items: center; gap: 1.5rem; margin-bottom: 1rem; }
        .item-img { width: 100px; height: 100px; background: #f9f9f9; border-radius: 8px; display: flex; align-items: center; justify-content: center; }
        .item-img img { max-width: 90%; max-height: 90%; object-fit: contain; }
        .item-info { flex-grow: 1; }
        .item-info h3 { font-size: 1.1rem; margin-bottom: 0.3rem; }
        .item-price { color: var(--primary); font-weight: 700; margin-bottom: 1rem; }
        .item-controls { display: flex; align-items: center; gap: 2rem; }
        .qty-picker { display: flex; align-items: center; border: 1px solid #ddd; border-radius: 6px; }
        .qty-picker button { width: 30px; height: 30px; background: #f0f0f0; }
        .qty-picker span { width: 40px; text-align: center; font-weight: 600; }
        .remove-btn { color: var(--error); font-size: 0.85rem; font-weight: 600; }
        .item-total { font-weight: 800; font-size: 1.1rem; }
        .summary-row { display: flex; justify-content: space-between; margin-bottom: 1rem; color: var(--text-muted); }
        .summary-row.total { font-size: 1.3rem; font-weight: 800; color: var(--text-main); margin-top: 1rem; }
        .free { color: var(--primary); font-weight: 700; }
        .w-100 { width: 100%; display: block; }
        .block { display: block; }
        .inline-block { display: inline-block; }
        @media (max-width: 900px) { .cart-layout { grid-template-columns: 1fr; } }
      `}</style>
    </>
  );
};

export default CartPage;
