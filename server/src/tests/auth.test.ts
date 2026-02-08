import request from 'supertest'
import express from 'express'
import authRoutes from '../routes/auth'
import { prisma } from '../db'
import { errorHandler } from '../middleware/errorHandler'

// Create app instance for testing
const app = express()
app.use(express.json())
app.use('/api/auth', authRoutes)
app.use(errorHandler)

beforeAll(async () => {
  // ensure in-memory sqlite or test db configured via env
})

afterAll(async () => {
  await prisma.$disconnect()
})

describe('Auth routes', () => {
  it('registers a user', async () => {
    const res = await request(app).post('/api/auth/register').send({
      email: 'test@example.com',
      password: 'password123',
      name: 'Test User',
    })
    expect(res.statusCode).toBe(201)
    expect(res.body.email).toBe('test@example.com')
  })
  it('fails to register duplicate email', async () => {
    const res = await request(app).post('/api/auth/register').send({
      email: 'test@example.com',
      password: 'password123',
    })
    expect(res.statusCode).toBe(409)
  })
})