import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, FlatList,
  Image, Dimensions, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/theme';
import { useProductStore } from '../../src/store/useProductStore';
import { productsApi } from '../../src/api/products';
import { ProductCard } from '../../src/components/product/ProductCard';
import { ProductCardSkeleton } from '../../src/components/ui/Skeleton';
import type { SearchResult } from '../../src/types';

const { width: SCREEN_W } = Dimensions.get('window');

export default function HomeScreen() {
  const { colors, spacing, radius, typography } = useTheme();
  const router = useRouter();
  const { categories, fetchCategories, fetchProducts, products, isLoading } = useProductStore();
  const [trending, setTrending] = useState<SearchResult[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    await Promise.all([
      fetchCategories(),
      fetchProducts({ per_page: 10 }),
      productsApi.trending(8).then(setTrending).catch(() => {}),
    ]);
  };

  useEffect(() => { load(); }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.text} />}
      >
        {/* ── Header ───────────────────────────────────── */}
        <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.md, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ ...typography.displayMedium, color: colors.text }}>XYLOFIT</Text>
          <TouchableOpacity onPress={() => router.push('/(tabs)/search')}>
            <Ionicons name="search" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        {/* ── Hero Banner ──────────────────────────────── */}
        <View style={{ margin: spacing.lg, borderRadius: radius.lg, overflow: 'hidden', height: 200, backgroundColor: colors.surface }}>
          <Image
            source={{ uri: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200' }}
            style={{ width: '100%', height: '100%' }}
            resizeMode="cover"
          />
          <View style={{
            position: 'absolute', bottom: 0, left: 0, right: 0,
            padding: spacing.lg,
            backgroundColor: 'rgba(0,0,0,0.5)',
          }}>
            <Text style={{ color: '#FFF', fontSize: 11, fontWeight: '700', letterSpacing: 2 }}>
              NEW COLLECTION
            </Text>
            <Text style={{ color: '#FFF', ...typography.h1, marginTop: 4 }}>
              Train Different
            </Text>
          </View>
        </View>

        {/* ── Categories ───────────────────────────────── */}
        <View style={{ paddingLeft: spacing.lg }}>
          <Text style={{ ...typography.label, color: colors.textTertiary, marginBottom: spacing.md }}>
            SHOP BY CATEGORY
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                onPress={() => router.push({ pathname: '/(tabs)/search', params: { category: cat.slug } })}
                style={{
                  marginRight: spacing.sm,
                  paddingHorizontal: spacing.lg,
                  paddingVertical: spacing.sm,
                  backgroundColor: colors.surfaceElevated,
                  borderRadius: radius.full,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <Text style={{ color: colors.text, fontSize: 13, fontWeight: '600' }}>
                  {cat.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* ── Trending ─────────────────────────────────── */}
        {trending.length > 0 && (
          <View style={{ marginTop: spacing['2xl'] }}>
            <View style={{ paddingHorizontal: spacing.lg, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md }}>
              <Text style={{ ...typography.h2, color: colors.text }}>Trending Now</Text>
              <TouchableOpacity onPress={() => router.push({ pathname: '/(tabs)/search', params: { sort_by: 'popularity' } })}>
                <Text style={{ color: colors.textTertiary, fontSize: 13, fontWeight: '600' }}>See All</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={trending}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: spacing.lg }}
              ItemSeparatorComponent={() => <View style={{ width: spacing.sm }} />}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <View style={{ width: SCREEN_W * 0.42 }}>
                  <ProductCard product={item} fullWidth />
                </View>
              )}
            />
          </View>
        )}

        {/* ── New Arrivals Grid ────────────────────────── */}
        <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing['2xl'] }}>
          <Text style={{ ...typography.h2, color: colors.text, marginBottom: spacing.md }}>
            New Arrivals
          </Text>
          {isLoading ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
              {[1, 2, 3, 4].map((i) => <ProductCardSkeleton key={i} />)}
            </View>
          ) : (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </View>
          )}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}
