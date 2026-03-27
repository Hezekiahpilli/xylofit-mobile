import React, { useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/theme';
import { useCartStore } from '../../src/store/useCartStore';
import { useAuthStore } from '../../src/store/useAuthStore';
import { CartItemRow } from '../../src/components/cart/CartItem';
import { Button } from '../../src/components/ui/Button';
import { formatCurrency } from '../../src/utils/helpers';

export default function CartScreen() {
  const { colors, spacing, radius, typography } = useTheme();
  const router = useRouter();
  const { cart, isLoading, fetchCart, clearCart } = useCartStore();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    if (isAuthenticated) fetchCart();
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', padding: 40 }}>
        <Ionicons name="bag-handle-outline" size={64} color={colors.border} />
        <Text style={{ ...typography.h2, color: colors.text, marginTop: spacing.xl, textAlign: 'center' }}>
          Your bag is empty
        </Text>
        <Text style={{ color: colors.textSecondary, fontSize: 15, marginTop: spacing.sm, textAlign: 'center' }}>
          Sign in to view your saved items
        </Text>
        <Button title="Sign In" onPress={() => router.push('/(auth)/login')} style={{ marginTop: spacing['2xl'] }} />
      </SafeAreaView>
    );
  }

  if (isLoading && !cart) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={colors.text} />
      </SafeAreaView>
    );
  }

  const isEmpty = !cart || cart.items.length === 0;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <View style={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.md, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ ...typography.h1, color: colors.text }}>
          Your Bag {cart && cart.item_count > 0 ? `(${cart.item_count})` : ''}
        </Text>
        {!isEmpty && (
          <TouchableOpacity onPress={clearCart}>
            <Text style={{ color: colors.textTertiary, fontSize: 13 }}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>

      {isEmpty ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 }}>
          <Ionicons name="bag-handle-outline" size={64} color={colors.border} />
          <Text style={{ ...typography.h3, color: colors.textSecondary, marginTop: spacing.xl }}>
            Your bag is empty
          </Text>
          <Button title="Start Shopping" variant="outline" onPress={() => router.push('/(tabs)/')} style={{ marginTop: spacing.xl }} />
        </View>
      ) : (
        <>
          <FlatList
            data={cart!.items}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingHorizontal: spacing.lg }}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => <CartItemRow item={item} />}
          />

          {/* Summary */}
          <View style={{
            paddingHorizontal: spacing.lg, paddingVertical: spacing.lg,
            borderTopWidth: 1, borderTopColor: colors.border,
            backgroundColor: colors.background,
          }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
              <Text style={{ color: colors.textSecondary, fontSize: 14 }}>Subtotal</Text>
              <Text style={{ color: colors.text, fontSize: 14 }}>{formatCurrency(cart!.subtotal)}</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
              <Text style={{ color: colors.textSecondary, fontSize: 14 }}>Estimated Tax</Text>
              <Text style={{ color: colors.text, fontSize: 14 }}>{formatCurrency(cart!.estimated_tax)}</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.lg, paddingTop: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border }}>
              <Text style={{ color: colors.text, fontSize: 17, fontWeight: '700' }}>Estimated Total</Text>
              <Text style={{ color: colors.text, fontSize: 17, fontWeight: '700' }}>{formatCurrency(cart!.estimated_total)}</Text>
            </View>

            {cart!.subtotal < 75 && (
              <Text style={{ color: colors.textTertiary, fontSize: 12, textAlign: 'center', marginBottom: spacing.sm }}>
                Add {formatCurrency(75 - cart!.subtotal)} more for free shipping
              </Text>
            )}

            <Button title="Checkout" onPress={() => router.push('/checkout/')} size="lg" fullWidth />
          </View>
        </>
      )}
    </SafeAreaView>
  );
}
