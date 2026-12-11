import { StyleSheet, Text, View } from 'react-native'
import { serif } from '../theme'

// Cover used for books created without one (from the website's Manage page or Postman)
const DEFAULT_COVER = { bg: '#1F3A5F', fg: '#F3E9D2', accent: '#E0A526' }

/**
 * Reusable book cover drawn with plain views, using the colors stored in MongoDB
 * (a simplified version of the website's <BookCover />).
 * Props: the product and the cover width (the height follows the 2:3 book ratio).
 */
export default function BookCover({ product, width = 120 }) {
  const cover = product.cover?.bg ? product.cover : DEFAULT_COVER
  const scale = width / 120

  return (
    <View style={[styles.cover, { width, height: width * 1.5, backgroundColor: cover.bg }]}>
      <View style={[styles.spine, { backgroundColor: cover.accent }]} />
      <View style={[styles.circle, { borderColor: cover.accent, width: 56 * scale, height: 56 * scale }]} />
      <View style={styles.text}>
        <Text style={[styles.author, { color: cover.accent, fontSize: 8 * scale }]} numberOfLines={1}>
          {(product.coverAuthor ?? product.author ?? '').toUpperCase()}
        </Text>
        <Text style={[styles.title, { color: cover.fg, fontSize: 13 * scale }]} numberOfLines={3}>
          {product.coverTitle ?? product.name}
        </Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  cover: {
    overflow: 'hidden',
    justifyContent: 'flex-end',
    borderRadius: 6,
    shadowColor: '#3c2814',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  spine: { position: 'absolute', top: 0, bottom: 0, left: 0, width: 5, opacity: 0.8 },
  circle: { position: 'absolute', top: '22%', alignSelf: 'center', borderWidth: 3, borderRadius: 999 },
  text: { padding: '10%', gap: 3 },
  author: { fontWeight: '700', letterSpacing: 1 },
  title: { fontFamily: serif, fontWeight: '700' },
})
