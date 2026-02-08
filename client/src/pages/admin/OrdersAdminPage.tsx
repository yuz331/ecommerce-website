import React, { useEffect, useState } from 'react'
import api from '../../api/api'

interface OrderItem {
  id: number
  quantity: number
  price: number
  product: { id: number; name: string }
}
interface Order {
  id: number
  status: string
  total: number
  address: string
  user: { id: number; email: string }
  orderItems: OrderItem[]
  createdAt: string
}
const statuses = ['PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED']

const OrdersAdminPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([])
  const fetchOrders = async () => {
    const res = await api.get('/admin/orders')
    setOrders(res.data)
  }
  useEffect(() => {
    fetchOrders()
  }, [])
  const updateStatus = async (id: number, status: string) => {
    await api.put(`/admin/orders/${id}/status`, { status })
    fetchOrders()
  }
  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Manage Orders</h2>
      {orders.map(order => (
        <div key={order.id} className="border rounded p-4 mb-4">
          <div className="flex justify-between">
            <div>
              <p className="font-semibold">Order #{order.id}</p>
              <p className="text-sm text-gray-500">User: {order.user.email}</p>
              <p className="text-sm text-gray-500">Address: {order.address}</p>
            </div>
            <div className="text-right">
              <p className="font-bold">${order.total.toFixed(2)}</p>
              <select value={order.status} onChange={e => updateStatus(order.id, e.target.value)} className="border rounded p-1">
                {statuses.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <ul className="mt-2">
            {order.orderItems.map(item => (
              <li key={item.id} className="flex justify-between py-1 border-t last:border-b">
                <span>{item.product.name} x {item.quantity}</span>
                <span>${(item.price * item.quantity).toFixed(2)}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

export default OrdersAdminPage