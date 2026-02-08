import React, { useEffect, useState, useContext } from 'react'
import { useParams } from 'react-router-dom'
import api from '../api/api'
import Loader from '../components/Loader'
import { CartContext } from '../contexts/CartContext'

interface Product {
  id: number
  name: string
  description: string
  price: number
  imageUrl: string
  brand?: string
  rating?: number
}

const ProductPage: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const { addToCart } = useContext(CartContext)

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await api.get(`/products/${id}`)
        setProduct(res.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchProduct()
  }, [id])

  if (loading) return <Loader />
  if (!product) return <p>Product not found</p>

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 grid grid-cols-1 md:grid-cols-2 gap-8">
      <img src={product.imageUrl} alt={product.name} className="w-full h-96 object-cover rounded" />
      <div>
        <h2 className="text-3xl font-bold mb-2">{product.name}</h2>
        {product.rating && <p className="text-yellow-500 mb-2">{'★'.repeat(Math.round(product.rating))}</p>}
        <p className="text-gray-700 dark:text-gray-300 mb-4">{product.description}</p>
        <p className="text-2xl font-semibold mb-4">${product.price.toFixed(2)}</p>
        <div className="mb-4 flex items-center gap-2">
          <label htmlFor="qty">Qty:</label>
          <input id="qty" type="number" min="1" value={quantity} onChange={(e) => setQuantity(parseInt(e.target.value) || 1)} className="border rounded p-1 w-20" />
        </div>
        <button onClick={() => addToCart({ productId: product.id, name: product.name, price: product.price, imageUrl: product.imageUrl, quantity })} className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-500">Add to Cart</button>
      </div>
    </div>
  )
}

export default ProductPage