import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCartStore } from '../store/cartStore';
import { orderAPI } from '../services/api';

export default function CheckoutScreen() {
  const items = useCartStore(state => state.items);
  const getTotalPrice = useCartStore(state => state.getTotalPrice());
  const clearCart = useCartStore(state => state.clearCart);
  
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePlaceOrder = async () => {
    if (!fullName || !phone || !address || !city) {
      Alert.alert('تنبيه', 'الرجاء ملء جميع الحقول');
      return;
    }

    setLoading(true);
    try {
      const order = {
        items: items.map(item => ({
          product_id: item.product_id,
          quantity: item.quantity,
          color: item.color,
          size: item.size,
        })),
        total: getTotalPrice,
        shipping_address: {
          full_name: fullName,
          phone,
          address,
          city,
        },
        payment_method: 'cash_on_delivery',
      };

      const response = await orderAPI.createOrder(order);
      
      if (response.success) {
        clearCart();
        Alert.alert(
          'تم بنجاح!',
          response.message,
          [
            {
              text: 'حسناً',
              onPress: () => router.replace('/(tabs)/'),
            },
          ]
        );
      }
    } catch (error) {
      console.error('Error placing order:', error);
      Alert.alert('خطأ', 'حدث خطأ أثناء تقديم الطلب');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-forward" size={24} color="#212121" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>إتمام الطلب</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Shipping Address */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>عنوان الشحن</Text>
              <Ionicons name="location" size={24} color="#E91E63" />
            </View>

            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="الاسم الكامل"
                placeholderTextColor="#9E9E9E"
                value={fullName}
                onChangeText={setFullName}
                textAlign="right"
              />
            </View>

            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="رقم الجوال"
                placeholderTextColor="#9E9E9E"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                textAlign="right"
              />
            </View>

            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="العنوان التفصيلي"
                placeholderTextColor="#9E9E9E"
                value={address}
                onChangeText={setAddress}
                multiline
                numberOfLines={2}
                textAlign="right"
              />
            </View>

            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="المدينة"
                placeholderTextColor="#9E9E9E"
                value={city}
                onChangeText={setCity}
                textAlign="right"
              />
            </View>
          </View>

          {/* Payment Method */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>طريقة الدفع</Text>
              <Ionicons name="card" size={24} color="#E91E63" />
            </View>

            <TouchableOpacity style={styles.paymentOption}>
              <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
              <View style={styles.paymentInfo}>
                <Text style={styles.paymentTitle}>الدفع عند الاستلام</Text>
                <Text style={styles.paymentSubtitle}>نقداً عند استلام الطلب</Text>
              </View>
              <Ionicons name="cash" size={32} color="#4CAF50" />
            </TouchableOpacity>
          </View>

          {/* Order Summary */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>ملخص الطلب</Text>
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryValue}>{getTotalPrice.toFixed(0)} ر.س</Text>
              <Text style={styles.summaryLabel}>المجموع الجزئي</Text>
            </View>
            
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryValue, { color: '#4CAF50' }]}>مجاني</Text>
              <Text style={styles.summaryLabel}>الشحن</Text>
            </View>
            
            <View style={styles.divider} />
            
            <View style={styles.summaryRow}>
              <Text style={styles.totalValue}>{getTotalPrice.toFixed(0)} ر.س</Text>
              <Text style={styles.totalLabel}>الإجمالي</Text>
            </View>
          </View>
        </ScrollView>

        {/* Place Order Button */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.placeOrderButton, loading && styles.disabledButton]}
            onPress={handlePlaceOrder}
            disabled={loading}
          >
            <Text style={styles.placeOrderText}>
              {loading ? 'جاري معالجة الطلب...' : 'تأكيد الطلب'}
            </Text>
            {!loading && <Ionicons name="checkmark-circle" size={24} color="#FFFFFF" />}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212121',
  },
  section: {
    backgroundColor: '#FFFFFF',
    marginTop: 16,
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
    textAlign: 'right',
  },
  inputContainer: {
    marginBottom: 12,
  },
  input: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: '#212121',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  paymentInfo: {
    flex: 1,
    alignItems: 'flex-end',
  },
  paymentTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 4,
  },
  paymentSubtitle: {
    fontSize: 13,
    color: '#757575',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 15,
    color: '#757575',
  },
  summaryValue: {
    fontSize: 15,
    fontWeight: '600',
    color: '#212121',
  },
  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 12,
  },
  totalLabel: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#212121',
  },
  totalValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#E91E63',
  },
  footer: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  placeOrderButton: {
    backgroundColor: '#E91E63',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 16,
    borderRadius: 12,
  },
  disabledButton: {
    backgroundColor: '#BDBDBD',
  },
  placeOrderText: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});