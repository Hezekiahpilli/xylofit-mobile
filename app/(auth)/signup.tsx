import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/theme';
import { Button } from '../../src/components/ui/Button';

export default function SignupScreen() {
  const { colors, spacing, radius, typography } = useTheme();
  const router = useRouter();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignup = async () => {
    if (!fullName || !email || !password) {
      setError('Please fill in all fields');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // In production: call Cognito signUp
      // await Auth.signUp({ username: email, password, attributes: { name: fullName } });
      router.replace('/(auth)/login');
    } catch (err: any) {
      setError(err.message || 'Signup failed');
    }
    setLoading(false);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <TouchableOpacity onPress={() => router.back()} style={{ padding: spacing.lg }}>
          <Ionicons name="close" size={24} color={colors.text} />
        </TouchableOpacity>

        <ScrollView contentContainerStyle={{ paddingHorizontal: spacing['2xl'], paddingTop: spacing['3xl'] }}>
          <Text style={{ ...typography.displayLarge, color: colors.text, textAlign: 'center' }}>
            XYLOFIT
          </Text>
          <Text style={{ color: colors.textSecondary, fontSize: 16, textAlign: 'center', marginTop: spacing.sm }}>
            Create your account
          </Text>

          {error ? (
            <View style={{ backgroundColor: colors.error + '15', borderRadius: radius.sm, padding: spacing.md, marginTop: spacing.xl }}>
              <Text style={{ color: colors.error, fontSize: 13 }}>{error}</Text>
            </View>
          ) : null}

          {/* Full Name */}
          <View style={{ marginTop: spacing['2xl'] }}>
            <Text style={{ color: colors.textSecondary, fontSize: 13, fontWeight: '600', marginBottom: spacing.xs }}>
              FULL NAME
            </Text>
            <TextInput
              value={fullName}
              onChangeText={setFullName}
              placeholder="John Doe"
              placeholderTextColor={colors.textTertiary}
              autoCapitalize="words"
              style={{
                backgroundColor: colors.surface, borderRadius: radius.md,
                padding: spacing.lg, color: colors.text, fontSize: 15,
                borderWidth: 1, borderColor: colors.border,
              }}
            />
          </View>

          {/* Email */}
          <View style={{ marginTop: spacing.lg }}>
            <Text style={{ color: colors.textSecondary, fontSize: 13, fontWeight: '600', marginBottom: spacing.xs }}>
              EMAIL
            </Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="your@email.com"
              placeholderTextColor={colors.textTertiary}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              style={{
                backgroundColor: colors.surface, borderRadius: radius.md,
                padding: spacing.lg, color: colors.text, fontSize: 15,
                borderWidth: 1, borderColor: colors.border,
              }}
            />
          </View>

          {/* Password */}
          <View style={{ marginTop: spacing.lg }}>
            <Text style={{ color: colors.textSecondary, fontSize: 13, fontWeight: '600', marginBottom: spacing.xs }}>
              PASSWORD
            </Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="Min 8 characters"
              placeholderTextColor={colors.textTertiary}
              secureTextEntry
              style={{
                backgroundColor: colors.surface, borderRadius: radius.md,
                padding: spacing.lg, color: colors.text, fontSize: 15,
                borderWidth: 1, borderColor: colors.border,
              }}
            />
            {/* Password strength */}
            {password.length > 0 && (
              <View style={{ flexDirection: 'row', gap: 4, marginTop: spacing.sm }}>
                {[1, 2, 3, 4].map((level) => (
                  <View key={level} style={{
                    flex: 1, height: 3, borderRadius: 2,
                    backgroundColor: password.length >= level * 3 ? colors.success : colors.border,
                  }} />
                ))}
              </View>
            )}
          </View>

          <Button title="Create Account" onPress={handleSignup} loading={loading} size="lg" fullWidth style={{ marginTop: spacing['2xl'] }} />

          <Text style={{ color: colors.textTertiary, fontSize: 12, textAlign: 'center', marginTop: spacing.lg, lineHeight: 18 }}>
            By creating an account, you agree to our Terms of Service and Privacy Policy
          </Text>

          <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: spacing['2xl'] }}>
            <Text style={{ color: colors.textSecondary, fontSize: 14 }}>Already have an account? </Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/login')}>
              <Text style={{ color: colors.text, fontSize: 14, fontWeight: '700' }}>Sign In</Text>
            </TouchableOpacity>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
