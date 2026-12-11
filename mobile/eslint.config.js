// Lint rules recommended by Expo (run: npm run lint)
const expoConfig = require('eslint-config-expo/flat')
const { defineConfig } = require('eslint/config')

module.exports = defineConfig([expoConfig, { ignores: ['dist/*'] }])
