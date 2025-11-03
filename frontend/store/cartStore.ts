import { create } from 'zustand';

export interface CartItem {
  product_id: string;
  name_ar: string;
  price: number;
  quantity: number;
  color?: string;
  size?: string;
  image: string;
}

interface CartStore {
  items: CartItem[];
  wishlist: string[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (product_id: string) => void;
  updateQuantity: (product_id: string, quantity: number) => void;
  clearCart: () => void;
  getTotalPrice: () => number;
  getTotalItems: () => number;
  addToWishlist: (product_id: string) => void;
  removeFromWishlist: (product_id: string) => void;
  isInWishlist: (product_id: string) => boolean;
}

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  wishlist: [],
  
  addToCart: (item) => {
    const items = get().items;
    const existingItem = items.find(i => 
      i.product_id === item.product_id && 
      i.color === item.color && 
      i.size === item.size
    );
    
    if (existingItem) {
      set({
        items: items.map(i =>
          i.product_id === item.product_id && i.color === item.color && i.size === item.size
            ? { ...i, quantity: i.quantity + item.quantity }
            : i
        )
      });
    } else {
      set({ items: [...items, item] });
    }
  },
  
  removeFromCart: (product_id) => {
    set({ items: get().items.filter(i => i.product_id !== product_id) });
  },
  
  updateQuantity: (product_id, quantity) => {
    if (quantity <= 0) {
      get().removeFromCart(product_id);
    } else {
      set({
        items: get().items.map(i =>
          i.product_id === product_id ? { ...i, quantity } : i
        )
      });
    }
  },
  
  clearCart: () => set({ items: [] }),
  
  getTotalPrice: () => {
    return get().items.reduce((total, item) => total + (item.price * item.quantity), 0);
  },
  
  getTotalItems: () => {
    return get().items.reduce((total, item) => total + item.quantity, 0);
  },
  
  addToWishlist: (product_id) => {
    const wishlist = get().wishlist;
    if (!wishlist.includes(product_id)) {
      set({ wishlist: [...wishlist, product_id] });
    }
  },
  
  removeFromWishlist: (product_id) => {
    set({ wishlist: get().wishlist.filter(id => id !== product_id) });
  },
  
  isInWishlist: (product_id) => {
    return get().wishlist.includes(product_id);
  },
}));
