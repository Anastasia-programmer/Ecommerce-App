import Ionicons from '@expo/vector-icons/Ionicons'
import { useEffect, useState } from 'react'
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native'
import * as api from '../../api'
import Button from '../../components/Button'
import { ErrorView, Loading } from '../../components/StateView'
import { useAuth } from '../../context/AuthContext'
import { colors, serif } from '../../theme'

/**
 * Account screen.
 * - Signed out: login / registration form (POST /api/auth/login and /register).
 * - Signed in: the profile, loaded with a protected request (GET /api/auth/me + JWT).
 */
export default function AccountScreen() {
  const { token, isRestoring } = useAuth()

  if (isRestoring) return <Loading message="Checking your session…" />
  return token ? <Profile /> : <LoginForm />
}

function LoginForm() {
  const { login, register } = useAuth()

  const [mode, setMode] = useState('login') // 'login' or 'register'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const isRegister = mode === 'register'

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setError(null)
  }

  const handleSubmit = async () => {
    setError(null)
    setIsSubmitting(true)
    try {
      if (isRegister) await register(name, email, password)
      else await login(email, password)
      // Signed in: AccountScreen now shows the profile
    } catch (err) {
      // The API message: "Invalid email or password", "Email already registered"…
      setError(err.message)
      setIsSubmitting(false)
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.tabs}>
          {[
            ['login', 'Sign in'],
            ['register', 'Create an account'],
          ].map(([value, label]) => (
            <Pressable key={value} style={[styles.tab, mode === value && styles.tabActive]} onPress={() => switchMode(value)}>
              <Text style={[styles.tabText, mode === value && styles.tabTextActive]}>{label}</Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.title}>{isRegister ? 'Join Maktaba' : 'Welcome back'}</Text>
        <Text style={styles.lead}>
          {isRegister ? 'Create an account to place orders.' : 'Sign in with the same account as on the website.'}
        </Text>

        {isRegister && (
          <Field label="Name" value={name} onChangeText={setName} autoComplete="name" textContentType="name" />
        )}
        <Field
          label="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
        />
        <Field
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
          textContentType={isRegister ? 'newPassword' : 'password'}
          onSubmitEditing={handleSubmit}
        />

        {error && <Text style={styles.error}>{error}</Text>}

        <Button
          title={isRegister ? 'Create my account' : 'Sign in'}
          onPress={handleSubmit}
          loading={isSubmitting}
          disabled={!email || !password || (isRegister && !name)}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

function Field({ label, ...inputProps }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={styles.input} placeholderTextColor={colors.subtle} {...inputProps} />
    </View>
  )
}

function Profile() {
  const { token, logout } = useAuth()
  const [user, setUser] = useState(null)
  const [error, setError] = useState(null)

  const [attempt, setAttempt] = useState(0) // incremented by "Try again"

  // Protected request: the server checks the JWT and returns the account
  useEffect(() => {
    let isCurrent = true
    api
      .getMe(token)
      .then((data) => isCurrent && setUser(data.user))
      .catch((err) => {
        if (!isCurrent) return
        if (err.status === 401) logout() // expired or invalid token → back to the login form
        else setError(err.message)
      })
    return () => {
      isCurrent = false
    }
  }, [token, logout, attempt])

  const retry = () => {
    setError(null)
    setAttempt((n) => n + 1)
  }

  if (error) return <ErrorView message={error} onRetry={retry} />
  if (!user) return <Loading message="Loading your profile…" />

  return (
    <ScrollView contentContainerStyle={[styles.content, styles.center]}>
      <View style={styles.avatar}>
        <Ionicons name="person" size={34} color={colors.primary} />
      </View>
      <Text style={styles.title}>{user.name}</Text>
      <Text style={styles.lead}>{user.email}</Text>

      <View style={styles.badge}>
        <Ionicons name="shield-checkmark-outline" size={18} color={colors.green} />
        <Text style={styles.badgeText}>Signed in · profile verified by the server with your JWT</Text>
      </View>
      <Text style={styles.since}>Member since {new Date(user.createdAt).toLocaleDateString()}</Text>

      <Button title="Sign out" icon="log-out-outline" variant="ghost" onPress={logout} />
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { gap: 14, padding: 20 },
  center: { alignItems: 'center', paddingTop: 40 },
  tabs: { flexDirection: 'row', padding: 4, borderRadius: 999, backgroundColor: colors.surface2 },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 999 },
  tabActive: { backgroundColor: colors.surface },
  tabText: { color: colors.muted, fontWeight: '600' },
  tabTextActive: { color: colors.text },
  title: { color: colors.text, fontFamily: serif, fontSize: 28, fontWeight: '700' },
  lead: { color: colors.muted, fontSize: 15, marginTop: -8 },
  field: { gap: 6 },
  label: { color: colors.text, fontWeight: '600' },
  input: {
    height: 50,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: 16,
  },
  error: {
    padding: 12,
    borderRadius: 10,
    backgroundColor: colors.dangerSoft,
    color: colors.danger,
    fontWeight: '600',
  },
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.primarySoft,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.greenSoft,
  },
  badgeText: { flexShrink: 1, color: colors.green, fontWeight: '600' },
  since: { color: colors.subtle },
})
