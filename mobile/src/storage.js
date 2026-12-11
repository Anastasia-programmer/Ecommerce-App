import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'

/**
 * Keeps the login (JWT + user) on the device, so the user stays signed in
 * after closing the app. SecureStore encrypts it (iOS Keychain / Android Keystore).
 * SecureStore does not exist on the web preview, which uses localStorage instead.
 */
const KEY = 'maktaba.auth'
const isWeb = Platform.OS === 'web'

export async function saveAuth(auth) {
  const value = JSON.stringify(auth)
  if (isWeb) localStorage.setItem(KEY, value)
  else await SecureStore.setItemAsync(KEY, value)
}

export async function loadAuth() {
  const value = isWeb ? localStorage.getItem(KEY) : await SecureStore.getItemAsync(KEY)
  return value ? JSON.parse(value) : null
}

export async function clearAuth() {
  if (isWeb) localStorage.removeItem(KEY)
  else await SecureStore.deleteItemAsync(KEY)
}
