import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/theme';
import { useAuthStore } from '../../src/store/useAuthStore';
import { ordersApi } from '../../src/api/orders';
import { Button } from '../../src/components/ui/Button';
import { formatCurrency, formatDate, getStatusColor } from '../../src/utils/helpers';
import type { Order } from '../../src/types';

export default function OrdersScreen() {
  const { colors, spacing, radius, typography } = useTheme();
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const data = await ordersApi.list(1, 20);
      setOrders(data.items);
    } catch { }
    setLoading(false);
  };

  useEffect(() => {
    if (isAuthenticated) load();
    else setLoading(false);
  }, [isAuthenticated]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', padding: 40 }}>
        <Ionicons name="receipt-outline" size={64} color={colors.border} />
        <Text style={{ ...typography.h2, color: colors.text, marginTop: spacing.xl }}>Track your orders</Text>
        <Text style={{ color: colors.textSecondary, fontSize: 15, marginTop: spacing.sm, textAlign: 'center' }}>
          Sign in to view your order history
        </Text>
        <Button title="Sign In" onPress={() => router.push('/(auth)/login')} style={{ marginTop: spacing['2xl'] }} />
      </SafeAreaView>
    );
  }

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={colors.text} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.md }}>
        <Text style={{ ...typography.h1, color: colors.text }}>My Orders</Text>
      </View>

      <FlatList
        data={orders}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: spacing.lg }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.text} />}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', paddingTop: 60 }}>
            <Ionicons name="receipt-outline" size={48} color={colors.border} />
            <Text style={{ color: colors.textSecondary, fontSize: 16, marginTop: spacing.md }}>No orders yet</Text>
            <Button title="Start Shopping" variant="outline" onPress={() => router.push('/(tabs)/')} style={{ marginTop: spacing.xl }} />
          </View>
        }
        renderItem={({ item: order }) => (
          <TouchableOpacity
            style={{
              backgroundColor: colors.surface, borderRadius: radius.md,
              padding: spacing.lg, marginBottom: spacing.sm,
            }}
          >
            {/* Header */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: colors.text, fontSize: 15, fontWeight: '700' }}>
                {order.order_number}
              </Text>
              <View style={{
                backgroundColor: getStatusColor(order.status) + '20',
                paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.full,
              }}>
                <Text style={{ color: getStatusColor(order.status), fontSize: 11, fontWeight: '700', textTransform: 'uppercase' }}>
                  {order.status}
                </Text>
              </View>
            </View>

            {/* Details */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.md }}>
              <Text style={{ color: colors.textSecondary, fontSize: 13 }}>
                {formatDate(order.created_at)} · {order.item_count} item{order.item_count !== 1 ? 's' : ''}
              </Text>
              <Text style={{ color: colors.text, fontSize: 15, fontWeight: '700' }}>
                {formatCurrency(order.total)}
              </Text>
            </View>

            {order.tracking_number && (
              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm }}>
                <Ionicons name="airplane" size={14} color={colors.info} />
                <Text style={{ color: colors.info, fontSize: 12, marginLeft: 4 }}>
                  Tracking: {order.tracking_number}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}
