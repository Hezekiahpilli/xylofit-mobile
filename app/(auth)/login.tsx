import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../src/theme';
import { useAuthStore } from '../../src/store/useAuthStore';
import { Button } from '../../src/components/ui/Button';

export default function LoginScreen() {
  const { colors, spacing, radius, typography } = useTheme();
  const router = useRouter();
  const { login } = useAuthStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // In production: call Cognito auth, receive tokens
      // For now, simulating with a test token
      // const result = await Auth.signIn(email, password);
      // await login(result.signInUserSession.accessToken.jwtToken, result.signInUserSession.refreshToken.token);

      // Demo: simulate successful login
      await login('demo-access-token');
      router.replace('/(tabs)/');
    } catch (err: any) {
      setError(err.message || 'Login failed. Please try again.');
    }
    setLoading(false);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        {/* Close button */}
        <TouchableOpacity
          onPress={() => router.back()}
          style={{ padding: spacing.lg }}
        >
          <Ionicons name="close" size={24} color={colors.text} />
        </TouchableOpacity>

        <View style={{ flex: 1, paddingHorizontal: spacing['2xl'], justifyContent: 'center' }}>
          {/* Brand */}
          <Text style={{ ...typography.displayLarge, color: colors.text, textAlign: 'center' }}>
            XYLOFIT
          </Text>
          <Text style={{ color: colors.textSecondary, fontSize: 16, textAlign: 'center', marginTop: spacing.sm }}>
            Welcome back
          </Text>

          {/* Error */}
          {error ? (
            <View style={{
              backgroundColor: colors.error + '15', borderRadius: radius.sm,
              padding: spacing.md, marginTop: spacing.xl,
            }}>
              <Text style={{ color: colors.error, fontSize: 13 }}>{error}</Text>
            </View>
          ) : null}

          {/* Email */}
          <View style={{ marginTop: spacing['2xl'] }}>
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
            <View style={{ position: 'relative' }}>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor={colors.textTertiary}
                secureTextEntry={!showPassword}
                style={{
                  backgroundColor: colors.surface, borderRadius: radius.md,
                  padding: spacing.lg, color: colors.text, fontSize: 15,
                  borderWidth: 1, borderColor: colors.border,
                  paddingRight: 50,
                }}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={{ position: 'absolute', right: 16, top: 14 }}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20} color={colors.textTertiary}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Forgot password */}
          <TouchableOpacity style={{ marginTop: spacing.md, alignSelf: 'flex-end' }}>
            <Text style={{ color: colors.textSecondary, fontSize: 13 }}>Forgot Password?</Text>
          </TouchableOpacity>

          {/* Sign in button */}
          <Button title="Sign In" onPress={handleLogin} loading={loading} size="lg" fullWidth style={{ marginTop: spacing['2xl'] }} />

          {/* Divider */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: spacing['2xl'] }}>
            <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
            <Text style={{ color: colors.textTertiary, fontSize: 12, marginHorizontal: spacing.md }}>OR</Text>
            <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
          </View>

          {/* Social auth */}
          <Button
            title="Continue with Apple"
            variant="outline"
            onPress={() => {}}
            fullWidth
            icon={<Ionicons name="logo-apple" size={18} color={colors.text} />}
          />
          <Button
            title="Continue with Google"
            variant="outline"
            onPress={() => {}}
            fullWidth
            icon={<Ionicons name="logo-google" size={18} color={colors.text} />}
            style={{ marginTop: spacing.sm }}
          />

          {/* Sign up link */}
          <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: spacing['2xl'] }}>
            <Text style={{ color: colors.textSecondary, fontSize: 14 }}>Don't have an account? </Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/signup')}>
              <Text style={{ color: colors.text, fontSize: 14, fontWeight: '700' }}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
