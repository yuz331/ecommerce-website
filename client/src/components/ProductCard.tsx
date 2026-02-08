import React from 'react'
import { useContext } from 'react'
import { CartContext } from '../contexts/CartContext'
import { Link } from 'react-router-dom'

export interface Product {
  id: number
  name: string
  description: string
  price: number
  imageUrl: string
  brand?: string
  rating?: number
}

const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const { addToCart } = useContext(CartContext)
  return (
    <div className="bg-white dark:bg-gray-700 shadow rounded-lg overflow-hidden flex flex-col">
      <Link to={`/product/${product.id}`}>
        <img src={product.imageUrl} alt={product.name} className="h-48 w-full object-cover" />
      </Link>
      <div className="p-4 flex flex-col flex-1">
        <h3 className="text-lg font-semibold mb-2 flex-1">
          <Link to={`/product/${product.id}`}>{product.name}</Link>
        </h3>
        <p className="text-gray-600 dark:text-gray-300 mb-2 line-clamp-2">{product.description.substring(0, 50)}...</p>
        {product.rating && (
          <div className="text-yellow-500 mb-2">{'★'.repeat(Math.round(product.rating))}</div>
        )}
        <div className="mt-auto flex justify-between items-center">
          <span className="text-xl font-bold">${product.price.toFixed(2)}</span>
          <button onClick={() => addToCart({ productId: product.id, name: product.name, price: product.price, imageUrl: product.imageUrl, quantity: 1 })} className="bg-indigo-600 text-white px-3 py-1 rounded hover:bg-indigo-500">Add</button>
        </div>
      </div>
    </div>
  )
}

export default ProductCard