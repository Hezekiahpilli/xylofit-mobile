import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { useTheme } from '../../theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  style?: ViewStyle;
}

export function Button({
  title, onPress, variant = 'primary', size = 'md',
  loading, disabled, fullWidth, icon, style,
}: ButtonProps) {
  const { colors, radius } = useTheme();
  const isDisabled = disabled || loading;

  const bgMap = {
    primary: colors.buttonPrimary,
    secondary: colors.surfaceElevated,
    outline: 'transparent',
    danger: colors.buttonDanger,
    ghost: 'transparent',
  };

  const textMap = {
    primary: colors.buttonPrimaryText,
    secondary: colors.text,
    outline: colors.text,
    danger: '#FFFFFF',
    ghost: colors.text,
  };

  const heightMap = { sm: 36, md: 48, lg: 56 };
  const fontSizeMap = { sm: 13, md: 15, lg: 17 };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.7}
      style={[
        {
          backgroundColor: bgMap[variant],
          height: heightMap[size],
          borderRadius: radius.md,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: size === 'sm' ? 16 : 24,
          opacity: isDisabled ? 0.5 : 1,
          borderWidth: variant === 'outline' ? 1.5 : 0,
          borderColor: variant === 'outline' ? colors.border : undefined,
        },
        fullWidth && { width: '100%' },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={textMap[variant]} />
      ) : (
        <>
          {icon && <>{icon}</>}
          <Text
            style={{
              color: textMap[variant],
              fontSize: fontSizeMap[size],
              fontWeight: '600',
              letterSpacing: size === 'sm' ? 0.3 : 0.5,
              marginLeft: icon ? 8 : 0,
            }}
          >
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}
