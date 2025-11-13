import { LucideIcon } from 'lucide-react'

interface StatCardProps {
  title: string
  value: string
  subtitle: string
  subtitleColor?: 'green' | 'orange' | 'blue'
  icon: LucideIcon
  iconBgColor: string
}

export default function StatCard({
  title,
  value,
  subtitle,
  subtitleColor = 'blue',
  icon: Icon,
  iconBgColor,
}: StatCardProps) {
  const subtitleColorClasses = {
    green: 'text-[#10B981]',
    orange: 'text-orange-500',
    blue: 'text-blue-500',
  }

  return (
    <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-200">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="mt-2 text-3xl font-bold text-black">{value}</p>
          <p className={`mt-1 text-sm font-medium ${subtitleColorClasses[subtitleColor]}`}>
            {subtitle}
          </p>
        </div>
        <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${iconBgColor}`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
    </div>
  )
}

