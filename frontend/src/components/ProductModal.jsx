import { useState } from 'react'
import { ChevronLeft, ChevronRight, MapPin, MessageCircle, Plus, Heart } from 'lucide-react'
import Modal from './Modal'
import ProductImagePlaceholder from './ProductImagePlaceholder'
import ConditionBadge from './ConditionBadge'
import RatingStars from './RatingStars'
import { useCart } from '../context/CartContext'
import { whatsappLinkForDevice } from '../lib/whatsapp'
import { categoryLabel } from '../data/categories'
import { formatPrice } from '../lib/format'

export default function ProductModal({ device, open, onClose, isBookmarked, onToggleBookmark }) {
  const { addItem } = useCart()
  const [activePhoto, setActivePhoto] = useState(0)

  if (!device) return null

  const photos = device.photos ?? []
  const hasPhotos = photos.length > 0
  const hasDeal = Boolean(device.originalPrice)

  const goTo = (i) => setActivePhoto((i + photos.length) % photos.length)

  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-3xl" ariaLabel={`${device.name} details`}>
      <div className="grid gap-0 sm:grid-cols-2">
        {/* Gallery */}
        <div className="relative bg-slate-50">
          {hasPhotos ? (
            <img
              src={photos[activePhoto].url}
              alt={`${device.name} — photo ${activePhoto + 1}`}
              className="aspect-square w-full object-cover sm:aspect-auto sm:h-full"
            />
          ) : (
            <ProductImagePlaceholder category={device.category} name={device.name} className="aspect-square w-full sm:aspect-auto sm:h-full" />
          )}

          <ConditionBadge condition={device.condition} className="absolute left-4 top-4" />

          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => goTo(activePhoto - 1)}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md bg-white/90 text-cobalt-800 shadow-sm hover:bg-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => goTo(activePhoto + 1)}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md bg-white/90 text-cobalt-800 shadow-sm hover:bg-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
                {photos.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActivePhoto(i)}
                    aria-label={`Show photo ${i + 1}`}
                    className={`h-1.5 rounded-full transition-all ${i === activePhoto ? 'w-5 bg-white' : 'w-1.5 bg-white/60'}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col p-6 sm:p-7">
          <p className="text-xs font-medium text-slate-500">
            {categoryLabel(device.category)}
          </p>
          <h2 className="mt-1 pr-8 text-xl font-extrabold leading-snug text-ink">{device.name}</h2>

          <div className="mt-2">
            <RatingStars rating={device.rating} reviews={device.reviews} />
          </div>

          <div className="mt-3 flex items-center gap-1.5 text-sm text-slate-500">
            <MapPin className="h-3.5 w-3.5" />
            {device.location}
          </div>

          {device.specs?.length > 0 && (
            <ul className="mt-4 flex flex-col gap-1.5 border-t border-slate-100 pt-4 text-sm text-slate-700">
              {device.specs.map((spec) => (
                <li key={spec} className="flex items-center gap-2">
                  <span className="h-1 w-1 shrink-0 rounded-full bg-cobalt-300" />
                  {spec}
                </li>
              ))}
            </ul>
          )}

          {device.description && (
            <p className="mt-4 border-t border-slate-100 pt-4 text-sm leading-relaxed text-slate-600">
              {device.description}
            </p>
          )}

          <div className="mt-5 flex items-end justify-between border-t border-slate-100 pt-5">
            <div className="flex flex-col">
              {hasDeal && (
                <span className="text-sm text-slate-400 line-through">
                  {formatPrice(device.originalPrice)}
                </span>
              )}
              <span className="text-2xl font-extrabold text-ink">
                {formatPrice(device.price)}
              </span>
            </div>

            <button
              type="button"
              onClick={onToggleBookmark}
              aria-pressed={isBookmarked}
              aria-label={isBookmarked ? 'Remove from wishlist' : 'Add to wishlist'}
              className="flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 text-cobalt-700 transition hover:bg-slate-50"
            >
              <Heart className={`h-4.5 w-4.5 ${isBookmarked ? 'fill-cobalt-800 text-cobalt-800' : ''}`} />
            </button>
          </div>

          {/* The choice: queue it in cart, or go straight to WhatsApp about this one item */}
          <div className="mt-4 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => addItem(device)}
              className="flex items-center justify-center gap-2 rounded-md bg-cobalt-800 py-3 text-sm font-bold text-white transition hover:bg-cobalt-900 active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} />
              Add to cart
            </button>
            <a
              href={whatsappLinkForDevice(device)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-md border border-cobalt-200 py-3 text-sm font-bold text-ink transition hover:bg-cobalt-50"
            >
              <MessageCircle className="h-4 w-4" />
              Ask about this item on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </Modal>
  )
}
