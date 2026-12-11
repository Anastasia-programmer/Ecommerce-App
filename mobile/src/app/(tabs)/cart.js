import { router } from 'expo-router'
import { useState } from 'react'
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native'
import * as api from '../../api'
import BookCover from '../../components/BookCover'
import Button from '../../components/Button'
import QuantityStepper from '../../components/QuantityStepper'
import { EmptyState } from '../../components/StateView'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { colors, serif } from '../../theme'
import { formatPrice } from '../../utils/format'

/**
 * Cart screen. The cart stays on the phone (like the Redux cart of the website).
 * Checkout requires a login: the JWT is first checked by the server (GET /api/auth/me).
 * The order itself is a demo confirmation, as on the website.
 */
export default function CartScreen() {
  const { items, count, total, increase, decrease, clear } = useCart()
  const { token, logout } = useAuth()

  const [isChecking, setIsChecking] = useState(false)
  const [error, setError] = useState(null)
  const [order, setOrder] = useState(null) // confirmation shown after checkout

  const handleCheckout = async () => {
    setError(null)
    if (!token) {
      router.push('/account')
      return
    }
    setIsChecking(true)
    try {
      const { user } = await api.getMe(token) // protected request with the JWT
      setOrder({ name: user.name, count, total })
      clear()
    } catch (err) {
      if (err.status === 401) await logout() // expired or invalid token
      setError(err.status === 401 ? 'Your session has expired, please sign in again.' : err.message)
    } finally {
      setIsChecking(false)
    }
  }

  if (order) {
    return (
      <EmptyState
        icon="checkmark-circle-outline"
        title={`Thank you, ${order.name.split(' ')[0]}!`}
        message={`Your order of ${order.count} book${order.count > 1 ? 's' : ''} for ${formatPrice(order.total)} has been registered. (Demo: no payment is made.)`}
        action={<Button title="Back to the shop" icon="book-outline" onPress={() => { setOrder(null); router.push('/') }} />}
      />
    )
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon="bag-outline"
        title="Your cart is empty"
        message="Add books from the shop to see them here."
        action={<Button title="Browse the books" icon="book-outline" onPress={() => router.push('/')} />}
      />
    )
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.product.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Pressable onPress={() => router.push(`/product/${item.product.id}`)}>
              <BookCover product={item.product} width={52} />
            </Pressable>
            <View style={styles.info}>
              <Text style={styles.title} numberOfLines={2}>
                {item.product.name}
              </Text>
              <Text style={styles.price}>{formatPrice(item.product.price * item.quantity)}</Text>
            </View>
            <QuantityStepper
              quantity={item.quantity}
              onIncrease={() => increase(item.product.id)}
              onDecrease={() => decrease(item.product.id)}
            />
          </View>
        )}
      />

      <View style={styles.summary}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>
            Total · {count} book{count > 1 ? 's' : ''}
          </Text>
          <Text style={styles.total}>{formatPrice(total)}</Text>
        </View>
        {error && <Text style={styles.error}>{error}</Text>}
        <Button
          title={token ? 'Checkout' : 'Sign in to checkout'}
          icon={token ? 'lock-closed-outline' : 'person-outline'}
          onPress={handleCheckout}
          loading={isChecking}
        />
        <Pressable onPress={clear} hitSlop={8}>
          <Text style={styles.clear}>Empty the cart</Text>
        </Pressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  list: { gap: 10, padding: 16 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    backgroundColor: colors.surface,
  },
  info: { flex: 1, gap: 4 },
  title: { color: colors.text, fontFamily: serif, fontSize: 15, fontWeight: '700' },
  price: { color: colors.muted, fontWeight: '600' },
  summary: {
    gap: 12,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  totalLabel: { color: colors.muted, fontSize: 15 },
  total: { color: colors.text, fontSize: 22, fontWeight: '800' },
  error: {
    padding: 10,
    borderRadius: 10,
    backgroundColor: colors.dangerSoft,
    color: colors.danger,
    fontWeight: '600',
  },
  clear: { color: colors.muted, fontWeight: '600', textAlign: 'center', textDecorationLine: 'underline' },
})
