import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { prisma } from '../db'
import { UserRole } from '@prisma/client'

/**
 * Authentication middleware. Ensures the request has a valid JWT in the
 * Authorization header (Bearer token) or cookie. If valid, attaches the
 * authenticated user to `req.user`.
 */
export interface AuthenticatedRequest extends Request {
  user?: { id: number; role: UserRole }
}

export function authenticateToken(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization']
  const token = authHeader?.split(' ')[1] || req.cookies['token']
  if (!token) {
    return res.status(401).json({ message: 'Missing authentication token' })
  }
  try {
    const secret = process.env.JWT_SECRET as string
    const decoded = jwt.verify(token, secret) as { userId: number; role: UserRole }
    req.user = { id: decoded.userId, role: decoded.role }
    next()
  } catch (err) {
    return res.status(403).json({ message: 'Invalid or expired token' })
  }
}

/**
 * Authorization middleware. Requires an authenticated user and checks their
 * role against the permitted roles. Use like `authorize(UserRole.ADMIN)`.
 */
export function authorize(...allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' })
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' })
    }
    next()
  }
}