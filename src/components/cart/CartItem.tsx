import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { formatCurrency } from '../../utils/helpers';
import { useCartStore } from '../../store/useCartStore';
import type { CartItem as CartItemType } from '../../types';

interface CartItemProps {
  item: CartItemType;
}

export function CartItemRow({ item }: CartItemProps) {
  const { colors, radius, spacing } = useTheme();
  const { updateQuantity, removeItem } = useCartStore();

  const handleDecrement = () => {
    if (item.quantity <= 1) {
      removeItem(item.id);
    } else {
      updateQuantity(item.id, item.quantity - 1);
    }
  };

  const handleIncrement = () => {
    if (item.quantity < item.stock_qty) {
      updateQuantity(item.id, item.quantity + 1);
    }
  };

  return (
    <View style={{
      flexDirection: 'row',
      padding: spacing.lg,
      backgroundColor: colors.surface,
      borderRadius: radius.md,
      marginBottom: spacing.sm,
    }}>
      {/* Image */}
      <View style={{
        width: 90, height: 110, borderRadius: radius.sm,
        overflow: 'hidden', backgroundColor: colors.surfaceElevated,
      }}>
        {item.image_url ? (
          <Image source={{ uri: item.image_url }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
        ) : (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 30 }}>👕</Text>
          </View>
        )}
      </View>

      {/* Details */}
      <View style={{ flex: 1, marginLeft: spacing.md, justifyContent: 'space-between' }}>
        <View>
          <Text numberOfLines={2} style={{ color: colors.text, fontSize: 14, fontWeight: '600' }}>
            {item.product_name}
          </Text>
          <Text style={{ color: colors.textTertiary, fontSize: 12, marginTop: 2 }}>
            {[item.size, item.color].filter(Boolean).join(' / ')}
          </Text>
          {!item.in_stock && (
            <Text style={{ color: colors.error, fontSize: 12, fontWeight: '600', marginTop: 2 }}>
              Out of stock
            </Text>
          )}
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* Quantity stepper */}
          <View style={{
            flexDirection: 'row', alignItems: 'center',
            borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm,
          }}>
            <TouchableOpacity
              onPress={handleDecrement}
              style={{ padding: 8 }}
            >
              <Ionicons
                name={item.quantity <= 1 ? 'trash-outline' : 'remove'}
                size={16}
                color={item.quantity <= 1 ? colors.error : colors.text}
              />
            </TouchableOpacity>
            <Text style={{
              color: colors.text, fontSize: 14, fontWeight: '600',
              minWidth: 28, textAlign: 'center',
            }}>
              {item.quantity}
            </Text>
            <TouchableOpacity
              onPress={handleIncrement}
              disabled={item.quantity >= item.stock_qty}
              style={{ padding: 8, opacity: item.quantity >= item.stock_qty ? 0.3 : 1 }}
            >
              <Ionicons name="add" size={16} color={colors.text} />
            </TouchableOpacity>
          </View>

          {/* Price */}
          <Text style={{ color: colors.text, fontSize: 15, fontWeight: '700' }}>
            {formatCurrency(item.line_total)}
          </Text>
        </View>
      </View>
    </View>
  );
}
