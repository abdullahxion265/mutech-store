import { useEffect } from 'react'
import { X, MessageCircle, Store } from 'lucide-react'
import { categories } from '../data/categories'
import { BRAND } from '../lib/brand'
import { whatsappLinkGeneral } from '../lib/whatsapp'
import Logo from './Logo'

export default function MobileMenu({ open, onClose, selectedCategory, onSelectCategory, onOpenSellModal }) {
  useEffect(() => {
    if (!open) return

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  return (
    <div className={`fixed inset-0 z-50 lg:hidden ${open ? '' : 'pointer-events-none'}`}>
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`absolute inset-0 bg-cobalt-950/50 transition-opacity duration-300 ${
          open ? 'opacity-100' : 'opacity-0'
        }`}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        className={`absolute inset-y-0 left-0 flex w-[82%] max-w-xs flex-col bg-white shadow-2xl transition-transform duration-300 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <Logo size="sm" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-cobalt-700 transition hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Shop by category" className="flex-1 overflow-y-auto px-3 py-4">
          <p className="px-2 pb-2 text-[11px] font-semibold text-slate-400">
            Shop by category
          </p>
          <ul className="flex flex-col gap-0.5">
            {categories.map((category) => {
              const Icon = category.icon
              const isActive = category.id === selectedCategory
              return (
                <li key={category.id}>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(category.id)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition ${
                      isActive
                        ? 'bg-cobalt-900 text-white'
                        : 'text-cobalt-800 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="h-4 w-4" strokeWidth={2} />
                    {category.label}
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="border-t border-slate-100 px-5 py-4">
          <button
            type="button"
            onClick={onOpenSellModal}
            className="flex w-full items-center justify-center gap-2 rounded-md border border-cobalt-200 py-2.5 text-sm font-semibold text-cobalt-800 transition hover:border-cobalt-900 hover:bg-cobalt-900 hover:text-white"
          >
            <Store className="h-4 w-4" />
            Sell your device
          </button>
          <a
            href={whatsappLinkGeneral(`Hi ${BRAND.short}, I need some help.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex items-center justify-center gap-2 text-sm font-medium text-cobalt-700 transition hover:text-cobalt-900"
          >
            <MessageCircle className="h-4 w-4" />
            Need help? WhatsApp us
          </a>
        </div>
      </div>
    </div>
  )
}
