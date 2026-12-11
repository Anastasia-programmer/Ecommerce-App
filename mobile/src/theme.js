import { Platform } from 'react-native'

/** Same colors as the Maktaba website (src/styles/global.css). */
export const colors = {
  bg: '#f7f2e9',
  surface: '#ffffff',
  surface2: '#f1eadd',
  text: '#1f1a14',
  muted: '#6d6356',
  subtle: '#9a8f80',
  border: '#e6ddcc',
  primary: '#b8482a',
  primarySoft: '#f6e1d6',
  onPrimary: '#fff8f1',
  green: '#1f6b52',
  greenSoft: '#dcefe6',
  gold: '#d9a33a',
  danger: '#b42318',
  dangerSoft: '#fbe4e1',
}

// Serif font for titles, like Fraunces on the website
export const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' })
