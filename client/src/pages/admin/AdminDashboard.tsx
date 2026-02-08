import React from 'react'
import { NavLink, Outlet } from 'react-router-dom'

const AdminDashboard: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <h1 className="text-3xl font-bold mb-4">Admin Panel</h1>
      <nav className="mb-4 flex gap-4">
        <NavLink to="/admin/products" className={({ isActive }) => isActive ? 'font-semibold text-indigo-600' : 'text-gray-700 dark:text-gray-300 hover:text-indigo-500'}>Products</NavLink>
        <NavLink to="/admin/orders" className={({ isActive }) => isActive ? 'font-semibold text-indigo-600' : 'text-gray-700 dark:text-gray-300 hover:text-indigo-500'}>Orders</NavLink>
        <NavLink to="/admin/users" className={({ isActive }) => isActive ? 'font-semibold text-indigo-600' : 'text-gray-700 dark:text-gray-300 hover:text-indigo-500'}>Users</NavLink>
      </nav>
      <Outlet />
    </div>
  )
}

export default AdminDashboard