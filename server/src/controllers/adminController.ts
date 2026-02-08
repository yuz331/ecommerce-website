import { Request, Response } from 'express'
import { prisma } from '../db'

// Create a new product
export async function createProduct(req: Request, res: Response) {
  try {
    const { name, description, price, imageUrl, brand, rating, categoryId } = req.body
    const product = await prisma.product.create({ data: { name, description, price, imageUrl, brand, rating, categoryId } })
    return res.status(201).json(product)
  } catch (err: any) {
    return res.status(500).json({ message: err.message })
  }
}

// Update product
export async function updateProduct(req: Request, res: Response) {
  try {
    const id = Number(req.params.id)
    const { name, description, price, imageUrl, brand, rating, categoryId } = req.body
    const product = await prisma.product.update({ where: { id }, data: { name, description, price, imageUrl, brand, rating, categoryId } })
    return res.json(product)
  } catch (err: any) {
    return res.status(500).json({ message: err.message })
  }
}

// Delete product
export async function deleteProduct(req: Request, res: Response) {
  try {
    const id = Number(req.params.id)
    await prisma.product.delete({ where: { id } })
    return res.status(204).end()
  } catch (err: any) {
    return res.status(500).json({ message: err.message })
  }
}

// List all users
export async function listUsers(_req: Request, res: Response) {
  try {
    const users = await prisma.user.findMany({ select: { id: true, email: true, name: true, role: true, createdAt: true } })
    return res.json(users)
  } catch (err: any) {
    return res.status(500).json({ message: err.message })
  }
}

// Update user role
export async function updateUserRole(req: Request, res: Response) {
  try {
    const id = Number(req.params.id)
    const { role } = req.body
    const user = await prisma.user.update({ where: { id }, data: { role } })
    return res.json(user)
  } catch (err: any) {
    return res.status(500).json({ message: err.message })
  }
}