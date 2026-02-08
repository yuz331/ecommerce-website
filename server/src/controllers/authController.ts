import { Request, Response } from 'express'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { prisma } from '../db'
import { UserRole } from '@prisma/client'

const SALT_ROUNDS = 12 // recommended for secure hashing【838635874571931†L47-L67】

// Helper to generate JWT tokens. Accepts user id and role.
function generateTokens(userId: number, role: UserRole) {
  const secret = process.env.JWT_SECRET as string
  const accessExpiresIn = process.env.JWT_ACCESS_EXPIRES_IN || '15m'
  const refreshExpiresIn = process.env.JWT_REFRESH_EXPIRES_IN || '7d'

  const accessToken = jwt.sign({ userId, role, type: 'access' }, secret, {
    expiresIn: accessExpiresIn,
  })
  const refreshToken = jwt.sign({ userId, role, type: 'refresh' }, secret, {
    expiresIn: refreshExpiresIn,
  })
  return { accessToken, refreshToken }
}

export async function register(req: Request, res: Response) {
  try {
    const { email, password, name } = req.body
    // check existing user
    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return res.status(409).json({ message: 'Email already registered' })
    }
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS)
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
      },
    })
    return res.status(201).json({ id: user.id, email: user.email, name: user.name })
  } catch (err: any) {
    return res.status(500).json({ message: err.message })
  }
}

export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body
    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' })
    }
    const valid = await bcrypt.compare(password, user.password)
    if (!valid) {
      return res.status(401).json({ message: 'Invalid credentials' })
    }
    const tokens = generateTokens(user.id, user.role)
    // send tokens in JSON and optionally set cookies
    // NOTE: secure HttpOnly cookies are recommended for production
    res.cookie('token', tokens.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 15 * 60 * 1000, // 15 minutes
    })
    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    })
    return res.json({ accessToken: tokens.accessToken, refreshToken: tokens.refreshToken, user: { id: user.id, email: user.email, name: user.name, role: user.role } })
  } catch (err: any) {
    return res.status(500).json({ message: err.message })
  }
}

export async function profile(req: Request, res: Response) {
  try {
    // user object is added by auth middleware
    const userId = (req as any).user.id
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, email: true, name: true, role: true } })
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }
    return res.json(user)
  } catch (err: any) {
    return res.status(500).json({ message: err.message })
  }
}

export async function refresh(req: Request, res: Response) {
  try {
    const refreshToken = req.cookies['refreshToken'] || req.body.refreshToken
    if (!refreshToken) {
      return res.status(401).json({ message: 'Missing refresh token' })
    }
    const secret = process.env.JWT_SECRET as string
    const decoded = jwt.verify(refreshToken, secret) as { userId: number; role: UserRole; type: string }
    if (decoded.type !== 'refresh') {
      return res.status(403).json({ message: 'Invalid token type' })
    }
    const tokens = generateTokens(decoded.userId, decoded.role)
    // update cookies
    res.cookie('token', tokens.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 15 * 60 * 1000,
    })
    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })
    return res.json({ accessToken: tokens.accessToken, refreshToken: tokens.refreshToken })
  } catch (err: any) {
    return res.status(403).json({ message: 'Invalid or expired refresh token' })
  }
}

export async function logout(_req: Request, res: Response) {
  // Clear the cookies. In production you may want to also track revoked tokens.
  res.clearCookie('token')
  res.clearCookie('refreshToken')
  return res.json({ message: 'Logged out' })
}