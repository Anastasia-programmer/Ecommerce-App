import Ionicons from '@expo/vector-icons/Ionicons'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { MAX_QUANTITY } from '../context/CartContext'
import { colors } from '../theme'

/** − quantity + control. Going below 1 removes the book (shows a trash icon). */
export default function QuantityStepper({ quantity, onIncrease, onDecrease }) {
  return (
    <View style={styles.stepper}>
      <Pressable style={styles.button} onPress={onDecrease} hitSlop={6} accessibilityLabel="Decrease quantity">
        <Ionicons name={quantity === 1 ? 'trash-outline' : 'remove'} size={16} color={colors.text} />
      </Pressable>
      <Text style={styles.quantity}>{quantity}</Text>
      <Pressable
        style={[styles.button, quantity >= MAX_QUANTITY && styles.disabled]}
        onPress={onIncrease}
        disabled={quantity >= MAX_QUANTITY}
        hitSlop={6}
        accessibilityLabel="Increase quantity"
      >
        <Ionicons name="add" size={16} color={colors.text} />
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    backgroundColor: colors.surface,
  },
  button: { alignItems: 'center', justifyContent: 'center', width: 34, height: 34 },
  disabled: { opacity: 0.3 },
  quantity: { minWidth: 22, color: colors.text, fontWeight: '700', textAlign: 'center' },
})
