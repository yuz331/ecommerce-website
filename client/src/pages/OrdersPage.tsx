import React, { useEffect, useState, useContext } from 'react'
import api from '../api/api'
import Loader from '../components/Loader'
import { AuthContext } from '../contexts/AuthContext'

interface OrderItem {
  id: number
  quantity: number
  price: number
  product: { id: number; name: string; imageUrl: string }
}
interface Order {
  id: number
  status: string
  total: number
  createdAt: string
  orderItems: OrderItem[]
}

const OrdersPage: React.FC = () => {
  const { user } = useContext(AuthContext)
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.get('/orders')
        setOrders(res.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    if (user) fetchOrders()
  }, [user])
  if (!user) return <p className="px-4 py-6">Please log in to view your orders.</p>
  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-4">Your Orders</h1>
      {loading ? <Loader /> : orders.length === 0 ? (<p>You have no orders yet.</p>) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order.id} className="border rounded p-4 bg-white dark:bg-gray-700">
              <div className="flex justify-between mb-2">
                <div>
                  <p className="font-semibold">Order #{order.id}</p>
                  <p className="text-sm text-gray-500">Placed on {new Date(order.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">${order.total.toFixed(2)}</p>
                  <p className="capitalize text-sm">{order.status.toLowerCase()}</p>
                </div>
              </div>
              <ul>
                {order.orderItems.map(item => (
                  <li key={item.id} className="flex items-center gap-3 py-2 border-t last:border-b">
                    <img src={item.product.imageUrl} alt={item.product.name} className="h-12 w-12 object-cover rounded" />
                    <div className="flex-1">
                      <p>{item.product.name}</p>
                      <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                    </div>
                    <p>${(item.price * item.quantity).toFixed(2)}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default OrdersPage