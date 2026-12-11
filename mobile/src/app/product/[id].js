import Ionicons from '@expo/vector-icons/Ionicons'
import { Stack, useLocalSearchParams } from 'expo-router'
import { useEffect, useState } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import * as api from '../../api'
import BookCover from '../../components/BookCover'
import Button from '../../components/Button'
import { ErrorView, Loading } from '../../components/StateView'
import { useCart } from '../../context/CartContext'
import { colors, serif } from '../../theme'
import { formatPrice } from '../../utils/format'

/**
 * Product details screen, opened when a book is selected in the list.
 * The id comes from the route (/product/<id>), and the book is loaded from
 * GET /api/products/:id, so the details always come from the database.
 */
export default function ProductDetailsScreen() {
  const { id } = useLocalSearchParams()
  const { add, items } = useCart()
  const insets = useSafeAreaInsets()

  const [product, setProduct] = useState(null)
  const [error, setError] = useState(null)
  const [justAdded, setJustAdded] = useState(false)
  const [attempt, setAttempt] = useState(0) // incremented by "Try again"

  useEffect(() => {
    let isCurrent = true
    api
      .getProduct(id)
      .then((data) => isCurrent && setProduct(data))
      .catch((err) => isCurrent && setError(err.message)) // e.g. "Product not found" (404) if it was deleted
    return () => {
      isCurrent = false
    }
  }, [id, attempt])

  const retry = () => {
    setError(null)
    setAttempt((n) => n + 1)
  }

  useEffect(() => {
    if (!justAdded) return undefined
    const timer = setTimeout(() => setJustAdded(false), 1500)
    return () => clearTimeout(timer)
  }, [justAdded])

  if (error) return <ErrorView message={error} onRetry={retry} />
  if (!product) return <Loading message="Loading the book…" />

  const inCart = items.find((item) => item.product.id === product.id)?.quantity ?? 0
  const specs = [
    ['Category', product.category],
    ['Published', product.year],
    ['Pages', product.pages],
    ['Language', product.language],
    ['In stock', product.stock],
  ].filter(([, value]) => value !== undefined && value !== null)

  const handleAdd = () => {
    add(product)
    setJustAdded(true)
  }

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title: product.name }} />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.hero, { backgroundColor: product.cover?.bg ? `${product.cover.bg}22` : colors.surface2 }]}>
          <BookCover product={product} width={150} />
        </View>

        <Text style={styles.title}>{product.name}</Text>
        {product.author ? <Text style={styles.author}>by {product.author}</Text> : null}
        {product.rating > 0 && (
          <Text style={styles.rating}>
            <Ionicons name="star" size={14} color={colors.gold} /> {product.rating.toFixed(1)}
            <Text style={styles.reviews}> · {product.reviews} reviews</Text>
          </Text>
        )}

        <View style={styles.prices}>
          <Text style={styles.price}>{formatPrice(product.price)}</Text>
          {product.oldPrice && <Text style={styles.oldPrice}>{formatPrice(product.oldPrice)}</Text>}
        </View>

        <Text style={styles.description}>{product.description}</Text>

        <View style={styles.specs}>
          {specs.map(([label, value]) => (
            <View key={label} style={styles.spec}>
              <Text style={styles.specLabel}>{label}</Text>
              <Text style={styles.specValue}>{value}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={[styles.bar, { paddingBottom: 12 + insets.bottom }]}>
        {inCart > 0 && <Text style={styles.inCart}>{inCart} in your cart</Text>}
        <Button
          title={justAdded ? 'Added!' : `Add to cart · ${formatPrice(product.price)}`}
          icon={justAdded ? 'checkmark' : 'bag-add-outline'}
          onPress={handleAdd}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { gap: 10, padding: 20, paddingBottom: 32 },
  hero: { alignItems: 'center', paddingVertical: 28, borderRadius: 20, marginBottom: 8 },
  title: { color: colors.text, fontFamily: serif, fontSize: 28, fontWeight: '700' },
  author: { color: colors.muted, fontSize: 16 },
  rating: { color: colors.text, fontWeight: '600' },
  reviews: { color: colors.subtle, fontWeight: '400' },
  prices: { flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: 4 },
  price: { color: colors.primary, fontSize: 24, fontWeight: '800' },
  oldPrice: { color: colors.subtle, fontSize: 16, textDecorationLine: 'line-through' },
  description: { color: colors.text, fontSize: 16, lineHeight: 24 },
  specs: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 6 },
  spec: {
    minWidth: '30%',
    flexGrow: 1,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.surface,
  },
  specLabel: { color: colors.subtle, fontSize: 12, fontWeight: '600', textTransform: 'uppercase' },
  specValue: { color: colors.text, fontSize: 15, fontWeight: '600', marginTop: 2 },
  bar: {
    gap: 8,
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  inCart: { color: colors.green, fontWeight: '600', textAlign: 'center' },
})
