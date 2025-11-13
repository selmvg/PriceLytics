'use client'

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

type PriceData = {
  id: string
  product_id: string
  price: number
  scraped_at: string
}

interface PriceChartProps {
  data: PriceData[]
}

export default function PriceChart({ data }: PriceChartProps) {
  const chartData = data.map((item) => ({
    date: new Date(item.scraped_at).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    }),
    price: item.price,
    fullDate: new Date(item.scraped_at).toISOString(),
  }))

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-lg">
          <p className="text-sm font-medium text-gray-600">
            {payload[0].payload.fullDate
              ? new Date(payload[0].payload.fullDate).toLocaleString()
              : ''}
          </p>
          <p className="mt-1 text-lg font-bold text-black">
            ₱{payload[0].value.toFixed(2)}
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="h-96 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            className="stroke-gray-200"
          />
          <XAxis
            dataKey="date"
            className="text-xs text-gray-600"
            tick={{ fill: '#6B7280' }}
          />
          <YAxis
            className="text-xs text-gray-600"
            tick={{ fill: '#6B7280' }}
            tickFormatter={(value) => `₱${value.toFixed(0)}`}
          />
          <Tooltip content={<CustomTooltip />} />
          <Line
            type="monotone"
            dataKey="price"
            stroke="#10B981"
            strokeWidth={2}
            dot={{ fill: '#10B981', r: 4 }}
            activeDot={{ r: 6, fill: '#10B981' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

