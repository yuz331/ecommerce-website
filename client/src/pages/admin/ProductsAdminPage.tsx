import React, { useEffect, useState } from 'react'
import api from '../../api/api'

interface Product {
  id: number
  name: string
  description: string
  price: number
  imageUrl: string
  brand?: string
  rating?: number
  categoryId: number
}

const ProductsAdminPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([])
  const [editing, setEditing] = useState<Product | null>(null)
  const [form, setForm] = useState({ name: '', description: '', price: '', imageUrl: '', brand: '', rating: '', categoryId: '' })
  const fetchProducts = async () => {
    const res = await api.get('/products')
    setProducts(res.data.items)
  }
  useEffect(() => {
    fetchProducts()
  }, [])
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload = { ...form, price: parseFloat(form.price), rating: form.rating ? parseFloat(form.rating) : undefined, categoryId: Number(form.categoryId) }
      if (editing) {
        await api.put(`/admin/products/${editing.id}`, payload)
      } else {
        await api.post('/admin/products', payload)
      }
      setForm({ name: '', description: '', price: '', imageUrl: '', brand: '', rating: '', categoryId: '' })
      setEditing(null)
      fetchProducts()
    } catch (err) {
      console.error(err)
    }
  }
  const handleEdit = (product: Product) => {
    setEditing(product)
    setForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      imageUrl: product.imageUrl,
      brand: product.brand || '',
      rating: product.rating ? String(product.rating) : '',
      categoryId: String(product.categoryId),
    })
  }
  const handleDelete = async (id: number) => {
    if (confirm('Delete this product?')) {
      await api.delete(`/admin/products/${id}`)
      fetchProducts()
    }
  }
  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Manage Products</h2>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Name" className="border rounded p-2" required />
        <input value={form.imageUrl} onChange={e => setForm({ ...form, imageUrl: e.target.value })} placeholder="Image URL" className="border rounded p-2" required />
        <input value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="Price" type="number" step="0.01" className="border rounded p-2" required />
        <input value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })} placeholder="Category ID" type="number" className="border rounded p-2" required />
        <input value={form.brand} onChange={e => setForm({ ...form, brand: e.target.value })} placeholder="Brand" className="border rounded p-2" />
        <input value={form.rating} onChange={e => setForm({ ...form, rating: e.target.value })} placeholder="Rating" type="number" step="0.1" min="0" max="5" className="border rounded p-2" />
        <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Description" className="border rounded p-2 md:col-span-2" rows={3} required />
        <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-500 md:col-span-2">{editing ? 'Update Product' : 'Add Product'}</button>
      </form>
      <table className="w-full">
        <thead>
          <tr className="text-left">
            <th className="py-2">ID</th>
            <th className="py-2">Name</th>
            <th className="py-2">Price</th>
            <th className="py-2">Category</th>
            <th className="py-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {products.map(p => (
            <tr key={p.id} className="border-t">
              <td className="py-2">{p.id}</td>
              <td className="py-2">{p.name}</td>
              <td className="py-2">${p.price.toFixed(2)}</td>
              <td className="py-2">{p.categoryId}</td>
              <td className="py-2 flex gap-2">
                <button onClick={() => handleEdit(p)} className="text-blue-600 hover:underline">Edit</button>
                <button onClick={() => handleDelete(p.id)} className="text-red-600 hover:underline">Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default ProductsAdminPage