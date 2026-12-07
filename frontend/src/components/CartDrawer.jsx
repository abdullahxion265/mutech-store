import { useEffect } from 'react'
import { X, Minus, Plus, Trash2, MessageCircle, ShoppingBag } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { whatsappLinkForCart } from '../lib/whatsapp'
import { formatPrice } from '../lib/format'

export default function CartDrawer() {
  const { items, drawerOpen, closeDrawer, removeItem, updateQty, clearCart } = useCart()

  useEffect(() => {
    if (!drawerOpen) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeDrawer()
    }
    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [drawerOpen, closeDrawer])

  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0)

  return (
    <div className={`fixed inset-0 z-50 ${drawerOpen ? '' : 'pointer-events-none'}`}>
      <div
        onClick={closeDrawer}
        aria-hidden="true"
        className={`absolute inset-0 bg-cobalt-950/50 transition-opacity duration-300 ${drawerOpen ? 'opacity-100' : 'opacity-0'}`}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Your cart"
        className={`absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col bg-white shadow-2xl transition-transform duration-300 ${
          drawerOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-lg font-extrabold text-ink">Your Cart</h2>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close cart"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-cobalt-700 transition hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <ShoppingBag className="h-8 w-8 text-slate-300" strokeWidth={1.5} />
            <p className="text-sm font-medium text-cobalt-700">Your cart is empty</p>
            <p className="text-xs text-slate-500">Add a device to start an enquiry</p>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto px-5 py-4">
              {items.map((item) => (
                <li key={item.id} className="flex items-start gap-3 border-b border-slate-100 py-4 first:pt-0">
                  <div className="flex-1">
                    <p className="line-clamp-2 text-sm font-bold text-ink">{item.name}</p>
                    <p className="mt-0.5 text-sm text-slate-500">{formatPrice(item.price)}</p>

                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, item.qty - 1)}
                        aria-label="Decrease quantity"
                        className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 text-cobalt-700 hover:bg-slate-50"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-4 text-center text-sm font-semibold text-ink">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.id, item.qty + 1)}
                        aria-label="Increase quantity"
                        className="flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 text-cobalt-700 hover:bg-slate-50"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={`Remove ${item.name}`}
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>

            <div className="border-t border-slate-100 px-5 py-4">
              <div className="mb-3 flex items-center justify-between text-sm">
                <span className="text-slate-500">Total</span>
                <span className="text-lg font-extrabold text-ink">{formatPrice(total)}</span>
              </div>
              <a
                href={whatsappLinkForCart(items)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-md bg-cobalt-800 py-3 text-sm font-bold text-white transition hover:bg-cobalt-900 active:scale-[0.98]"
              >
                <MessageCircle className="h-4 w-4" />
                Checkout on WhatsApp
              </a>
              <button
                type="button"
                onClick={clearCart}
                className="mt-2 w-full text-center text-xs font-medium text-slate-400 transition hover:text-slate-600"
              >
                Clear cart
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
