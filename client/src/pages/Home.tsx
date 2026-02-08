import React, { useEffect, useState } from 'react'
import api from '../api/api'
import ProductCard, { Product } from '../components/ProductCard'
import Loader from '../components/Loader'
import { useDebounce } from '../hooks/useDebounce'

interface Category {
  id: number
  name: string
}

const Home: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 500)
  const [categoryId, setCategoryId] = useState<number | ''>('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/products') // We will not call categories endpoint; categories in product include
        // Extract unique categories from products
        const cats: Record<number, string> = {}
        res.data.items.forEach((p: any) => {
          if (p.category) cats[p.category.id] = p.category.name
        })
        setCategories(Object.keys(cats).map(id => ({ id: Number(id), name: cats[Number(id)] })))
      } catch (err) {
        console.error(err)
      }
    }
    fetchCategories()
  }, [])

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true)
      try {
        const params: any = { page }
        if (debouncedSearch) params.search = debouncedSearch
        if (categoryId) params.categoryId = categoryId
        if (minPrice) params.minPrice = minPrice
        if (maxPrice) params.maxPrice = maxPrice
        const res = await api.get('/products', { params })
        setProducts(res.data.items)
        setTotalPages(res.data.pages)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchProducts()
  }, [debouncedSearch, categoryId, minPrice, maxPrice, page])

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-4">Products</h1>
      <div className="mb-4 grid grid-cols-1 md:grid-cols-4 gap-4">
        <input type="text" placeholder="Search products" value={search} onChange={(e) => { setPage(1); setSearch(e.target.value) }} className="border rounded p-2 w-full" />
        <select value={categoryId} onChange={e => { setPage(1); setCategoryId(e.target.value ? Number(e.target.value) : '') }} className="border rounded p-2 w-full">
          <option value="">All Categories</option>
          {categories.map(cat => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
        <input type="number" placeholder="Min price" value={minPrice} onChange={(e) => { setPage(1); setMinPrice(e.target.value) }} className="border rounded p-2 w-full" />
        <input type="number" placeholder="Max price" value={maxPrice} onChange={(e) => { setPage(1); setMaxPrice(e.target.value) }} className="border rounded p-2 w-full" />
      </div>
      {loading ? <Loader /> : (
        <>
          {products.length === 0 ? (
            <p>No products found.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
          {/* Pagination controls */}
          {totalPages > 1 && (
            <div className="mt-6 flex justify-center items-center gap-2">
              <button disabled={page === 1} onClick={() => setPage(p => Math.max(1, p - 1))} className="px-3 py-1 border rounded disabled:opacity-50">Prev</button>
              <span>Page {page} of {totalPages}</span>
              <button disabled={page === totalPages} onClick={() => setPage(p => Math.min(totalPages, p + 1))} className="px-3 py-1 border rounded disabled:opacity-50">Next</button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default Home