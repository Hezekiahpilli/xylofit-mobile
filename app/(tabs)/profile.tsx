import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/theme';
import { useAuthStore } from '../../src/store/useAuthStore';
import { Button } from '../../src/components/ui/Button';

function MenuRow({ icon, label, onPress, color }: { icon: string; label: string; onPress: () => void; color?: string }) {
  const { colors, spacing, radius } = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        flexDirection: 'row', alignItems: 'center',
        padding: spacing.lg, backgroundColor: colors.surface,
        borderRadius: radius.md, marginBottom: spacing.sm,
      }}
    >
      <Ionicons name={icon as any} size={20} color={color || colors.text} />
      <Text style={{ flex: 1, marginLeft: spacing.md, color: color || colors.text, fontSize: 15, fontWeight: '500' }}>
        {label}
      </Text>
      <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const { colors, spacing, radius, typography } = useTheme();
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuthStore();

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center', padding: 40 }}>
        <Ionicons name="person-circle-outline" size={80} color={colors.border} />
        <Text style={{ ...typography.h2, color: colors.text, marginTop: spacing.xl }}>Welcome to Xylofit</Text>
        <Text style={{ color: colors.textSecondary, fontSize: 15, marginTop: spacing.sm, textAlign: 'center' }}>
          Create an account or sign in to manage your orders and preferences
        </Text>
        <Button title="Sign In" onPress={() => router.push('/(auth)/login')} style={{ marginTop: spacing['2xl'] }} fullWidth />
        <Button title="Create Account" variant="outline" onPress={() => router.push('/(auth)/signup')} style={{ marginTop: spacing.sm }} fullWidth />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg }} showsVerticalScrollIndicator={false}>
        {/* ── Avatar & name ────────────────────────────── */}
        <View style={{ alignItems: 'center', paddingVertical: spacing['2xl'] }}>
          <View style={{
            width: 80, height: 80, borderRadius: 40,
            backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center',
            borderWidth: 2, borderColor: colors.border,
          }}>
            {user?.avatar_url ? (
              <Image source={{ uri: user.avatar_url }} style={{ width: 76, height: 76, borderRadius: 38 }} />
            ) : (
              <Text style={{ fontSize: 32 }}>
                {user?.full_name ? user.full_name[0].toUpperCase() : '👤'}
              </Text>
            )}
          </View>
          <Text style={{ ...typography.h2, color: colors.text, marginTop: spacing.md }}>
            {user?.full_name || 'Xylofit Member'}
          </Text>
          <Text style={{ color: colors.textSecondary, fontSize: 14, marginTop: 2 }}>
            {user?.email}
          </Text>
        </View>

        {/* ── Menu items ───────────────────────────────── */}
        <Text style={{ ...typography.label, color: colors.textTertiary, marginBottom: spacing.sm, marginTop: spacing.md }}>
          ACCOUNT
        </Text>
        <MenuRow icon="person-outline" label="Edit Profile" onPress={() => {}} />
        <MenuRow icon="location-outline" label="Saved Addresses" onPress={() => {}} />
        <MenuRow icon="card-outline" label="Payment Methods" onPress={() => {}} />
        <MenuRow icon="receipt-outline" label="Order History" onPress={() => router.push('/(tabs)/orders')} />

        <Text style={{ ...typography.label, color: colors.textTertiary, marginBottom: spacing.sm, marginTop: spacing['2xl'] }}>
          PREFERENCES
        </Text>
        <MenuRow icon="notifications-outline" label="Notifications" onPress={() => {}} />
        <MenuRow icon="moon-outline" label="Appearance" onPress={() => {}} />
        <MenuRow icon="shield-checkmark-outline" label="Privacy" onPress={() => {}} />
        <MenuRow icon="help-circle-outline" label="Help & Support" onPress={() => {}} />

        <View style={{ marginTop: spacing['3xl'] }}>
          <Button
            title="Sign Out"
            variant="ghost"
            onPress={async () => { await logout(); router.replace('/(tabs)/'); }}
            fullWidth
          />
        </View>

        <Text style={{ color: colors.textTertiary, fontSize: 11, textAlign: 'center', marginTop: spacing['2xl'] }}>
          Xylofit v1.0.0
        </Text>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}
