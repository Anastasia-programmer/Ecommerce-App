import Ionicons from '@expo/vector-icons/Ionicons'
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native'
import { colors, serif } from '../theme'
import Button from './Button'

/** Full-screen loading indicator, shown while waiting for the API. */
export function Loading({ message = 'Loading…' }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.text}>{message}</Text>
    </View>
  )
}

/** Error message with a "Try again" button (network error, 404, 500…). */
export function ErrorView({ message, onRetry }) {
  return (
    <View style={styles.center}>
      <View style={[styles.icon, { backgroundColor: colors.dangerSoft }]}>
        <Ionicons name="cloud-offline-outline" size={30} color={colors.danger} />
      </View>
      <Text style={styles.title}>Something went wrong</Text>
      <Text style={styles.text}>{message}</Text>
      {onRetry && <Button title="Try again" icon="refresh" onPress={onRetry} />}
    </View>
  )
}

/** Friendly placeholder for empty lists (empty cart, no search results). */
export function EmptyState({ icon, title, message, action }) {
  return (
    <View style={styles.center}>
      <View style={styles.icon}>
        <Ionicons name={icon} size={30} color={colors.primary} />
      </View>
      <Text style={styles.title}>{title}</Text>
      {message && <Text style={styles.text}>{message}</Text>}
      {action}
    </View>
  )
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 32 },
  icon: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primarySoft,
  },
  title: { color: colors.text, fontFamily: serif, fontSize: 20, fontWeight: '700', textAlign: 'center' },
  text: { color: colors.muted, fontSize: 15, lineHeight: 22, textAlign: 'center' },
})
