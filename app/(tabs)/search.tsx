import React, { useState, useCallback, useEffect } from 'react';
import {
  View, Text, TextInput, FlatList, TouchableOpacity,
  ScrollView, ActivityIndicator, Image, Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/theme';
import { useProductStore } from '../../src/store/useProductStore';
import { ProductCard } from '../../src/components/product/ProductCard';
import { formatCurrency } from '../../src/utils/helpers';

const SORT_OPTIONS = [
  { label: 'Relevance', value: '_relevance' },
  { label: 'Price: Low', value: 'price_asc' },
  { label: 'Price: High', value: 'price_desc' },
  { label: 'Newest', value: 'newest' },
  { label: 'Top Rated', value: 'rating' },
];

export default function SearchScreen() {
  const { colors, spacing, radius, typography } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ category?: string; sort_by?: string }>();

  const {
    searchResults, autocompleteSuggestions, isSearching,
    search, autocomplete, clearSearch, activeFilters, setFilters,
  } = useProductStore();

  const [query, setQuery] = useState('');
  const [showAutocomplete, setShowAutocomplete] = useState(false);
  const [activeSort, setActiveSort] = useState(params.sort_by || '_relevance');
  const [showFilters, setShowFilters] = useState(false);

  // Initialize from route params
  useEffect(() => {
    if (params.category) {
      search({ category_slug: params.category, sort_by: activeSort });
    }
  }, [params.category]);

  const handleSearch = useCallback((text: string) => {
    setQuery(text);
    if (text.length >= 1) {
      autocomplete(text);
      setShowAutocomplete(true);
    } else {
      setShowAutocomplete(false);
    }
  }, []);

  const submitSearch = useCallback((q?: string) => {
    const searchQuery = q || query;
    Keyboard.dismiss();
    setShowAutocomplete(false);
    search({
      q: searchQuery,
      sort_by: activeSort,
      category_slug: params.category,
      ...activeFilters,
    });
  }, [query, activeSort, params.category, activeFilters]);

  const selectSuggestion = (name: string) => {
    setQuery(name);
    setShowAutocomplete(false);
    submitSearch(name);
  };

  const handleSort = (value: string) => {
    setActiveSort(value);
    search({ ...activeFilters, q: query, sort_by: value });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      {/* ── Search Bar ────────────────────────────────── */}
      <View style={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.sm }}>
        <View style={{
          flexDirection: 'row', alignItems: 'center',
          backgroundColor: colors.surface, borderRadius: radius.md,
          paddingHorizontal: spacing.md, height: 44,
        }}>
          <Ionicons name="search" size={18} color={colors.textTertiary} />
          <TextInput
            value={query}
            onChangeText={handleSearch}
            onSubmitEditing={() => submitSearch()}
            placeholder="Search products..."
            placeholderTextColor={colors.textTertiary}
            returnKeyType="search"
            autoCorrect={false}
            style={{
              flex: 1, marginLeft: spacing.sm,
              color: colors.text, fontSize: 15,
            }}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => { setQuery(''); clearSearch(); }}>
              <Ionicons name="close-circle" size={18} color={colors.textTertiary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* ── Autocomplete Dropdown ──────────────────────── */}
      {showAutocomplete && autocompleteSuggestions.length > 0 && (
        <View style={{
          position: 'absolute', top: 100, left: spacing.lg, right: spacing.lg,
          backgroundColor: colors.surfaceElevated, borderRadius: radius.md,
          zIndex: 100, elevation: 10,
          borderWidth: 1, borderColor: colors.border,
          maxHeight: 300,
        }}>
          {autocompleteSuggestions.map((s) => (
            <TouchableOpacity
              key={s.id}
              onPress={() => selectSuggestion(s.name)}
              style={{
                flexDirection: 'row', alignItems: 'center',
                padding: spacing.md, borderBottomWidth: 0.5,
                borderBottomColor: colors.border,
              }}
            >
              {s.image_url && (
                <Image source={{ uri: s.image_url }} style={{ width: 36, height: 36, borderRadius: 6, marginRight: spacing.sm }} />
              )}
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontSize: 14 }}>{s.name}</Text>
              </View>
              {s.price && (
                <Text style={{ color: colors.textSecondary, fontSize: 13, fontWeight: '600' }}>
                  {formatCurrency(s.price)}
                </Text>
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* ── Sort Bar ──────────────────────────────────── */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        style={{ maxHeight: 44, paddingLeft: spacing.lg }}
        contentContainerStyle={{ gap: spacing.sm, paddingRight: spacing.lg }}
      >
        {SORT_OPTIONS.map((opt) => (
          <TouchableOpacity
            key={opt.value}
            onPress={() => handleSort(opt.value)}
            style={{
              paddingHorizontal: 14, paddingVertical: 8,
              borderRadius: radius.full,
              backgroundColor: activeSort === opt.value ? colors.text : colors.surface,
              borderWidth: 1,
              borderColor: activeSort === opt.value ? colors.text : colors.border,
            }}
          >
            <Text style={{
              fontSize: 12, fontWeight: '600',
              color: activeSort === opt.value ? colors.textInverse : colors.textSecondary,
            }}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* ── Aggregations (filter chips) ───────────────── */}
      {searchResults?.aggregations && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}
          style={{ maxHeight: 38, marginTop: spacing.sm, paddingLeft: spacing.lg }}
          contentContainerStyle={{ gap: spacing.xs, paddingRight: spacing.lg }}
        >
          {searchResults.aggregations.sizes.slice(0, 6).map((s) => (
            <TouchableOpacity
              key={s.key}
              onPress={() => setFilters({ sizes: [s.key] })}
              style={{
                paddingHorizontal: 12, paddingVertical: 6,
                borderRadius: radius.full, backgroundColor: colors.surface,
                borderWidth: 1, borderColor: colors.border,
              }}
            >
              <Text style={{ color: colors.textSecondary, fontSize: 11, fontWeight: '600' }}>
                {s.key} ({s.doc_count})
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* ── Results Header ────────────────────────────── */}
      {searchResults && (
        <View style={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.md }}>
          <Text style={{ color: colors.textTertiary, fontSize: 13 }}>
            {searchResults.total} results
            {searchResults.query ? ` for "${searchResults.query}"` : ''}
            {' · '}{searchResults.took_ms}ms
          </Text>
        </View>
      )}

      {/* ── Results Grid ──────────────────────────────── */}
      {isSearching ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={colors.text} />
        </View>
      ) : searchResults ? (
        <FlatList
          data={searchResults.results}
          numColumns={2}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: spacing.lg }}
          columnWrapperStyle={{ justifyContent: 'space-between' }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => <ProductCard product={item} />}
          ListEmptyComponent={
            <View style={{ alignItems: 'center', paddingTop: 60 }}>
              <Ionicons name="search-outline" size={48} color={colors.textTertiary} />
              <Text style={{ color: colors.textSecondary, fontSize: 16, marginTop: spacing.md }}>
                No products found
              </Text>
              <Text style={{ color: colors.textTertiary, fontSize: 14, marginTop: 4 }}>
                Try adjusting your filters
              </Text>
            </View>
          }
        />
      ) : (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 }}>
          <Ionicons name="search" size={48} color={colors.border} />
          <Text style={{ color: colors.textSecondary, fontSize: 17, fontWeight: '600', marginTop: spacing.lg, textAlign: 'center' }}>
            Search for anything
          </Text>
          <Text style={{ color: colors.textTertiary, fontSize: 14, marginTop: spacing.sm, textAlign: 'center' }}>
            Find tops, bottoms, accessories and more
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}
