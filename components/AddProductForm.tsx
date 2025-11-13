'use client'

import { useRouter } from 'next/navigation'
import { FormEvent, useState } from 'react'
import { addProductAction } from '@/app/(protected)/wishlist/actions'

interface AddProductFormProps {
  userId: string
}

export default function AddProductForm({ userId }: AddProductFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const [productUrl, setProductUrl] = useState('')
  const [targetPrice, setTargetPrice] = useState('')

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      // Use the Shopee server action to add the product
      const formData = new FormData()
      formData.append('product_url', productUrl)
      if (targetPrice) {
        formData.append('target_price', targetPrice)
      }
      
      const result = await addProductAction(formData)
      
      if (!result.ok) {
        throw new Error('Failed to add product')
      }

      setSuccess(true)
      setProductUrl('')
      setTargetPrice('')
      router.refresh()
    } catch (err) {
      let message = err instanceof Error ? err.message : 'Failed to add product. Please try again.'
      
      // If it's a Shopee API error, provide a helpful message
      if (message.includes('Shopee API error') || message.includes('403')) {
        message = 'Shopee API is temporarily unavailable. The product URL has been saved, and the scraper will fetch details automatically. You can refresh the page in a few moments.'
      }
      
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="product_url"
          className="block text-sm font-medium text-black"
        >
          Product URL
        </label>
        <input
          id="product_url"
          type="url"
          value={productUrl}
          onChange={(e) => setProductUrl(e.target.value)}
          placeholder="https://shopee.ph/product/..."
          className="mt-1 block w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-black placeholder-gray-400 focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20"
          required
        />
        <p className="mt-1 text-xs text-gray-600">
          Paste a Shopee product URL to track its price
        </p>
      </div>


      <div>
        <label
          htmlFor="target_price"
          className="block text-sm font-medium text-foreground"
        >
          Target Price (Optional)
        </label>
        <input
          id="target_price"
          type="number"
          step="0.01"
          min="0"
          value={targetPrice}
          onChange={(e) => setTargetPrice(e.target.value)}
          placeholder="29.99"
          className="mt-1 block w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-black placeholder-gray-400 focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20"
        />
        <p className="mt-1 text-xs text-gray-600">
          Get notified when the price drops to this amount
        </p>
      </div>

      {(error || success) && (
        <div
          className={`rounded-lg border px-4 py-3 text-sm ${
            error
              ? 'border-red-500 bg-red-50 text-red-700'
              : 'border-[#10B981] bg-green-50 text-[#10B981]'
          }`}
        >
          {error || 'Product added successfully!'}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-[#10B981] px-4 py-2 text-sm font-medium text-white transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#10B981]/20 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? 'Adding...' : 'Add Product'}
      </button>
    </form>
  )
}

