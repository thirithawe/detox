import React, { createContext, useCallback, useEffect, useState } from 'react';
import { cartService } from '../services/cartService';
import { useAuth } from '../hooks/useAuth';
import type { CartDto } from '../types';

export interface CartContextValue {
  cart: CartDto;
  cartLoading: boolean;
  fetchCart: () => Promise<void>;
  addToCart: (productId: number, quantity?: number) => Promise<CartDto>;
  updateQuantity: (itemId: number, quantity: number) => Promise<CartDto>;
  removeItem: (itemId: number) => Promise<CartDto>;
  clearCart: () => Promise<void>;
  resetLocalCart: () => void;
}

export const CartContext = createContext<CartContextValue | null>(null);

const EMPTY_CART: CartDto = { cartId: null, items: [], totalQuantity: 0, totalAmount: 0 };

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isCustomer } = useAuth();
  const [cart, setCart] = useState<CartDto>(EMPTY_CART);
  const [cartLoading, setCartLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated || !isCustomer) {
      setCart(EMPTY_CART);
      return;
    }
    setCartLoading(true);
    try {
      const data = await cartService.getCart();
      setCart(data);
    } catch {
      setCart(EMPTY_CART);
    } finally {
      setCartLoading(false);
    }
  }, [isAuthenticated, isCustomer]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (productId: number, quantity = 1): Promise<CartDto> => {
    const updated = await cartService.addItem(productId, quantity);
    setCart(updated);
    return updated;
  };

  const updateQuantity = async (itemId: number, quantity: number): Promise<CartDto> => {
    const updated = await cartService.updateItemQuantity(itemId, quantity);
    setCart(updated);
    return updated;
  };

  const removeItem = async (itemId: number): Promise<CartDto> => {
    const updated = await cartService.removeItem(itemId);
    setCart(updated);
    return updated;
  };

  const clearCart = async (): Promise<void> => {
    await cartService.clearCart();
    setCart(EMPTY_CART);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        cartLoading,
        fetchCart,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        resetLocalCart: () => setCart(EMPTY_CART),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
