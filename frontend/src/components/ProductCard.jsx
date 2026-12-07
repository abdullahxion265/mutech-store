import { Heart, Plus, MapPin } from 'lucide-react'
import ProductImagePlaceholder from './ProductImagePlaceholder'
import ConditionBadge from './ConditionBadge'
import RatingStars from './RatingStars'
import { useCart } from '../context/CartContext'
import { useBookmarks } from '../context/BookmarksContext'
import { categoryLabel } from '../data/categories'
import { formatPrice } from '../lib/format'

export default function ProductCard({ product, onOpen }) {
  const { addItem } = useCart()
  const { isBookmarked, toggleBookmark } = useBookmarks()
  const hasDeal = Boolean(product.originalPrice)
  const bookmarked = isBookmarked(product.id)
  const photo = product.photos?.[0]

  return (
    <article
      onClick={() => onOpen(product)}
      className="group flex cursor-pointer flex-col rounded-2xl border border-slate-200 bg-white p-2.5 transition-all duration-200 hover:border-[#102A83] hover:shadow-md"
    >
      {/* Inset Rounded Image Frame */}
      <div className="relative overflow-hidden rounded-xl bg-slate-100">
        {photo ? (
          <img
            src={photo.url}
            alt={product.name}
            className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <ProductImagePlaceholder
            category={product.category}
            name={product.name}
            className="aspect-[4/3] w-full transition-transform duration-300 group-hover:scale-[1.03]"
          />
        )}

        <ConditionBadge condition={product.condition} className="absolute left-2.5 top-2.5" />

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            toggleBookmark(product)
          }}
          aria-pressed={bookmarked}
          aria-label={bookmarked ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-lg bg-white/95 text-slate-700 shadow-xs transition hover:text-[#102A83]"
        >
          <Heart className={`h-4 w-4 ${bookmarked ? 'fill-[#102A83] text-[#102A83]' : ''}`} />
        </button>

        {hasDeal && (
          <span className="absolute bottom-2.5 left-2.5 rounded-md bg-slate-900/90 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
            Save {formatPrice(product.originalPrice - product.price)}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col px-2 pt-3.5 pb-1.5">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span className="font-semibold text-slate-500">{categoryLabel(product.category)}</span>
          <RatingStars rating={product.rating} reviews={product.reviews} />
        </div>

        <h3 className="mt-1.5 line-clamp-2 text-[15px] font-bold leading-snug text-slate-900">
          {product.name}
        </h3>

        <p className="mt-1 line-clamp-1 text-xs text-slate-500">
          {product.specs.join(' • ')}
        </p>

        {product.location && (
          <div className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
            <MapPin className="h-3 w-3 shrink-0 text-[#102A83]" />
            <span>{product.location.split(',')[0]}</span>
          </div>
        )}

        {/* Bottom Bar */}
        <div className="mt-auto pt-3">
          <div className="flex items-center justify-between border-t border-slate-100 pt-3">
            <div className="flex flex-col">
              {hasDeal && (
                <span className="text-[11px] text-slate-400 line-through">
                  {formatPrice(product.originalPrice)}
                </span>
              )}
              <span className="text-[17px] font-extrabold text-slate-900 tabular-nums">
                {formatPrice(product.price)}
              </span>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                addItem(product)
              }}
              aria-label={`Add ${product.name} to cart`}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#102A83]/20 bg-[#102A83]/5 text-[#102A83] transition-all group-hover:border-[#102A83] group-hover:bg-[#102A83] group-hover:text-white active:scale-95"
            >
              <Plus className="h-4.5 w-4.5" strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}