import { Laptop, Smartphone, Headphones } from 'lucide-react'

const ICON_BY_CATEGORY = {
  laptops: Laptop,
  macbooks: Laptop,
  iphones: Smartphone,
  androids: Smartphone,
  accessories: Headphones,
}

// Shown until a listing has photos. A flat tinted block with a short trace and node
// in the corner, the same detail the logo uses.
export default function ProductImagePlaceholder({ category, name, className = '' }) {
  const Icon = ICON_BY_CATEGORY[category] ?? Laptop

  return (
    <div
      role="img"
      aria-label={`${name}, photo not added yet`}
      className={`relative flex items-center justify-center overflow-hidden bg-cobalt-100 ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 120 80"
        fill="none"
        className="absolute bottom-0 right-0 w-1/2 max-w-[200px] text-cobalt-300"
      >
        <path d="M120 62H84L72 74H40" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        <path d="M120 40H96" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        <circle cx="34" cy="74" r="4.5" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        <circle cx="90" cy="40" r="4.5" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <Icon className="relative h-12 w-12 text-cobalt-600/70 sm:h-14 sm:w-14" strokeWidth={1.25} />
    </div>
  )
}
