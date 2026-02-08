import { Router } from 'express'
import { authenticateToken, authorize } from '../middleware/auth'
import { validate, orderCreateValidator } from '../utils/validate'
import { createOrder, confirmOrder, getOrders, getOrder } from '../controllers/orderController'

const router = Router()

// Protected routes for orders
router.post('/', authenticateToken, validate(orderCreateValidator), createOrder)
router.post('/confirm', authenticateToken, confirmOrder)
router.get('/', authenticateToken, getOrders)
router.get('/:id', authenticateToken, getOrder)

export default router