'use client'

import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import Image from 'next/image'
import { Trash2, Pause, Play, DollarSign, RefreshCw, Edit2 } from 'lucide-react'
import { refreshProductDetails } from '@/app/(protected)/wishlist/refresh-product-action'
import { updateProductDetails } from '@/app/(protected)/wishlist/update-product-action'

import type { Database } from '@/lib/database.types'

type Product = {
  id: string
  product_name: string | null
  image_url: string | null
  product_url: string
  is_active: boolean
  target_price: number | null
  latest_price?: number | null
}

interface ProductListProps {
  products: Product[]
}

export default function ProductList({ products }: ProductListProps) {
  const router = useRouter()
  const supabase = createClientComponentClient<Database>()
  const [loading, setLoading] = useState<string | null>(null)
  const [editing, setEditing] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editImageUrl, setEditImageUrl] = useState('')
  const [editPrice, setEditPrice] = useState('')

  const handleDelete = async (productId: string) => {
    if (!confirm('Are you sure you want to delete this product?')) {
      return
    }

    setLoading(productId)
    try {
      // Delete price history first (if foreign key constraints require it)
      await supabase.from('price_history').delete().eq('product_id', productId)

      const { error } = await supabase.from('products').delete().eq('id', productId)

      if (error) {
        throw error
      }

      router.refresh()
    } catch (error) {
      console.error('Failed to delete product:', error)
      alert('Failed to delete product. Please try again.')
    } finally {
      setLoading(null)
    }
  }

  const handleToggleActive = async (productId: string, currentStatus: boolean) => {
    setLoading(productId)
    try {
      const { error } = await supabase
        .from('products')
        .update({ is_active: !currentStatus })
        .eq('id', productId)

      if (error) {
        throw error
      }

      router.refresh()
    } catch (error) {
      console.error('Failed to update product:', error)
      alert('Failed to update product. Please try again.')
    } finally {
      setLoading(null)
    }
  }

  const handleUpdateTargetPrice = async (
    productId: string,
    newTargetPrice: string
  ) => {
    setLoading(productId)
    try {
      const { error } = await supabase
        .from('products')
        .update({ target_price: newTargetPrice ? parseFloat(newTargetPrice) : null })
        .eq('id', productId)

      if (error) {
        throw error
      }

      router.refresh()
    } catch (error) {
      console.error('Failed to update target price:', error)
      alert('Failed to update target price. Please try again.')
    } finally {
      setLoading(null)
    }
  }

  const handleRefreshDetails = async (productId: string, productUrl: string) => {
    setLoading(productId)
    try {
      await refreshProductDetails(productId, productUrl)
      router.refresh()
    } catch (error) {
      console.error('Failed to refresh product details:', error)
      alert(error instanceof Error ? error.message : 'Failed to refresh product details. Please try again.')
    } finally {
      setLoading(null)
    }
  }

  const handleStartEdit = (product: Product) => {
    setEditing(product.id)
    setEditName(product.product_name || '')
    setEditImageUrl(product.image_url || '')
    setEditPrice(product.latest_price?.toString() || '')
  }

  const handleSaveEdit = async (productId: string) => {
    setLoading(productId)
    try {
      await updateProductDetails(
        productId,
        editName || null,
        editImageUrl || null,
        editPrice ? parseFloat(editPrice) : null
      )
      setEditing(null)
      router.refresh()
    } catch (error) {
      console.error('Failed to update product:', error)
      alert(error instanceof Error ? error.message : 'Failed to update product. Please try again.')
    } finally {
      setLoading(null)
    }
  }

  const handleCancelEdit = () => {
    setEditing(null)
    setEditName('')
    setEditImageUrl('')
    setEditPrice('')
  }

  if (products.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
        <p className="text-gray-600">No products yet. Add one above to get started!</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {products.map((product) => (
        <div
          key={product.id}
          className="rounded-xl border border-gray-200 bg-white p-6"
        >
          <div className="flex items-start gap-4">
            {product.image_url ? (
              <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg border border-gray-200">
                <Image
                  src={product.image_url}
                  alt={product.product_name || 'Product'}
                  fill
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-lg border border-gray-200 bg-gray-50">
                <span className="text-2xl">📦</span>
              </div>
            )}

            <div className="min-w-0 flex-1">
              {editing === product.id ? (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    placeholder="Product name"
                    className="w-full rounded border border-gray-200 bg-white px-3 py-2 text-sm text-black focus:border-[#10B981] focus:outline-none focus:ring-1 focus:ring-[#10B981]/20"
                  />
                  <input
                    type="url"
                    value={editImageUrl}
                    onChange={(e) => setEditImageUrl(e.target.value)}
                    placeholder="Image URL"
                    className="w-full rounded border border-gray-200 bg-white px-3 py-2 text-sm text-black focus:border-[#10B981] focus:outline-none focus:ring-1 focus:ring-[#10B981]/20"
                  />
                  <input
                    type="number"
                    step="0.01"
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    placeholder="Price (PHP)"
                    className="w-full rounded border border-gray-200 bg-white px-3 py-2 text-sm text-black focus:border-[#10B981] focus:outline-none focus:ring-1 focus:ring-[#10B981]/20"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleSaveEdit(product.id)}
                      disabled={loading === product.id}
                      className="rounded bg-[#10B981] px-3 py-1 text-sm text-white hover:opacity-90 disabled:opacity-50"
                    >
                      Save
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      disabled={loading === product.id}
                      className="rounded border border-gray-200 bg-white px-3 py-1 text-sm text-black hover:bg-gray-50 disabled:opacity-50"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <h3 className="font-semibold text-black">
                    {product.product_name || 'Unnamed Product'}
                  </h3>
                  <a
                    href={product.product_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 block truncate text-sm text-[#10B981] hover:underline"
                  >
                    {product.product_url}
                  </a>
                </>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-4">
                {product.latest_price !== null && product.latest_price !== undefined && (
                  <div className="flex items-center gap-1">
                    <span className="text-sm text-gray-600">Current:</span>
                    <span className="text-sm font-semibold text-black">
                      ₱{product.latest_price.toFixed(2)}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <label
                    htmlFor={`target-${product.id}`}
                    className="text-sm text-gray-600"
                  >
                    Target:
                  </label>
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-gray-600" />
                    <input
                      id={`target-${product.id}`}
                      type="number"
                      step="0.01"
                      min="0"
                      defaultValue={product.target_price || ''}
                      placeholder="0.00"
                      onBlur={(e) => {
                        const newValue = e.target.value
                        if (
                          newValue !== (product.target_price?.toString() || '')
                        ) {
                          handleUpdateTargetPrice(product.id, newValue)
                        }
                      }}
                      className="w-24 rounded border border-gray-200 bg-white px-2 py-1 text-sm text-black focus:border-[#10B981] focus:outline-none focus:ring-1 focus:ring-[#10B981]/20"
                    />
                  </div>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                    product.is_active
                      ? 'bg-[#10B981] text-white'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {product.is_active ? 'Active' : 'Paused'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {editing !== product.id && (
                <>
                  <button
                    type="button"
                    onClick={() => handleStartEdit(product)}
                    disabled={loading === product.id}
                    className="rounded-lg border border-gray-200 p-2 text-black transition hover:bg-gray-100 disabled:opacity-50"
                    title="Edit product details manually"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRefreshDetails(product.id, product.product_url)}
                    disabled={loading === product.id}
                    className="rounded-lg border border-gray-200 p-2 text-black transition hover:bg-gray-100 disabled:opacity-50"
                    title="Refresh product details from Shopee"
                  >
                    <RefreshCw className={`h-4 w-4 ${loading === product.id ? 'animate-spin' : ''}`} />
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => handleToggleActive(product.id, product.is_active)}
                disabled={loading === product.id}
                className="rounded-lg border border-gray-200 p-2 text-black transition hover:bg-gray-100 disabled:opacity-50"
                title={product.is_active ? 'Pause tracking' : 'Resume tracking'}
              >
                {product.is_active ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(product.id)}
                disabled={loading === product.id}
                className="rounded-lg border border-red-500 p-2 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                title="Delete product"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

