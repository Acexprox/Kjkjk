import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

export default function ProfileScreen() {
  const menuItems = [
    { id: '1', icon: 'person-outline', title: 'معلومات الحساب', color: '#2196F3' },
    { id: '2', icon: 'receipt-outline', title: 'طلباتي', color: '#4CAF50' },
    { id: '3', icon: 'heart-outline', title: 'المفضلة', color: '#E91E63' },
    { id: '4', icon: 'location-outline', title: 'العناوين', color: '#FF9800' },
    { id: '5', icon: 'card-outline', title: 'طرق الدفع', color: '#9C27B0' },
    { id: '6', icon: 'notifications-outline', title: 'الإشعارات', color: '#00BCD4' },
    { id: '7', icon: 'language-outline', title: 'اللغة', color: '#795548' },
    { id: '8', icon: 'help-circle-outline', title: 'الدعم', color: '#607D8B' },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>حسابي</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={40} color="#FFFFFF" />
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.guestTitle}>مرحباً بك!</Text>
            <Text style={styles.guestSubtitle}>ضيف</Text>
          </View>
        </View>

        {/* Menu Items */}
        <View style={styles.menuContainer}>
          {menuItems.map(item => (
            <TouchableOpacity key={item.id} style={styles.menuItem}>
              <Ionicons name="chevron-back" size={20} color="#9E9E9E" />
              <Text style={styles.menuText}>{item.title}</Text>
              <View style={[styles.menuIcon, { backgroundColor: item.color + '20' }]}>
                <Ionicons name={item.icon} size={24} color={item.color} />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appVersion}>إصدار التطبيق: 1.0.0</Text>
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
  profileCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#E91E63',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 16,
  },
  profileInfo: {
    flex: 1,
    alignItems: 'flex-end',
  },
  guestTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 4,
  },
  guestSubtitle: {
    fontSize: 14,
    color: '#757575',
  },
  menuContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  menuIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    color: '#212121',
    textAlign: 'right',
    marginRight: 12,
  },
  appInfo: {
    alignItems: 'center',
    padding: 24,
  },
  appVersion: {
    fontSize: 13,
    color: '#9E9E9E',
  },
});