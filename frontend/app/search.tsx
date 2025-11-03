import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { productAPI, Product } from '../services/api';
import ProductCard from '../components/ProductCard';

export default function SearchScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [sortBy, setSortBy] = useState('featured');

  const categories = [
    'الكل',
    'إلكترونيات',
    'أزياء',
  ];

  const sortOptions = [
    { value: 'featured', label: 'مميزة' },
    { value: 'price_low', label: 'السعر: من الأقل' },
    { value: 'price_high', label: 'السعر: من الأعلى' },
    { value: 'rating', label: 'الأعلى تقييماً' },
  ];

  useEffect(() => {
    if (searchQuery.length > 0 || selectedCategory) {
      searchProducts();
    }
  }, [searchQuery, selectedCategory, sortBy]);

  const searchProducts = async () => {
    setLoading(true);
    try {
      const params: any = {
        limit: 50,
        sort_by: sortBy,
      };
      
      if (searchQuery) {
        params.search = searchQuery;
      }
      
      if (selectedCategory && selectedCategory !== 'الكل') {
        params.category = selectedCategory;
      }

      const response = await productAPI.getProducts(params);
      setProducts(response.products);
    } catch (error) {
      console.error('Error searching products:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.closeButton}
          onPress={() => router.back()}
        >
          <Ionicons name="close" size={28} color="#212121" />
        </TouchableOpacity>
        
        <View style={styles.searchBar}>
          <TouchableOpacity onPress={searchProducts}>
            <Ionicons name="search" size={20} color="#757575" />
          </TouchableOpacity>
          <TextInput
            style={styles.searchInput}
            placeholder="ابحث عن المنتجات..."
            placeholderTextColor="#9E9E9E"
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoFocus
            textAlign="right"
            returnKeyType="search"
            onSubmitEditing={searchProducts}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#9E9E9E" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Categories */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesScroll}
      >
        {categories.map((cat, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.categoryChip,
              selectedCategory === cat && styles.selectedCategoryChip,
            ]}
            onPress={() => setSelectedCategory(cat === 'الكل' ? '' : cat)}
          >
            <Text
              style={[
                styles.categoryChipText,
                selectedCategory === cat && styles.selectedCategoryChipText,
              ]}
            >
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Sort Options */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.sortScroll}
      >
        {sortOptions.map(option => (
          <TouchableOpacity
            key={option.value}
            style={[
              styles.sortChip,
              sortBy === option.value && styles.selectedSortChip,
            ]}
            onPress={() => setSortBy(option.value)}
          >
            <Text
              style={[
                styles.sortChipText,
                sortBy === option.value && styles.selectedSortChipText,
              ]}
            >
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Results */}
      <ScrollView showsVerticalScrollIndicator={false}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#E91E63" />
          </View>
        ) : products.length > 0 ? (
          <View style={styles.resultsContainer}>
            <Text style={styles.resultsCount}>
              {products.length} منتج
            </Text>
            <View style={styles.productsGrid}>
              {products.map(product => (
                <ProductCard key={product._id} product={product} />
              ))}
            </View>
          </View>
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="search" size={80} color="#BDBDBD" />
            <Text style={styles.emptyText}>
              {searchQuery
                ? 'لم يتم العثور على منتجات'
                : 'ابحث عن منتجاتك المفضلة'}
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  closeButton: {
    padding: 4,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#212121',
  },
  categoriesScroll: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
    backgroundColor: '#FFFFFF',
  },
  categoryChip: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#FFFFFF',
  },
  selectedCategoryChip: {
    backgroundColor: '#E91E63',
    borderColor: '#E91E63',
  },
  categoryChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#757575',
  },
  selectedCategoryChipText: {
    color: '#FFFFFF',
  },
  sortScroll: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  sortChip: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
  },
  selectedSortChip: {
    backgroundColor: '#FCE4EC',
  },
  sortChipText: {
    fontSize: 13,
    color: '#757575',
  },
  selectedSortChipText: {
    color: '#E91E63',
    fontWeight: '600',
  },
  loadingContainer: {
    paddingVertical: 60,
    alignItems: 'center',
  },
  resultsContainer: {
    padding: 16,
  },
  resultsCount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 16,
    textAlign: 'right',
  },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 100,
  },
  emptyText: {
    fontSize: 16,
    color: '#9E9E9E',
    marginTop: 16,
  },
});
