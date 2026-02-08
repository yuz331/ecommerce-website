import { Request, Response } from 'express'
import { prisma } from '../db'

// List products with optional search, filter and pagination
export async function listProducts(req: Request, res: Response) {
  try {
    const { search, categoryId, minPrice, maxPrice, brand, rating, page = '1', limit = '12' } = req.query
    const filters: any = {}
    if (categoryId) filters.categoryId = Number(categoryId)
    if (brand) filters.brand = { contains: String(brand), mode: 'insensitive' }
    if (rating) filters.rating = { gte: parseFloat(String(rating)) }
    if (minPrice || maxPrice) {
      filters.price = {}
      if (minPrice) filters.price.gte = parseFloat(String(minPrice))
      if (maxPrice) filters.price.lte = parseFloat(String(maxPrice))
    }
    // search across name and description
    const searchFilter = search ? {
      OR: [
        { name: { contains: String(search), mode: 'insensitive' } },
        { description: { contains: String(search), mode: 'insensitive' } },
      ],
    } : {}
    const skip = (Number(page) - 1) * Number(limit)
    const [items, total] = await Promise.all([
      prisma.product.findMany({
        where: { ...filters, ...searchFilter },
        include: { category: true },
        skip,
        take: Number(limit),
        orderBy: { createdAt: 'desc' },
      }),
      prisma.product.count({ where: { ...filters, ...searchFilter } }),
    ])
    return res.json({ items, total, page: Number(page), pages: Math.ceil(total / Number(limit)) })
  } catch (err: any) {
    return res.status(500).json({ message: err.message })
  }
}

// Get a single product by id
export async function getProduct(req: Request, res: Response) {
  try {
    const id = Number(req.params.id)
    const product = await prisma.product.findUnique({ where: { id }, include: { category: true } })
    if (!product) {
      return res.status(404).json({ message: 'Product not found' })
    }
    return res.json(product)
  } catch (err: any) {
    return res.status(500).json({ message: err.message })
  }
}