import React from 'react'
import { Link } from 'react-router-dom'
import { useContext } from 'react'
import { CartContext } from '../contexts/CartContext'
import { AuthContext } from '../contexts/AuthContext'

const Navbar: React.FC = () => {
  const { items } = useContext(CartContext)
  const { user, logout } = useContext(AuthContext)
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)
  return (
    <nav className="bg-white dark:bg-gray-800 shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-4">
            <Link to="/" className="text-xl font-bold text-indigo-600 dark:text-indigo-400">E‑Shop</Link>
            <Link to="/products" className="text-gray-700 dark:text-gray-300 hover:text-indigo-500">Products</Link>
            {user?.role === 'ADMIN' && (
              <Link to="/admin" className="text-gray-700 dark:text-gray-300 hover:text-indigo-500">Admin</Link>
            )}
          </div>
          <div className="flex items-center gap-4">
            <Link to="/cart" className="relative text-gray-700 dark:text-gray-300 hover:text-indigo-500">
              Cart
              {itemCount > 0 && (
                <span className="absolute -top-2 -right-3 bg-indigo-500 text-white rounded-full text-xs px-2 py-0.5">{itemCount}</span>
              )}
            </Link>
            {user ? (
              <>
                <Link to="/orders" className="text-gray-700 dark:text-gray-300 hover:text-indigo-500">Orders</Link>
                <span className="text-gray-700 dark:text-gray-300">{user.name || user.email}</span>
                <button onClick={() => logout()} className="text-gray-700 dark:text-gray-300 hover:text-indigo-500">Logout</button>
              </>
            ) : (
              <Link to="/login" className="text-gray-700 dark:text-gray-300 hover:text-indigo-500">Login</Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar