import { body, validationResult, param, query } from 'express-validator'
import { NextFunction, Request, Response } from 'express'

/**
 * Middleware to run an array of validators and return errors if any. Use this
 * helper when defining route validations.
 */
export const validate = (validations: any[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    for (const validation of validations) {
      await validation.run(req)
    }
    const errors = validationResult(req)
    if (errors.isEmpty()) {
      return next()
    }
    return res.status(400).json({ errors: errors.array() })
  }
}

// Example validators. Define reusable validators for common fields.
export const registerValidator = [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('name').optional().isLength({ min: 1 }).withMessage('Name cannot be empty'),
]

export const loginValidator = [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 1 }).withMessage('Password required'),
]

export const productCreateValidator = [
  body('name').notEmpty().withMessage('Name is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('price').isFloat({ gt: 0 }).withMessage('Price must be greater than zero'),
  body('categoryId').isInt({ gt: 0 }).withMessage('Valid categoryId required'),
]

export const orderCreateValidator = [
  body('items').isArray({ min: 1 }).withMessage('Order must include items'),
  body('items.*.productId').isInt({ gt: 0 }),
  body('items.*.quantity').isInt({ gt: 0 }),
  body('address').notEmpty().withMessage('Shipping address is required'),
  body('paymentMethod').isIn(['stripe']).withMessage('Unsupported payment method'),
]