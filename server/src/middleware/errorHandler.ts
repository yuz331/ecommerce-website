import { Request, Response, NextFunction } from 'express'

/**
 * Centralized error handling middleware. Any thrown error from route handlers
 * will be passed here. Customize response shape and logging as needed.
 */
export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  console.error(err)
  const status = err.status || 500
  res.status(status).json({ message: err.message || 'Internal Server Error' })
}