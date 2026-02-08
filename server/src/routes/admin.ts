import { Router } from 'express'
import { authenticateToken, authorize } from '../middleware/auth'
import { createProduct, updateProduct, deleteProduct, listUsers, updateUserRole } from '../controllers/adminController'
import { adminListOrders, updateOrderStatus } from '../controllers/orderController'
import { validate, productCreateValidator } from '../utils/validate'
import { UserRole } from '@prisma/client'

const router = Router()

// All admin routes require authentication and admin role
router.use(authenticateToken, authorize(UserRole.ADMIN))

// Product management
router.post('/products', validate(productCreateValidator), createProduct)
router.put('/products/:id', updateProduct)
router.delete('/products/:id', deleteProduct)

// User management
router.get('/users', listUsers)
router.put('/users/:id/role', updateUserRole)

// Order management
router.get('/orders', adminListOrders)
router.put('/orders/:id/status', updateOrderStatus)

export default router