import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, Image, TouchableOpacity,
  Dimensions, FlatList, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { useTheme } from '../../src/theme';
import { productsApi } from '../../src/api/products';
import { useCartStore } from '../../src/store/useCartStore';
import { useAuthStore } from '../../src/store/useAuthStore';
import { Button } from '../../src/components/ui/Button';
import { ProductCard } from '../../src/components/product/ProductCard';
import { formatCurrency, getDiscountPercent } from '../../src/utils/helpers';
import type { ProductDetail, ProductVariant, SearchResult } from '../../src/types';

const { width: SCREEN_W } = Dimensions.get('window');

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, spacing, radius, typography } = useTheme();
  const router = useRouter();
  const { addItem } = useCartStore();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  const [similar, setSimilar] = useState<SearchResult[]>([]);

  // Selection state
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const p = await productsApi.getById(id);
        setProduct(p);

        // Set default selections
        const colors = [...new Set(p.variants.filter(v => v.color).map(v => v.color!))];
        if (colors.length > 0) setSelectedColor(colors[0]);

        // Load similar
        productsApi.similar(id).then(setSimilar).catch(() => {});
      } catch { }
      setLoading(false);
    })();
  }, [id]);

  if (loading || !product) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={colors.text} />
      </SafeAreaView>
    );
  }

  // Derive available options
  const uniqueColors = [...new Set(product.variants.filter(v => v.color).map(v => v.color!))];
  const colorHexMap: Record<string, string> = {};
  product.variants.forEach(v => { if (v.color && v.color_hex) colorHexMap[v.color] = v.color_hex; });

  const availableSizes = [...new Set(
    product.variants
      .filter(v => (!selectedColor || v.color === selectedColor) && v.stock_qty > 0)
      .map(v => v.size!)
      .filter(Boolean)
  )];

  const allSizes = [...new Set(product.variants.filter(v => v.size).map(v => v.size!))];

  const selectedVariant = product.variants.find(
    v => v.color === selectedColor && v.size === selectedSize
  );

  const discount = product.compare_price ? getDiscountPercent(product.price, product.compare_price) : 0;

  const handleAddToCart = async () => {
    if (!selectedVariant) {
      Toast.show({ type: 'error', text1: 'Please select a size' });
      return;
    }
    if (!isAuthenticated) {
      router.push('/(auth)/login');
      return;
    }
    setAddingToCart(true);
    try {
      await addItem(selectedVariant.id, 1);
      Toast.show({ type: 'success', text1: 'Added to bag', text2: `${product.name} — ${selectedSize}` });
    } catch (err: any) {
      Toast.show({ type: 'error', text1: 'Failed to add', text2: err.message });
    }
    setAddingToCart(false);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Back button */}
      <TouchableOpacity
        onPress={() => router.back()}
        style={{
          position: 'absolute', top: 50, left: 16, zIndex: 10,
          width: 36, height: 36, borderRadius: 18,
          backgroundColor: colors.overlay, alignItems: 'center', justifyContent: 'center',
        }}
      >
        <Ionicons name="arrow-back" size={20} color="#FFF" />
      </TouchableOpacity>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* ── Image carousel ──────────────────────────── */}
        <FlatList
          data={product.images.length > 0 ? product.images : [{ id: 'placeholder', url: product.primary_image_url || '', alt_text: '', sort_order: 0, is_primary: true }]}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.id}
          onMomentumScrollEnd={(e) => {
            setActiveImageIndex(Math.round(e.nativeEvent.contentOffset.x / SCREEN_W));
          }}
          renderItem={({ item }) => (
            <View style={{ width: SCREEN_W, aspectRatio: 3 / 4, backgroundColor: colors.surface }}>
              {item.url ? (
                <Image source={{ uri: item.url }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
              ) : (
                <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 60 }}>👕</Text>
                </View>
              )}
            </View>
          )}
        />

        {/* Image dots */}
        {product.images.length > 1 && (
          <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: spacing.sm, gap: 6 }}>
            {product.images.map((_, i) => (
              <View key={i} style={{
                width: activeImageIndex === i ? 20 : 6, height: 6,
                borderRadius: 3,
                backgroundColor: activeImageIndex === i ? colors.text : colors.border,
              }} />
            ))}
          </View>
        )}

        <View style={{ padding: spacing.lg }}>
          {/* ── Title & Price ──────────────────────────── */}
          <Text style={{ color: colors.textTertiary, fontSize: 12, fontWeight: '600', letterSpacing: 1 }}>
            {product.brand?.toUpperCase()}
          </Text>
          <Text style={{ ...typography.h1, color: colors.text, marginTop: 4 }}>
            {product.name}
          </Text>

          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm, gap: 8 }}>
            <Text style={{ color: colors.text, fontSize: 20, fontWeight: '800' }}>
              {formatCurrency(product.price)}
            </Text>
            {product.compare_price && product.compare_price > product.price && (
              <>
                <Text style={{ color: colors.textTertiary, fontSize: 16, textDecorationLine: 'line-through' }}>
                  {formatCurrency(product.compare_price)}
                </Text>
                <View style={{ backgroundColor: colors.sale, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4 }}>
                  <Text style={{ color: '#FFF', fontSize: 12, fontWeight: '700' }}>-{discount}%</Text>
                </View>
              </>
            )}
          </View>

          {/* Rating */}
          {product.avg_rating != null && product.avg_rating > 0 && (
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm, gap: 4 }}>
              <Text>⭐</Text>
              <Text style={{ color: colors.textSecondary, fontSize: 14 }}>
                {Number(product.avg_rating).toFixed(1)} ({product.review_count} reviews)
              </Text>
            </View>
          )}

          {/* ── Color selector ─────────────────────────── */}
          {uniqueColors.length > 0 && (
            <View style={{ marginTop: spacing['2xl'] }}>
              <Text style={{ ...typography.label, color: colors.textTertiary, marginBottom: spacing.sm }}>
                COLOR — {selectedColor}
              </Text>
              <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                {uniqueColors.map((color) => (
                  <TouchableOpacity
                    key={color}
                    onPress={() => { setSelectedColor(color); setSelectedSize(null); }}
                    style={{
                      width: 36, height: 36, borderRadius: 18,
                      backgroundColor: colorHexMap[color] || colors.surface,
                      borderWidth: selectedColor === color ? 2.5 : 1,
                      borderColor: selectedColor === color ? colors.text : colors.border,
                    }}
                  />
                ))}
              </View>
            </View>
          )}

          {/* ── Size selector ──────────────────────────── */}
          <View style={{ marginTop: spacing['2xl'] }}>
            <Text style={{ ...typography.label, color: colors.textTertiary, marginBottom: spacing.sm }}>
              SIZE {selectedSize ? `— ${selectedSize}` : ''}
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
              {allSizes.map((size) => {
                const isAvailable = availableSizes.includes(size);
                const isSelected = selectedSize === size;
                return (
                  <TouchableOpacity
                    key={size}
                    onPress={() => isAvailable && setSelectedSize(size)}
                    disabled={!isAvailable}
                    style={{
                      minWidth: 52, height: 44, borderRadius: radius.sm,
                      alignItems: 'center', justifyContent: 'center',
                      paddingHorizontal: spacing.md,
                      backgroundColor: isSelected ? colors.text : 'transparent',
                      borderWidth: 1.5,
                      borderColor: isSelected ? colors.text : isAvailable ? colors.border : colors.border,
                      opacity: isAvailable ? 1 : 0.3,
                    }}
                  >
                    <Text style={{
                      fontSize: 14, fontWeight: '600',
                      color: isSelected ? colors.textInverse : colors.text,
                    }}>
                      {size}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            {selectedVariant && selectedVariant.stock_qty <= 5 && selectedVariant.stock_qty > 0 && (
              <Text style={{ color: colors.warning, fontSize: 12, fontWeight: '600', marginTop: spacing.sm }}>
                Only {selectedVariant.stock_qty} left in stock
              </Text>
            )}
          </View>

          {/* ── Description ────────────────────────────── */}
          {product.description && (
            <View style={{ marginTop: spacing['2xl'] }}>
              <Text style={{ ...typography.label, color: colors.textTertiary, marginBottom: spacing.sm }}>
                DESCRIPTION
              </Text>
              <Text style={{ color: colors.textSecondary, fontSize: 15, lineHeight: 24 }}>
                {product.description}
              </Text>
            </View>
          )}

          {/* ── Similar products ───────────────────────── */}
          {similar.length > 0 && (
            <View style={{ marginTop: spacing['3xl'] }}>
              <Text style={{ ...typography.h3, color: colors.text, marginBottom: spacing.md }}>
                You May Also Like
              </Text>
              <FlatList
                data={similar}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item) => item.id}
                ItemSeparatorComponent={() => <View style={{ width: spacing.sm }} />}
                renderItem={({ item }) => (
                  <View style={{ width: SCREEN_W * 0.42 }}>
                    <ProductCard product={item} fullWidth />
                  </View>
                )}
              />
            </View>
          )}

          <View style={{ height: 100 }} />
        </View>
      </ScrollView>

      {/* ── Sticky Add to Cart ─────────────────────────── */}
      <View style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        padding: spacing.lg, paddingBottom: 36,
        backgroundColor: colors.background,
        borderTopWidth: 1, borderTopColor: colors.border,
      }}>
        <Button
          title={product.total_stock === 0 ? 'Sold Out' : (selectedSize ? `Add to Bag — ${formatCurrency(product.price)}` : 'Select a Size')}
          onPress={handleAddToCart}
          loading={addingToCart}
          disabled={product.total_stock === 0 || !selectedSize}
          size="lg"
          fullWidth
        />
      </View>
    </SafeAreaView>
  );
}
