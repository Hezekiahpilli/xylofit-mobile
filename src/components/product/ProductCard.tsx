import React from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../theme';
import { formatCurrency, getDiscountPercent } from '../../utils/helpers';
import type { ProductListItem, SearchResult } from '../../types';

const SCREEN_WIDTH = Dimensions.get('window').width;
const CARD_GAP = 12;
const CARD_WIDTH = (SCREEN_WIDTH - 16 * 2 - CARD_GAP) / 2;

type Product = ProductListItem | SearchResult;

interface ProductCardProps {
  product: Product;
  fullWidth?: boolean;
}

export function ProductCard({ product, fullWidth }: ProductCardProps) {
  const { colors, radius, spacing } = useTheme();
  const router = useRouter();
  const discount = product.compare_price
    ? getDiscountPercent(product.price, product.compare_price)
    : 0;

  const width = fullWidth ? '100%' : CARD_WIDTH;

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => router.push(`/product/${product.id}`)}
      style={{ width, marginBottom: spacing.lg }}
    >
      {/* Image */}
      <View style={{
        width: '100%',
        aspectRatio: 3 / 4,
        borderRadius: radius.md,
        overflow: 'hidden',
        backgroundColor: colors.surface,
      }}>
        {product.primary_image_url ? (
          <Image
            source={{ uri: product.primary_image_url }}
            style={{ width: '100%', height: '100%' }}
            resizeMode="cover"
          />
        ) : (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: colors.textTertiary, fontSize: 40 }}>👕</Text>
          </View>
        )}

        {/* Sale badge */}
        {discount > 0 && (
          <View style={{
            position: 'absolute', top: 8, left: 8,
            backgroundColor: colors.sale, borderRadius: 4,
            paddingHorizontal: 8, paddingVertical: 3,
          }}>
            <Text style={{ color: '#FFF', fontSize: 11, fontWeight: '700' }}>
              -{discount}%
            </Text>
          </View>
        )}

        {/* Out of stock overlay */}
        {product.total_stock === 0 && (
          <View style={{
            ...StyleSheet.absoluteFillObject,
            backgroundColor: 'rgba(0,0,0,0.5)',
            alignItems: 'center', justifyContent: 'center',
          }}>
            <Text style={{ color: '#FFF', fontWeight: '700', fontSize: 13, letterSpacing: 1 }}>
              SOLD OUT
            </Text>
          </View>
        )}
      </View>

      {/* Info */}
      <View style={{ paddingTop: spacing.sm }}>
        <Text
          numberOfLines={2}
          style={{ color: colors.text, fontSize: 14, fontWeight: '500', lineHeight: 18 }}
        >
          {product.name}
        </Text>

        {product.category && 'name' in product.category && (
          <Text style={{ color: colors.textTertiary, fontSize: 12, marginTop: 2 }}>
            {(product.category as any).name || (product as any).category_name}
          </Text>
        )}

        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 6 }}>
          <Text style={{ color: colors.text, fontSize: 15, fontWeight: '700' }}>
            {formatCurrency(product.price)}
          </Text>
          {product.compare_price && product.compare_price > product.price && (
            <Text style={{
              color: colors.textTertiary, fontSize: 13,
              textDecorationLine: 'line-through',
            }}>
              {formatCurrency(product.compare_price)}
            </Text>
          )}
        </View>

        {/* Rating */}
        {product.avg_rating != null && product.avg_rating > 0 && (
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 4 }}>
            <Text style={{ fontSize: 12 }}>⭐</Text>
            <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
              {Number(product.avg_rating).toFixed(1)} ({product.review_count})
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}
