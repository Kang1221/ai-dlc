"use client";

import React, { createContext, useContext, useReducer, useEffect, useCallback, useMemo } from "react";
import { safeGetItem, safeSetItem, STORAGE_KEYS } from "@/lib/storage-utils";
import type { CartItem } from "@/types/models";
import type { Menu } from "@/types/models";

// Actions
type CartAction =
  | { type: "ADD_ITEM"; menu: Menu }
  | { type: "REMOVE_ITEM"; menuId: number }
  | { type: "UPDATE_QUANTITY"; menuId: number; quantity: number }
  | { type: "CLEAR_CART" }
  | { type: "RESTORE_CART"; items: CartItem[] };

interface CartState {
  items: CartItem[];
}

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "ADD_ITEM": {
      const existing = state.items.find((item) => item.menuId === action.menu.id);
      if (existing) {
        return {
          items: state.items.map((item) =>
            item.menuId === action.menu.id
              ? { ...item, quantity: Math.min(item.quantity + 1, 99) }
              : item
          ),
        };
      }
      return {
        items: [
          ...state.items,
          {
            menuId: action.menu.id,
            name: action.menu.name,
            price: action.menu.price,
            quantity: 1,
            imageUrl: action.menu.image_url,
          },
        ],
      };
    }
    case "REMOVE_ITEM":
      return {
        items: state.items.filter((item) => item.menuId !== action.menuId),
      };
    case "UPDATE_QUANTITY": {
      if (action.quantity <= 0) {
        return {
          items: state.items.filter((item) => item.menuId !== action.menuId),
        };
      }
      return {
        items: state.items.map((item) =>
          item.menuId === action.menuId
            ? { ...item, quantity: Math.min(action.quantity, 99) }
            : item
        ),
      };
    }
    case "CLEAR_CART":
      return { items: [] };
    case "RESTORE_CART":
      return { items: action.items };
    default:
      return state;
  }
}

interface CartContextValue {
  items: CartItem[];
  totalAmount: number;
  itemCount: number;
  addItem: (menu: Menu) => void;
  removeItem: (menuId: number) => void;
  updateQuantity: (menuId: number, quantity: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });

  // 앱 로드 시 localStorage에서 장바구니 복원
  useEffect(() => {
    const savedItems = safeGetItem<CartItem[]>(STORAGE_KEYS.CART_ITEMS, []);
    if (savedItems.length > 0) {
      dispatch({ type: "RESTORE_CART", items: savedItems });
    }
  }, []);

  // 장바구니 변경 시 localStorage에 저장 (디바운스 300ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      safeSetItem(STORAGE_KEYS.CART_ITEMS, state.items);
    }, 300);

    return () => clearTimeout(timer);
  }, [state.items]);

  const totalAmount = useMemo(
    () => state.items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [state.items]
  );

  const itemCount = useMemo(
    () => state.items.reduce((sum, item) => sum + item.quantity, 0),
    [state.items]
  );

  const addItem = useCallback((menu: Menu) => {
    dispatch({ type: "ADD_ITEM", menu });
  }, []);

  const removeItem = useCallback((menuId: number) => {
    dispatch({ type: "REMOVE_ITEM", menuId });
  }, []);

  const updateQuantity = useCallback((menuId: number, quantity: number) => {
    dispatch({ type: "UPDATE_QUANTITY", menuId, quantity });
  }, []);

  const clearCart = useCallback(() => {
    dispatch({ type: "CLEAR_CART" });
  }, []);

  const value = useMemo(
    () => ({
      items: state.items,
      totalAmount,
      itemCount,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
    }),
    [state.items, totalAmount, itemCount, addItem, removeItem, updateQuantity, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
