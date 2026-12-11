import Ionicons from '@expo/vector-icons/Ionicons'
import { router } from 'expo-router'
import { useEffect, useState } from 'react'
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import * as api from '../../api'
import ProductCard from '../../components/ProductCard'
import { EmptyState, ErrorView, Loading } from '../../components/StateView'
import { colors } from '../../theme'

/**
 * Products screen: the list of books from MongoDB (GET /api/products).
 * Local state: the books, loading / error status, search text and category.
 */
export default function ProductsScreen() {
  const [products, setProducts] = useState([])
  const [status, setStatus] = useState('loading') // 'loading' | 'succeeded' | 'failed'
  const [error, setError] = useState(null)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [attempt, setAttempt] = useState(0) // incremented to load the list again

  // Load the books when the screen opens, and again on each new attempt
  useEffect(() => {
    let isCurrent = true // ignore the answer if a newer request was started
    api
      .getProducts()
      .then((data) => {
        if (!isCurrent) return
        setProducts(data)
        setStatus('succeeded')
      })
      .catch((err) => {
        if (!isCurrent) return
        setError(err.message)
        setStatus('failed')
      })
      .finally(() => isCurrent && setIsRefreshing(false))
    return () => {
      isCurrent = false
    }
  }, [attempt])

  // Pull down the list to reload it
  const refresh = () => {
    setIsRefreshing(true)
    setAttempt((n) => n + 1)
  }

  const retry = () => {
    setStatus('loading')
    setAttempt((n) => n + 1)
  }

  if (status === 'loading') return <Loading message="Loading the books…" />
  if (status === 'failed') return <ErrorView message={error} onRetry={retry} />

  const categories = ['All', ...new Set(products.map((product) => product.category))]
  const search = query.trim().toLowerCase()
  const visible = products.filter(
    (product) =>
      (category === 'All' || product.category === category) &&
      `${product.name} ${product.author}`.toLowerCase().includes(search),
  )

  return (
    <FlatList
      data={visible}
      keyExtractor={(product) => product.id}
      renderItem={({ item }) => <ProductCard product={item} onPress={() => router.push(`/product/${item.id}`)} />}
      contentContainerStyle={styles.list}
      refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={refresh} tintColor={colors.primary} />}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View style={styles.header}>
          <View style={styles.search}>
            <Ionicons name="search" size={18} color={colors.subtle} />
            <TextInput
              style={styles.searchInput}
              value={query}
              onChangeText={setQuery}
              placeholder="Search a title or an author"
              placeholderTextColor={colors.subtle}
              autoCorrect={false}
              clearButtonMode="while-editing"
            />
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            {categories.map((name) => (
              <Pressable
                key={name}
                style={[styles.chip, category === name && styles.chipActive]}
                onPress={() => setCategory(name)}
              >
                <Text style={[styles.chipText, category === name && styles.chipTextActive]}>{name}</Text>
              </Pressable>
            ))}
          </ScrollView>
          <Text style={styles.count}>
            {visible.length} {visible.length === 1 ? 'book' : 'books'}
          </Text>
        </View>
      }
      ListEmptyComponent={
        <EmptyState icon="search" title="No books found" message="Try another title, an author or category." />
      }
    />
  )
}

const styles = StyleSheet.create({
  list: { gap: 12, padding: 16, paddingTop: 4 },
  header: { gap: 12, marginBottom: 2 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 46,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    backgroundColor: colors.surface,
  },
  searchInput: { flex: 1, height: '100%', color: colors.text, fontSize: 15 },
  chips: { gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    backgroundColor: colors.surface,
  },
  chipActive: { borderColor: colors.text, backgroundColor: colors.text },
  chipText: { color: colors.text, fontWeight: '600' },
  chipTextActive: { color: colors.bg },
  count: { color: colors.muted },
})
