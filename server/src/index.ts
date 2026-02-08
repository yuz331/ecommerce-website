import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import cookieParser from 'cookie-parser'
import dotenv from 'dotenv'
import authRoutes from './routes/auth'
import productRoutes from './routes/product'
import orderRoutes from './routes/order'
import adminRoutes from './routes/admin'
import { errorHandler } from './middleware/errorHandler'

// Load environment variables from .env file
dotenv.config()

const app = express()

// Middleware
app.use(helmet()) // set various HTTP headers to help protect the app【317264551066354†L165-L190】
app.use(cors({
  origin: process.env.CORS_ORIGIN?.split(',') || '*',
  credentials: true,
}))
app.use(morgan('dev'))
app.use(express.json())
app.use(cookieParser())

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/products', productRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/admin', adminRoutes)

// Health check endpoint
app.get('/api/health', (_, res) => {
  res.json({ status: 'ok' })
})

// Error handler (must be last)
app.use(errorHandler)

const port = process.env.PORT || 4000
app.listen(port, () => {
  console.log(`Server listening on port ${port}`)
})