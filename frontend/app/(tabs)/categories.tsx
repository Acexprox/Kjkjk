import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { productAPI, Category } from '../../services/api';

export default function CategoriesScreen() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const data = await productAPI.getCategories();
      setCategories(data);
    } catch (error) {
      console.error('Error loading categories:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#E91E63" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>الأقسام</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {categories.map((category, index) => (
          <View key={index} style={styles.categorySection}>
            <TouchableOpacity style={styles.categoryHeader}>
              <Ionicons name="chevron-back" size={24} color="#757575" />
              <Text style={styles.categoryName}>{category.name}</Text>
              <View style={styles.categoryIcon}>
                <Ionicons 
                  name={category.name === 'إلكترونيات' ? 'phone-portrait' : 'shirt'} 
                  size={24} 
                  color="#E91E63" 
                />
              </View>
            </TouchableOpacity>

            <View style={styles.subcategoriesContainer}>
              {category.subcategories.map((subcat, subIndex) => (
                <TouchableOpacity
                  key={subIndex}
                  style={styles.subcategoryItem}
                  activeOpacity={0.7}
                >
                  <Ionicons name="chevron-back" size={18} color="#9E9E9E" />
                  <Text style={styles.subcategoryName}>{subcat}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}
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
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212121',
    textAlign: 'center',
  },
  categorySection: {
    marginTop: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginHorizontal: 16,
    overflow: 'hidden',
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FCE4EC',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  categoryName: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
    textAlign: 'right',
    marginRight: 12,
  },
  subcategoriesContainer: {
    paddingVertical: 8,
  },
  subcategoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  subcategoryName: {
    flex: 1,
    fontSize: 15,
    color: '#424242',
    textAlign: 'right',
    marginRight: 8,
  },
});