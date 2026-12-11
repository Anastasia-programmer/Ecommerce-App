import cors from 'cors'
import express from 'express'
import { errorHandler, notFound } from './middleware/errorHandler.js'
import { apiLimiter } from './middleware/rateLimit.js'
import authRoutes from './routes/auth.js'
import oauthRoutes from './routes/oauth.js'
import productRoutes from './routes/products.js'

const app = express()

// Allow the React dev server (Vite) and the Expo web preview to call the API.
// (The mobile app itself is not a browser, so CORS does not apply to it.)
const origins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://localhost:8081').split(',')
app.use(cors({ origin: origins }))
app.use(express.json())
app.use(express.urlencoded({ extended: false })) // OAuth token requests are form-encoded

app.use('/api', apiLimiter)
app.use('/api/auth', authRoutes)
app.use('/api/oauth', oauthRoutes)
app.use('/api/products', productRoutes)

app.use(notFound)
app.use(errorHandler)

export default app
