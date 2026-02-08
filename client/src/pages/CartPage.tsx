import React, { useContext } from 'react'
import { CartContext } from '../contexts/CartContext'
import { Link, useNavigate } from 'react-router-dom'

const CartPage: React.FC = () => {
  const { items, updateQuantity, removeFromCart, total } = useContext(CartContext)
  const navigate = useNavigate()
  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-4">Shopping Cart</h1>
      {items.length === 0 ? (
        <p>Your cart is empty. <Link to="/">Go shopping</Link></p>
      ) : (
        <>
          <table className="w-full mb-4">
            <thead>
              <tr className="text-left">
                <th className="py-2">Product</th>
                <th className="py-2">Price</th>
                <th className="py-2">Quantity</th>
                <th className="py-2">Total</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map(item => (
                <tr key={item.productId} className="border-t">
                  <td className="py-2 flex items-center gap-2">
                    <img src={item.imageUrl} alt={item.name} className="h-12 w-12 object-cover rounded" />
                    {item.name}
                  </td>
                  <td className="py-2">${item.price.toFixed(2)}</td>
                  <td className="py-2">
                    <input type="number" min="1" value={item.quantity} onChange={(e) => updateQuantity(item.productId, parseInt(e.target.value) || 1)} className="border rounded p-1 w-20" />
                  </td>
                  <td className="py-2">${(item.price * item.quantity).toFixed(2)}</td>
                  <td className="py-2">
                    <button onClick={() => removeFromCart(item.productId)} className="text-red-600 hover:underline">Remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex justify-between items-center">
            <span className="text-xl font-semibold">Total: ${total.toFixed(2)}</span>
            <button onClick={() => navigate('/checkout')} className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-500">Checkout</button>
          </div>
        </>
      )}
    </div>
  )
}

export default CartPage