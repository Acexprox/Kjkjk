import axios from 'axios';
import Constants from 'expo-constants';

const API_URL = Constants.expoConfig?.extra?.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:8001';

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface Product {
  _id: string;
  name_ar: string;
  name_en: string;
  description_ar: string;
  price: number;
  original_price?: number;
  category: string;
  subcategory: string;
  brand: string;
  rating: number;
  reviews_count: number;
  stock: number;
  images: string[];
  colors?: string[];
  sizes?: string[];
  is_new: boolean;
  is_featured: boolean;
}

export interface Category {
  name: string;
  subcategories: string[];
}

export const productAPI = {
  getProducts: async (params?: any) => {
    const response = await api.get('/products', { params });
    return response.data;
  },
  
  getProduct: async (id: string) => {
    const response = await api.get(`/products/${id}`);
    return response.data;
  },
  
  getCategories: async () => {
    const response = await api.get('/categories');
    return response.data;
  },
  
  getBrands: async () => {
    const response = await api.get('/brands');
    return response.data;
  },
};

export const cartAPI = {
  addToCart: async (item: any) => {
    const response = await api.post('/cart', item);
    return response.data;
  },
};

export const wishlistAPI = {
  addToWishlist: async (productId: string) => {
    const response = await api.post('/wishlist', { product_id: productId });
    return response.data;
  },
};

export const orderAPI = {
  createOrder: async (order: any) => {
    const response = await api.post('/orders', order);
    return response.data;
  },
};