'use client';
import dynamic from 'next/dynamic';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';

const LocationPicker = dynamic(() => import('@/components/LocationPicker'), { ssr: false });

const CheckoutPage = () => {
  const { user, loading } = useAuth();
  const { cart, cartTotal, clearCart } = useCart();
  const router = useRouter();

  const [address, setAddress] = useState('');
  const [coordinates, setCoordinates] = useState({ lat: null as number | null, lng: null as number | null });
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [couponMsg, setCouponMsg] = useState({ text: '', type: '' });
  const [currentOrderId, setCurrentOrderId] = useState<number | null>(null);

  useEffect(() => {
    // Load Razorpay Script
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  useEffect(() => {
    if (!loading && !user) router.push('/login?redirect=/checkout');
    if (!loading && cart.length === 0) router.push('/cart');
  }, [user, loading, cart]);

  const handleApplyCoupon = async () => {
    if (!couponCode) return;
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/coupons/validate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}`,
        },
        body: JSON.stringify({
          code: couponCode,
          cartItems: cart.map(item => ({ product_id: item.product_id, category_id: item.category_id })),
          totalAmount: cartTotal
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setDiscount(data.discount);
        setAppliedCoupon(data.code);
        setCouponMsg({ text: data.message, type: 'success' });
      } else {
        setDiscount(0);
        setAppliedCoupon('');
        setCouponMsg({ text: data.message, type: 'error' });
      }
    } catch (err) {
      setCouponMsg({ text: 'Error validating coupon', type: 'error' });
    }
  };

  const handleOnlinePayment = async (orderId: number, razorpayOrder: any) => {
    const options = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_test_SbFMAsYMPH8Oau',
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      name: "Vijay Grocery",
      description: "Grocery Order Payment",
      order_id: razorpayOrder.id,
      handler: async (response: any) => {
        try {
          const verifyRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders/verify`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${user?.token}`,
            },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              order_id: orderId
            }),
          });

          if (verifyRes.ok) {
            clearCart();
            alert('Order placed and payment verified successfully!');
            router.push('/dashboard');
          } else {
            alert('Payment verification failed. Please contact support.');
          }
        } catch (err) {
          alert('Error verifying payment.');
        }
      },
      modal: {
        onDismiss: async () => {
          setIsSubmitting(false);
          await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders/log-payment`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${user?.token}`,
            },
            body: JSON.stringify({ order_id: orderId, status: 'cancelled' }),
          });
        }
      },
      prefill: {
        name: user?.name,
        email: user?.email,
        contact: user?.phone
      },
      theme: {
        color: "#27ae60"
      }
    };

    const rzp = new (window as any).Razorpay(options);
    
    rzp.on('payment.failed', async (response: any) => {
      setIsSubmitting(false);
      await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders/log-payment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}`,
        },
        body: JSON.stringify({ 
          order_id: orderId, 
          status: 'failed', 
          error_data: response.error.description 
        }),
      });
      alert(`Payment Failed: ${response.error.description}`);
    });

    rzp.open();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address) return alert('Address is required');

    setIsSubmitting(true);
    try {
      const orderItems = cart.map(item => ({
        product_id: item.product_id,
        variation_id: item.variation_id || null,
        quantity: item.quantity,
        price: item.price
      }));

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}`,
        },
        body: JSON.stringify({
          order_id: currentOrderId,
          address,
          payment_method: paymentMethod,
          total_price: cartTotal - discount,
          coupon_code: appliedCoupon,
          discount_amount: discount,
          items: orderItems,
          latitude: coordinates.lat,
          longitude: coordinates.lng
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setCurrentOrderId(data.orderId);
        if (paymentMethod === 'Online' && data.razorpayOrder) {
          handleOnlinePayment(data.orderId, data.razorpayOrder);
        } else {
          clearCart();
          alert('Order placed successfully!');
          router.push('/dashboard');
        }
      } else {
        alert(data.message || 'Failed to place order');
      }
    } catch (err) {
      alert('Network error. Try again later.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading || !user) return <div className="text-center py-5">Loading...</div>;

  return (
    <>
      <Header />
      <main className="container checkout-main">
        <h1 className="mb-2">Checkout</h1>
        <div className="checkout-layout">
          <form onSubmit={handleSubmit} className="checkout-form card">
            <h3>Delivery Details</h3>
            <div className="form-group mb-2">
              <label>Full Address</label>
              <textarea 
                rows={3} 
                value={address} 
                onChange={(e) => setAddress(e.target.value)} 
                required 
                placeholder="Enter your full address with landmark"
              />
            </div>

            <div className="location-section mb-3">
              <label className="mb-1 block">Pin Exact Location on Map (Optional)</label>
              <LocationPicker 
                onLocationSelect={(lat, lng) => setCoordinates({ lat, lng })}
              />
            </div>

            <h3>Payment Method</h3>
            <div className="payment-options mb-2">
              <label className="radio-label">
                <input 
                  type="radio" 
                  name="payment" 
                  value="COD" 
                  checked={paymentMethod === 'COD'} 
                  onChange={() => setPaymentMethod('COD')} 
                />
                <span>Cash on Delivery (COD)</span>
              </label>
              <label className="radio-label">
                <input 
                  type="radio" 
                  name="payment" 
                  value="Online" 
                  checked={paymentMethod === 'Online'} 
                  onChange={() => setPaymentMethod('Online')} 
                />
                <span>Online Payment (Razorpay/Stripe)</span>
              </label>
            </div>

            <div className="coupon-section mb-2">
              <h4>Have a Coupon?</h4>
              <div className="flex gap-1">
                <input 
                  type="text" 
                  value={couponCode} 
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())} 
                  placeholder="Enter code"
                  className="coupon-input"
                  disabled={!!appliedCoupon}
                />
                <button 
                  type="button" 
                  onClick={handleApplyCoupon} 
                  className="btn-outline"
                  disabled={!!appliedCoupon || !couponCode}
                >
                  Apply
                </button>
              </div>
              {couponMsg.text && (
                <p className={`coupon-msg ${couponMsg.type}`}>{couponMsg.text}</p>
              )}
            </div>

            <button type="submit" className="btn-primary w-100" disabled={isSubmitting}>
              {isSubmitting ? 'Placing Order...' : `Pay & Place Order (₹${(cartTotal - discount).toFixed(2)})`}
            </button>
          </form>

          <div className="order-summary-sidebar">
            <div className="card">
              <h3>Order Items</h3>
              <div className="mini-cart">
                {cart.map(item => (
                  <div key={item.cart_id} className="mini-item">
                    <span>{item.name} x {item.quantity}</span>
                    <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="summary-row">
                <span>Subtotal</span>
                <span>₹{cartTotal.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="summary-row discount">
                  <span>Discount ({appliedCoupon})</span>
                  <span>-₹{discount.toFixed(2)}</span>
                </div>
              )}
              <hr />
              <div className="summary-row total">
                <span>Payable Amount</span>
                <span>₹{(cartTotal - discount).toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />

      <style jsx>{`
        .checkout-main { padding: 2rem 0; min-height: 80vh; }
        .checkout-layout { display: grid; grid-template-columns: 1.5fr 1fr; gap: 2.5rem; align-items: start; }
        .card { background: white; padding: 2rem; border-radius: 12px; box-shadow: var(--shadow); }
        h3 { margin-bottom: 1.5rem; color: var(--text-main); border-bottom: 2px solid #f0f0f0; padding-bottom: 0.5rem; font-size: 1.3rem; }
        
        .radio-label { display: flex; align-items: center; gap: 0.8rem; padding: 1rem; border: 1px solid #eee; border-radius: 8px; cursor: pointer; margin-bottom: 1rem; transition: var(--transition); }
        .radio-label:hover { border-color: var(--primary); background: #f9fffb; }
        .radio-label input { width: auto; }
        
        .mini-cart { margin-bottom: 1.5rem; }
        .mini-item { display: flex; justify-content: space-between; font-size: 0.95rem; color: var(--text-muted); margin-bottom: 0.8rem; border-bottom: 1px dashed #eee; padding-bottom: 0.5rem; }
        
        .summary-row { display: flex; justify-content: space-between; margin-bottom: 0.8rem; color: var(--text-muted); }
        .summary-row.total { font-size: 1.35rem; font-weight: 800; color: var(--primary); margin-top: 1.2rem; border-top: 2px solid #f5f5f5; padding-top: 1rem; }
        .summary-row.discount { color: var(--primary); font-weight: 600; }
        
        .coupon-section { border-top: 1px solid #eee; padding-top: 1.5rem; margin-top: 1rem; }
        .coupon-input { flex: 1; padding: 0.8rem; border: 1px solid #ddd; border-radius: 8px; font-size: 0.9rem; }
        .coupon-msg { font-size: 0.85rem; margin-top: 0.5rem; font-weight: 600; }
        .coupon-msg.success { color: var(--primary); }
        .coupon-msg.error { color: var(--error); }
        
        .flex { display: flex; }
        .gap-1 { gap: 1rem; }
        .w-100 { width: 100%; display: block; }

        @media (max-width: 1024px) {
          .checkout-layout { gap: 1.5rem; }
          .card { padding: 1.5rem; }
        }

        @media (max-width: 900px) { 
          .checkout-layout { grid-template-columns: 1fr; }
          .order-summary-sidebar { order: -1; }
          .checkout-main h1 { font-size: 1.8rem; }
          .checkout-main { padding-top: 1.5rem; }
        }

        @media (max-width: 480px) {
          .flex.gap-1 { flex-direction: column; }
          .coupon-input { width: 100%; }
        }
      `}</style>
    </>
  );
};

export default CheckoutPage;
