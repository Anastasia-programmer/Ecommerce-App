import Ionicons from '@expo/vector-icons/Ionicons'
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native'
import { colors } from '../theme'

/**
 * Reusable button. `variant`: 'primary' (filled) or 'ghost' (outlined).
 * `loading` shows a spinner and blocks double taps while a request is running.
 */
export default function Button({ title, onPress, icon, variant = 'primary', loading = false, disabled = false }) {
  const isPrimary = variant === 'primary'
  const color = isPrimary ? colors.onPrimary : colors.text

  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        isPrimary ? styles.primary : styles.ghost,
        (pressed || disabled || loading) && styles.dimmed,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
    >
      {loading ? (
        <ActivityIndicator color={color} />
      ) : (
        icon && <Ionicons name={icon} size={18} color={color} />
      )}
      <Text style={[styles.title, { color }]}>{title}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 50,
    paddingHorizontal: 22,
    borderRadius: 999,
  },
  primary: { backgroundColor: colors.primary },
  ghost: { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  dimmed: { opacity: 0.6 },
  title: { fontSize: 16, fontWeight: '700' },
})
