import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { useTheme } from '../../src/theme';
import { useCartStore } from '../../src/store/useCartStore';
import { authApi } from '../../src/api/auth';
import { ordersApi } from '../../src/api/orders';
import { Button } from '../../src/components/ui/Button';
import { formatCurrency } from '../../src/utils/helpers';
import type { Address, Order } from '../../src/types';

export default function CheckoutScreen() {
  const { colors, spacing, radius, typography } = useTheme();
  const router = useRouter();
  const { cart, clearCart } = useCartStore();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const addrs = await authApi.getAddresses();
        setAddresses(addrs);
        const defaultAddr = addrs.find(a => a.is_default) || addrs[0];
        if (defaultAddr) setSelectedAddress(defaultAddr.id);
      } catch { }
      setLoading(false);
    })();
  }, []);

  const handleCheckout = async () => {
    if (!selectedAddress) {
      Toast.show({ type: 'error', text1: 'Please select a shipping address' });
      return;
    }

    setProcessing(true);
    try {
      // In production, collect real Stripe payment method via @stripe/stripe-react-native
      const result = await ordersApi.checkout({
        shipping_address_id: selectedAddress,
        stripe_payment_method_id: 'pm_card_visa', // Test payment method
      });
      setOrder(result);
      Toast.show({ type: 'success', text1: 'Order placed!', text2: result.order_number });
    } catch (err: any) {
      Toast.show({ type: 'error', text1: 'Checkout failed', text2: err.message });
    }
    setProcessing(false);
  };

  // ── Order confirmation ─────────────────────────────────
  if (order) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', padding: 40 }}>
        <View style={{
          width: 80, height: 80, borderRadius: 40,
          backgroundColor: colors.success + '20',
          alignItems: 'center', justifyContent: 'center',
        }}>
          <Ionicons name="checkmark" size={40} color={colors.success} />
        </View>
        <Text style={{ ...typography.h1, color: colors.text, marginTop: spacing['2xl'], textAlign: 'center' }}>
          Order Confirmed!
        </Text>
        <Text style={{ color: colors.textSecondary, fontSize: 15, marginTop: spacing.sm, textAlign: 'center' }}>
          {order.order_number}
        </Text>
        <Text style={{ color: colors.textTertiary, fontSize: 14, marginTop: spacing.sm, textAlign: 'center' }}>
          We'll send you a confirmation email with tracking details once your order ships.
        </Text>

        <View style={{
          backgroundColor: colors.surface, borderRadius: radius.md,
          padding: spacing.lg, width: '100%', marginTop: spacing['2xl'],
        }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
            <Text style={{ color: colors.textSecondary, fontSize: 14 }}>Items</Text>
            <Text style={{ color: colors.text, fontSize: 14 }}>{order.item_count}</Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: colors.text, fontSize: 17, fontWeight: '700' }}>Total</Text>
            <Text style={{ color: colors.text, fontSize: 17, fontWeight: '700' }}>{formatCurrency(order.total)}</Text>
          </View>
        </View>

        <Button title="View Orders" onPress={() => { router.replace('/(tabs)/orders'); }} style={{ marginTop: spacing['2xl'] }} fullWidth />
        <Button title="Continue Shopping" variant="outline" onPress={() => router.replace('/(tabs)/')} style={{ marginTop: spacing.sm }} fullWidth />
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

  const shippingFee = (cart?.subtotal || 0) >= 75 ? 0 : 5.99;
  const estimatedTotal = (cart?.estimated_total || 0) + shippingFee;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.border }}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="close" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={{ ...typography.h2, color: colors.text, marginLeft: spacing.md }}>Checkout</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.lg }} showsVerticalScrollIndicator={false}>
        {/* ── Shipping Address ─────────────────────────── */}
        <Text style={{ ...typography.label, color: colors.textTertiary, marginBottom: spacing.sm }}>
          SHIPPING ADDRESS
        </Text>

        {addresses.length === 0 ? (
          <View style={{ backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.lg, alignItems: 'center' }}>
            <Text style={{ color: colors.textSecondary, fontSize: 14 }}>No addresses saved</Text>
            <Button title="Add Address" variant="outline" size="sm" onPress={() => {}} style={{ marginTop: spacing.md }} />
          </View>
        ) : (
          addresses.map((addr) => (
            <TouchableOpacity
              key={addr.id}
              onPress={() => setSelectedAddress(addr.id)}
              style={{
                backgroundColor: colors.surface, borderRadius: radius.md,
                padding: spacing.lg, marginBottom: spacing.sm,
                borderWidth: selectedAddress === addr.id ? 2 : 1,
                borderColor: selectedAddress === addr.id ? colors.text : colors.border,
              }}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ color: colors.text, fontSize: 14, fontWeight: '600' }}>
                  {addr.label || 'Address'}
                </Text>
                {selectedAddress === addr.id && (
                  <Ionicons name="checkmark-circle" size={20} color={colors.text} />
                )}
              </View>
              <Text style={{ color: colors.textSecondary, fontSize: 13, marginTop: 4 }}>
                {addr.line_1}{addr.line_2 ? `, ${addr.line_2}` : ''}
              </Text>
              <Text style={{ color: colors.textSecondary, fontSize: 13 }}>
                {[addr.city, addr.state, addr.postal_code].filter(Boolean).join(', ')}
              </Text>
            </TouchableOpacity>
          ))
        )}

        {/* ── Payment Method ──────────────────────────── */}
        <Text style={{ ...typography.label, color: colors.textTertiary, marginTop: spacing['2xl'], marginBottom: spacing.sm }}>
          PAYMENT
        </Text>
        <View style={{
          backgroundColor: colors.surface, borderRadius: radius.md,
          padding: spacing.lg, flexDirection: 'row', alignItems: 'center',
        }}>
          <Ionicons name="card" size={24} color={colors.info} />
          <View style={{ marginLeft: spacing.md }}>
            <Text style={{ color: colors.text, fontSize: 14, fontWeight: '600' }}>•••• •••• •••• 4242</Text>
            <Text style={{ color: colors.textTertiary, fontSize: 12 }}>Visa — Test Card</Text>
          </View>
        </View>

        {/* ── Order Summary ───────────────────────────── */}
        <Text style={{ ...typography.label, color: colors.textTertiary, marginTop: spacing['2xl'], marginBottom: spacing.sm }}>
          ORDER SUMMARY
        </Text>
        <View style={{ backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.lg }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
            <Text style={{ color: colors.textSecondary, fontSize: 14 }}>
              Subtotal ({cart?.item_count} items)
            </Text>
            <Text style={{ color: colors.text, fontSize: 14 }}>{formatCurrency(cart?.subtotal || 0)}</Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
            <Text style={{ color: colors.textSecondary, fontSize: 14 }}>Shipping</Text>
            <Text style={{ color: shippingFee === 0 ? colors.success : colors.text, fontSize: 14, fontWeight: shippingFee === 0 ? '600' : '400' }}>
              {shippingFee === 0 ? 'FREE' : formatCurrency(shippingFee)}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
            <Text style={{ color: colors.textSecondary, fontSize: 14 }}>Tax</Text>
            <Text style={{ color: colors.text, fontSize: 14 }}>{formatCurrency(cart?.estimated_tax || 0)}</Text>
          </View>
          <View style={{ borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.sm, marginTop: spacing.sm, flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: colors.text, fontSize: 17, fontWeight: '700' }}>Total</Text>
            <Text style={{ color: colors.text, fontSize: 17, fontWeight: '700' }}>{formatCurrency(estimatedTotal)}</Text>
          </View>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* ── Place Order Button ─────────────────────────── */}
      <View style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        padding: spacing.lg, paddingBottom: 36,
        backgroundColor: colors.background,
        borderTopWidth: 1, borderTopColor: colors.border,
      }}>
        <Button
          title={`Place Order — ${formatCurrency(estimatedTotal)}`}
          onPress={handleCheckout}
          loading={processing}
          disabled={!selectedAddress || !cart || cart.items.length === 0}
          size="lg"
          fullWidth
        />
      </View>
    </SafeAreaView>
  );
}
