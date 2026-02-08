import { Request, Response } from 'express'
import { prisma } from '../db'
import { AuthenticatedRequest } from '../middleware/auth'
import Stripe from 'stripe'

// Initialize Stripe with secret key
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2023-10-16',
})

// Create an order and process payment using Stripe
export async function createOrder(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user?.id
    if (!userId) {
      return res.status(401).json({ message: 'Not authenticated' })
    }
    const { items, address, paymentMethod } = req.body
    // Validate input: done by validator middleware
    // Calculate total and verify product existence
    const productIds = items.map((i: any) => i.productId)
    const products = await prisma.product.findMany({ where: { id: { in: productIds } } })
    let total = 0
    const orderItems = items.map((i: any) => {
      const product = products.find(p => p.id === i.productId)
      if (!product) throw new Error(`Product with id ${i.productId} not found`)
      const lineTotal = product.price * i.quantity
      total += lineTotal
      return {
        productId: product.id,
        quantity: i.quantity,
        price: product.price,
      }
    })
    // Create Stripe payment intent
    // Convert to smallest currency unit (cents for USD)
    const intent = await stripe.paymentIntents.create({
      amount: Math.round(total * 100),
      currency: 'usd',
      metadata: { userId: String(userId) },
    })
    // Create order in database with PENDING status
    const order = await prisma.order.create({
      data: {
        userId,
        total,
        status: 'PENDING',
        address,
        orderItems: { create: orderItems },
        payment: {
          create: {
            stripeId: intent.id,
            amount: total,
            currency: 'usd',
          },
        },
      },
      include: { orderItems: true, payment: true },
    })
    return res.status(201).json({ order, clientSecret: intent.client_secret })
  } catch (err: any) {
    return res.status(500).json({ message: err.message })
  }
}

// Confirm payment and update order status to PAID. This endpoint could be called via webhook.
export async function confirmOrder(req: AuthenticatedRequest, res: Response) {
  try {
    const { paymentIntentId } = req.body
    const payment = await prisma.payment.findUnique({ where: { stripeId: paymentIntentId }, include: { order: true } })
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' })
    }
    // Retrieve payment intent from Stripe
    const intent = await stripe.paymentIntents.retrieve(paymentIntentId)
    if (intent.status === 'succeeded') {
      // Update order status
      await prisma.order.update({ where: { id: payment.orderId }, data: { status: 'PAID' } })
      return res.json({ message: 'Payment confirmed' })
    }
    return res.status(400).json({ message: `Payment not successful: ${intent.status}` })
  } catch (err: any) {
    return res.status(500).json({ message: err.message })
  }
}

// Get all orders for the authenticated user
export async function getOrders(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user?.id
    const orders = await prisma.order.findMany({
      where: { userId },
      include: { orderItems: { include: { product: true } }, payment: true },
      orderBy: { createdAt: 'desc' },
    })
    return res.json(orders)
  } catch (err: any) {
    return res.status(500).json({ message: err.message })
  }
}

// Get a single order by id for the authenticated user
export async function getOrder(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user?.id
    const id = Number(req.params.id)
    const order = await prisma.order.findFirst({
      where: { id, userId },
      include: { orderItems: { include: { product: true } }, payment: true },
    })
    if (!order) {
      return res.status(404).json({ message: 'Order not found' })
    }
    return res.json(order)
  } catch (err: any) {
    return res.status(500).json({ message: err.message })
  }
}

// Admin: list all orders
export async function adminListOrders(_req: Request, res: Response) {
  try {
    const orders = await prisma.order.findMany({
      include: { user: true, orderItems: { include: { product: true } }, payment: true },
      orderBy: { createdAt: 'desc' },
    })
    return res.json(orders)
  } catch (err: any) {
    return res.status(500).json({ message: err.message })
  }
}

// Admin: update order status
export async function updateOrderStatus(req: Request, res: Response) {
  try {
    const id = Number(req.params.id)
    const { status } = req.body
    const order = await prisma.order.update({ where: { id }, data: { status } })
    return res.json(order)
  } catch (err: any) {
    return res.status(500).json({ message: err.message })
  }
}