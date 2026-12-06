"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Product } from "@/lib/types";

interface CartLine {
  product: Product;
  size: string;
  qty: number;
}

interface StoreState {
  cart: CartLine[];
  wishlist: string[];
  isCartOpen: boolean;
  isSearchOpen: boolean;
  isMenuOpen: boolean;
  addToCart: (product: Product, size: string) => void;
  removeFromCart: (productId: string, size: string) => void;
  updateQty: (productId: string, size: string, qty: number) => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  openCart: () => void;
  closeCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  setMenuOpen: (open: boolean) => void;
  cartCount: number;
  cartSubtotal: number;
}

const StoreContext = createContext<StoreState | null>(null);

const STORAGE_KEY = "foxbike-cart-v1";
const WISHLIST_KEY = "foxbike-wishlist-v1";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [isCartOpen, setCartOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [isMenuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    // One-time hydration from localStorage after mount: reading it during
    // render would desync server- and client-rendered HTML (SSR has no
    // localStorage), so this intentionally sets state from an effect.
    try {
      const savedCart = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (savedCart) setCart(JSON.parse(savedCart));
      const savedWishlist = localStorage.getItem(WISHLIST_KEY);
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
    } catch {
      // ignore corrupted storage
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // storage unavailable
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // storage unavailable
    }
  }, [wishlist]);

  const addToCart = useCallback((product: Product, size: string) => {
    setCart((prev) => {
      const existing = prev.find((l) => l.product.id === product.id && l.size === size);
      if (existing) {
        return prev.map((l) =>
          l.product.id === product.id && l.size === size ? { ...l, qty: l.qty + 1 } : l
        );
      }
      return [...prev, { product, size, qty: 1 }];
    });
    setCartOpen(true);
  }, []);

  const removeFromCart = useCallback((productId: string, size: string) => {
    setCart((prev) => prev.filter((l) => !(l.product.id === productId && l.size === size)));
  }, []);

  const updateQty = useCallback((productId: string, size: string, qty: number) => {
    setCart((prev) =>
      prev.map((l) =>
        l.product.id === productId && l.size === size ? { ...l, qty: Math.max(1, qty) } : l
      )
    );
  }, []);

  const toggleWishlist = useCallback((productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  }, []);

  const isWishlisted = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  const cartCount = useMemo(() => cart.reduce((sum, l) => sum + l.qty, 0), [cart]);
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, l) => sum + l.qty * l.product.price, 0),
    [cart]
  );

  const value: StoreState = {
    cart,
    wishlist,
    isCartOpen,
    isSearchOpen,
    isMenuOpen,
    addToCart,
    removeFromCart,
    updateQty,
    toggleWishlist,
    isWishlisted,
    openCart: () => setCartOpen(true),
    closeCart: () => setCartOpen(false),
    openSearch: () => setSearchOpen(true),
    closeSearch: () => setSearchOpen(false),
    setMenuOpen,
    cartCount,
    cartSubtotal,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
