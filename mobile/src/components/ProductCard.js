import Ionicons from '@expo/vector-icons/Ionicons'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useCart } from '../context/CartContext'
import { colors, serif } from '../theme'
import { formatPrice } from '../utils/format'
import BookCover from './BookCover'

/**
 * One book of the list. Tapping the card opens its details (onPress),
 * the bag button adds it to the cart directly.
 */
export default function ProductCard({ product, onPress }) {
  const { add, items } = useCart()
  const quantity = items.find((item) => item.product.id === product.id)?.quantity ?? 0

  return (
    <Pressable style={({ pressed }) => [styles.card, pressed && styles.pressed]} onPress={onPress}>
      <BookCover product={product} width={72} />

      <View style={styles.info}>
        <Text style={styles.meta}>
          {product.category}
          {product.year ? ` · ${product.year}` : ''}
        </Text>
        <Text style={styles.title} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={styles.author} numberOfLines={1}>
          {product.author}
        </Text>
        {product.rating > 0 && (
          <Text style={styles.rating}>
            <Ionicons name="star" size={12} color={colors.gold} /> {product.rating.toFixed(1)}
            <Text style={styles.reviews}> ({product.reviews})</Text>
          </Text>
        )}

        <View style={styles.footer}>
          <View style={styles.prices}>
            <Text style={styles.price}>{formatPrice(product.price)}</Text>
            {product.oldPrice && <Text style={styles.oldPrice}>{formatPrice(product.oldPrice)}</Text>}
          </View>
          <Pressable
            style={styles.add}
            onPress={() => add(product)}
            accessibilityLabel={`Add ${product.name} to the cart`}
            hitSlop={8}
          >
            <Ionicons name={quantity ? 'checkmark' : 'bag-add-outline'} size={18} color={colors.onPrimary} />
            {quantity > 0 && <Text style={styles.addCount}>{quantity}</Text>}
          </Pressable>
        </View>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    backgroundColor: colors.surface,
  },
  pressed: { opacity: 0.7 },
  info: { flex: 1, gap: 2 },
  meta: { color: colors.subtle, fontSize: 11, fontWeight: '600', letterSpacing: 0.6, textTransform: 'uppercase' },
  title: { color: colors.text, fontFamily: serif, fontSize: 17, fontWeight: '700' },
  author: { color: colors.muted, fontSize: 13 },
  rating: { color: colors.text, fontSize: 12, fontWeight: '600', marginTop: 2 },
  reviews: { color: colors.subtle, fontWeight: '400' },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' },
  prices: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  price: { color: colors.text, fontSize: 15, fontWeight: '700' },
  oldPrice: { color: colors.subtle, fontSize: 12, textDecorationLine: 'line-through' },
  add: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: colors.primary,
  },
  addCount: { color: colors.onPrimary, fontWeight: '700' },
})
