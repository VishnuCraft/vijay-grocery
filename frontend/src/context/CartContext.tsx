'use client';
import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

interface CartItem {
  cart_id: number;
  product_id: number;
  category_id?: number;
  name: string;
  price: number;
  quantity: number;
  image: string;
  product_name?: string;
  variation_id?: number;
  variation_name?: string;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: any, variation?: any, quantity?: number) => Promise<void>;
  updateQuantity: (cartId: number, quantity: number) => Promise<void>;
  removeFromCart: (cartId: number) => Promise<void>;
  clearCart: () => void;
  cartTotal: number;
  fetchCart: () => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const { user } = useAuth();
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

  const fetchCart = async () => {
    if (!user) return;
    try {
      const res = await fetch(`${API_URL}/cart`, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      const data = await res.json();
      if (res.ok) setCart(data);
    } catch (err) {
      console.error('Failed to fetch cart', err);
    }
  };

  useEffect(() => {
    if (user) fetchCart();
    else setCart([]);
  }, [user]);

  const addToCart = async (product: any, variation?: any, quantity = 1) => {
    if (!user) {
      alert('Please login to add items to cart');
      return;
    }
    try {
      const res = await fetch(`${API_URL}/cart`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({ 
          product_id: product.id, 
          variation_id: variation ? variation.id : null,
          quantity 
        }),
      });
      if (res.ok) fetchCart();
    } catch (err) {
      console.error('Add to cart failed', err);
    }
  };

  const updateQuantity = async (cartId: number, quantity: number) => {
    if (!user) return;
    try {
      const res = await fetch(`${API_URL}/cart/${cartId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({ quantity }),
      });
      if (res.ok) fetchCart();
    } catch (err) {
      console.error('Update quantity failed', err);
    }
  };

  const removeFromCart = async (cartId: number) => {
    if (!user) return;
    try {
      const res = await fetch(`${API_URL}/cart/${cartId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${user.token}` },
      });
      if (res.ok) fetchCart();
    } catch (err) {
      console.error('Remove from cart failed', err);
    }
  };

  const clearCart = () => setCart([]);

  const cartTotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, updateQuantity, removeFromCart, clearCart, cartTotal, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
};
