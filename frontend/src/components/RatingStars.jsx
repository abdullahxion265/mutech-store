import { Star } from 'lucide-react'

export default function RatingStars({ rating, reviews, className = '' }) {
  const filled = Math.round(rating)

  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      <div className="flex items-center" aria-hidden="true">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={`h-3.5 w-3.5 ${i < filled ? 'fill-cobalt-700 text-cobalt-700' : 'fill-slate-200 text-slate-200'}`}
          />
        ))}
      </div>
      <span className="sr-only">{rating} out of 5 stars</span>
      {reviews != null && <span className="text-xs text-slate-500">({reviews})</span>}
    </div>
  )
}
