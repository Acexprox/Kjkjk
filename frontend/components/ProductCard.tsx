import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Product } from '../services/api';
import { useCartStore } from '../store/cartStore';
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withSpring 
} from 'react-native-reanimated';

const { width } = Dimensions.get('window');

interface Props {
  product: Product;
  horizontal?: boolean;
}

export default function ProductCard({ product, horizontal = false }: Props) {
  const addToWishlist = useCartStore(state => state.addToWishlist);
  const removeFromWishlist = useCartStore(state => state.removeFromWishlist);
  const isInWishlist = useCartStore(state => state.isInWishlist(product._id));
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handleWishlistPress = () => {
    if (isInWishlist) {
      removeFromWishlist(product._id);
    } else {
      addToWishlist(product._id);
      scale.value = withSpring(1.2, {}, () => {
        scale.value = withSpring(1);
      });
    }
  };

  const discount = product.original_price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0;

  const cardWidth = horizontal ? width * 0.45 : (width - 32) / 2;

  return (
    <TouchableOpacity
      style={[styles.container, { width: cardWidth }]}
      onPress={() => router.push(`/product/${product._id}`)}
      activeOpacity={0.9}
    >
      {/* Image Container */}
      <View style={styles.imageContainer}>
        {product.images && product.images.length > 0 ? (
          <Image
            source={{ uri: product.images[0] }}
            style={styles.image}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.image, styles.placeholderImage]}>
            <Ionicons name="image-outline" size={40} color="#BDBDBD" />
          </View>
        )}
        
        {/* Badges */}
        <View style={styles.badges}>
          {product.is_new && (
            <View style={styles.newBadge}>
              <Text style={styles.badgeText}>جديد</Text>
            </View>
          )}
          {discount > 0 && (
            <View style={styles.discountBadge}>
              <Text style={styles.badgeText}>-{discount}%</Text>
            </View>
          )}
        </View>

        {/* Wishlist Button */}
        <Animated.View style={[styles.wishlistButton, animatedStyle]}>
          <TouchableOpacity onPress={handleWishlistPress}>
            <Ionicons
              name={isInWishlist ? 'heart' : 'heart-outline'}
              size={20}
              color={isInWishlist ? '#E91E63' : '#757575'}
            />
          </TouchableOpacity>
        </Animated.View>
      </View>

      {/* Product Info */}
      <View style={styles.infoContainer}>
        <Text style={styles.brand} numberOfLines={1}>
          {product.brand}
        </Text>
        <Text style={styles.name} numberOfLines={2}>
          {product.name_ar}
        </Text>
        
        {/* Rating */}
        <View style={styles.rating}>
          <Ionicons name="star" size={14} color="#FFC107" />
          <Text style={styles.ratingText}>
            {product.rating.toFixed(1)} ({product.reviews_count})
          </Text>
        </View>

        {/* Price */}
        <View style={styles.priceContainer}>
          <Text style={styles.price}>{product.price.toFixed(0)} ر.س</Text>
          {product.original_price && (
            <Text style={styles.originalPrice}>
              {product.original_price.toFixed(0)} ر.س
            </Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 8,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#F5F5F5',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholderImage: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#EEEEEE',
  },
  badges: {
    position: 'absolute',
    top: 8,
    right: 8,
    gap: 4,
  },
  newBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  discountBadge: {
    backgroundColor: '#E91E63',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  wishlistButton: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: '#FFFFFF',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  infoContainer: {
    padding: 12,
  },
  brand: {
    fontSize: 11,
    color: '#757575',
    marginBottom: 4,
    textAlign: 'right',
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 6,
    textAlign: 'right',
    lineHeight: 18,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 8,
  },
  ratingText: {
    fontSize: 12,
    color: '#757575',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
  },
  price: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#E91E63',
  },
  originalPrice: {
    fontSize: 12,
    color: '#9E9E9E',
    textDecorationLine: 'line-through',
  },
});