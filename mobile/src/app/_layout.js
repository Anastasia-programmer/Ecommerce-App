import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { AuthProvider } from '../context/AuthContext'
import { CartProvider } from '../context/CartContext'
import { colors } from '../theme'

/**
 * Root layout (Expo Router: every file in src/app is a screen).
 * - The providers share the login and the cart with every screen.
 * - A Stack navigator: the tabs, and the product details screen opened on top of them.
 */
export default function RootLayout() {
  return (
    <AuthProvider>
      <CartProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.bg },
            headerTintColor: colors.text,
            headerShadowVisible: false,
            contentStyle: { backgroundColor: colors.bg },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="product/[id]" options={{ title: 'Book details', headerBackTitle: 'Back' }} />
        </Stack>
      </CartProvider>
    </AuthProvider>
  )
}
