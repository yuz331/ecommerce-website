import { Router } from 'express'
import { listProducts, getProduct } from '../controllers/productController'

const router = Router()

// GET /api/products?search=&categoryId=&minPrice=&maxPrice=&brand=&rating=&page=&limit=
router.get('/', listProducts)

// GET /api/products/:id
router.get('/:id', getProduct)

export default router