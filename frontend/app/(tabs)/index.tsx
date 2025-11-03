import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Dimensions,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { FlashList } from '@shopify/flash-list';
import { productAPI, Product } from '../../services/api';
import ProductCard from '../../components/ProductCard';
import CategoryCard from '../../components/CategoryCard';
import BannerCarousel from '../../components/BannerCarousel';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [newProducts, setNewProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadProducts = async () => {
    try {
      const [allProducts, featured, newItems] = await Promise.all([
        productAPI.getProducts({ limit: 20 }),
        productAPI.getProducts({ limit: 8, sort_by: 'featured' }),
        productAPI.getProducts({ limit: 8, sort_by: 'new' }),
      ]);
      
      setProducts(allProducts.products);
      setFeaturedProducts(featured.products);
      setNewProducts(newItems.products);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadProducts();
  }, []);

  const categories = [
    { id: '1', name: 'إلكترونيات', icon: 'phone-portrait', color: '#2196F3' },
    { id: '2', name: 'أزياء', icon: 'shirt', color: '#E91E63' },
    { id: '3', name: 'هواتف', icon: 'phone-portrait', color: '#9C27B0' },
    { id: '4', name: 'أجهزة محمولة', icon: 'laptop', color: '#FF9800' },
    { id: '5', name: 'سماعات', icon: 'headset', color: '#4CAF50' },
    { id: '6', name: 'ساعات', icon: 'watch', color: '#00BCD4' },
  ];

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#E91E63" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity style={styles.menuButton}>
            <Ionicons name="menu" size={28} color="#212121" />
          </TouchableOpacity>
          <Text style={styles.logo}>متجري</Text>
          <TouchableOpacity style={styles.notificationButton}>
            <Ionicons name="notifications-outline" size={26} color="#212121" />
            <View style={styles.notificationDot} />
          </TouchableOpacity>
        </View>
        
        {/* Search Bar */}
        <TouchableOpacity 
          style={styles.searchBar}
          onPress={() => router.push('/search')}
          activeOpacity={0.7}
        >
          <Ionicons name="search" size={20} color="#757575" />
          <Text style={styles.searchPlaceholder}>ابحث عن المنتجات...</Text>
          <Ionicons name="mic" size={20} color="#757575" />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#E91E63']} />
        }
      >
        {/* Banner Carousel */}
        <BannerCarousel />

        {/* Categories */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>الأقسام</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/categories')}>
              <Text style={styles.seeAll}>عرض الكل</Text>
            </TouchableOpacity>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesScroll}
          >
            {categories.map(cat => (
              <CategoryCard key={cat.id} category={cat} />
            ))}
          </ScrollView>
        </View>

        {/* Flash Deals */}
        {featuredProducts.length > 0 && (
          <View style={styles.section}>
            <View style={styles.flashDealsHeader}>
              <View style={styles.flashDealsTitle}>
                <Ionicons name="flash" size={24} color="#FF9800" />
                <Text style={styles.sectionTitle}>عروض مميزة</Text>
              </View>
              <View style={styles.timer}>
                <Ionicons name="time" size={16} color="#E91E63" />
                <Text style={styles.timerText}>ينتهي خلال 23:59:45</Text>
              </View>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.productsScroll}
            >
              {featuredProducts.map(product => (
                <ProductCard key={product._id} product={product} horizontal />
              ))}
            </ScrollView>
          </View>
        )}

        {/* New Arrivals */}
        {newProducts.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>وصل حديثاً</Text>
              <TouchableOpacity>
                <Text style={styles.seeAll}>عرض الكل</Text>
              </TouchableOpacity>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.productsScroll}
            >
              {newProducts.map(product => (
                <ProductCard key={product._id} product={product} horizontal />
              ))}
            </ScrollView>
          </View>
        )}

        {/* All Products Grid */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>جميع المنتجات</Text>
            <TouchableOpacity>
              <Ionicons name="options" size={24} color="#212121" />
            </TouchableOpacity>
          </View>
          <View style={styles.productsGrid}>
            {products.map(product => (
              <ProductCard key={product._id} product={product} />
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  menuButton: {
    padding: 4,
  },
  logo: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#E91E63',
  },
  notificationButton: {
    padding: 4,
    position: 'relative',
  },
  notificationDot: {
    position: 'absolute',
    top: 4,
    left: 4,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF5722',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  searchPlaceholder: {
    flex: 1,
    fontSize: 15,
    color: '#757575',
    textAlign: 'right',
  },
  section: {
    marginTop: 16,
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212121',
  },
  seeAll: {
    fontSize: 14,
    color: '#E91E63',
    fontWeight: '600',
  },
  categoriesScroll: {
    paddingHorizontal: 12,
    gap: 12,
  },
  flashDealsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  flashDealsTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FCE4EC',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  timerText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#E91E63',
  },
  productsScroll: {
    paddingHorizontal: 12,
    gap: 12,
  },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 8,
    gap: 8,
  },
});