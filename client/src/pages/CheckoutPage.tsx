import React, { useContext, useState } from 'react'
import { CartContext } from '../contexts/CartContext'
import { AuthContext } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import api from '../api/api'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js'

// Load Stripe with your publishable key from environment variable (replace in env file)
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '')

// Checkout form component that uses Stripe's PaymentElement
const CheckoutForm: React.FC<{ clientSecret: string; orderId: number }> = ({ clientSecret, orderId }) => {
  const stripe = useStripe()
  const elements = useElements()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!stripe || !elements) return
    setLoading(true)
    const { error: stripeError, paymentIntent } = await stripe.confirmPayment({ elements, confirmParams: { return_url: window.location.origin + '/orders' }, redirect: 'if_required' })
    if (stripeError) {
      setError(stripeError.message || 'Payment failed')
      setLoading(false)
    } else if (paymentIntent && paymentIntent.status === 'succeeded') {
      // Confirm order on the server
      await api.post('/orders/confirm', { paymentIntentId: paymentIntent.id })
      navigate('/orders')
    }
  }
  return (
    <form onSubmit={handleSubmit} className="mt-4">
      <PaymentElement id="payment-element" />
      {error && <p className="text-red-600 mt-2">{error}</p>}
      <button type="submit" disabled={!stripe || loading} className="mt-4 bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-500 disabled:opacity-50">{loading ? 'Processing...' : 'Pay Now'}</button>
    </form>
  )
}

const CheckoutPage: React.FC = () => {
  const { items, total, clearCart } = useContext(CartContext)
  const { user } = useContext(AuthContext)
  const [address, setAddress] = useState('')
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [orderId, setOrderId] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  const handlePlaceOrder = async () => {
    try {
      if (!user) {
        navigate('/login')
        return
      }
      if (items.length === 0) return
      const orderPayload = {
        items: items.map(item => ({ productId: item.productId, quantity: item.quantity })),
        address,
        paymentMethod: 'stripe',
      }
      const res = await api.post('/orders', orderPayload)
      setClientSecret(res.data.clientSecret)
      setOrderId(res.data.order.id)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create order')
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-4">Checkout</h1>
      {items.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : clientSecret ? (
        <Elements stripe={stripePromise} options={{ clientSecret }}>
          <CheckoutForm clientSecret={clientSecret} orderId={orderId!} />
        </Elements>
      ) : (
        <>
          <div className="mb-4">
            <label className="block mb-1">Shipping Address</label>
            <textarea value={address} onChange={e => setAddress(e.target.value)} rows={3} className="w-full border rounded p-2" />
          </div>
          <div className="mb-4">
            <h2 className="text-xl font-semibold">Order Summary</h2>
            {items.map(item => (
              <div key={item.productId} className="flex justify-between py-2 border-b">
                <span>{item.name} x {item.quantity}</span>
                <span>${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            <div className="flex justify-between font-bold py-2">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>
          {error && <p className="text-red-600 mb-2">{error}</p>}
          <button onClick={handlePlaceOrder} className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-500">Place Order</button>
        </>
      )}
    </div>
  )
}

export default CheckoutPage