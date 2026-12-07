import { useState } from 'react'
import { Menu, Search, ShoppingCart, ArrowUpRight, X } from 'lucide-react'
import { useCart } from '../context/CartContext'
import MobileMenu from './MobileMenu'
import Logo from './Logo'

function SearchInput({ value, onChange, autoFocus = false }) {
  return (
    <div className="relative flex items-center">
      <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-slate-400" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoFocus={autoFocus}
        placeholder="Search laptops, MacBooks, iPhones"
        aria-label="Search devices"
        className="h-10 w-full rounded-lg border border-slate-200 bg-[#F6F8FC] pl-10 pr-12 text-sm text-slate-900 placeholder:text-slate-400 transition outline-none focus:border-[#102A83] focus:bg-white focus:ring-2 focus:ring-[#102A83]/15"
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2.5 rounded p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      ) : (
        <span className="pointer-events-none absolute right-3 hidden rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-400 sm:inline-block">
          SEARCH
        </span>
      )}
    </div>
  )
}

export default function Header({ searchQuery, onSearchChange, selectedCategory, onSelectCategory, onOpenSellModal }) {
  const { totalCount, openDrawer } = useCart()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:h-20 sm:gap-5 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-[#102A83] transition hover:bg-slate-50 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <a href="#top" aria-label="Mutech Store, back to top" className="shrink-0">
            <Logo size="md" />
          </a>

          <div className="hidden h-6 w-px bg-slate-200 lg:block" aria-hidden="true" />

          <div className="hidden max-w-lg flex-1 md:block">
            <SearchInput value={searchQuery} onChange={onSearchChange} />
          </div>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileSearchOpen((v) => !v)}
              aria-label="Toggle search"
              aria-expanded={mobileSearchOpen}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-[#102A83] transition hover:bg-slate-50 md:hidden"
            >
              <Search className="h-4.5 w-4.5" />
            </button>

            <button
              type="button"
              onClick={onOpenSellModal}
              className="hidden shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-[13px] font-bold text-slate-800 shadow-2xs transition hover:border-[#102A83] hover:text-[#102A83] lg:inline-flex"
            >
              <span>Sell your device</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#102A83]" strokeWidth={2.25} />
            </button>

            <div className="hidden h-6 w-px bg-slate-200 lg:block" aria-hidden="true" />

            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Cart, ${totalCount} item${totalCount === 1 ? '' : 's'}`}
              className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-[#102A83] transition hover:border-[#102A83] hover:bg-[#102A83] hover:text-white"
            >
              <ShoppingCart className="h-4.5 w-4.5" strokeWidth={2} />
              {totalCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#102A83] px-1 text-[10px] font-extrabold text-white ring-2 ring-white tabular-nums">
                  {totalCount > 99 ? '99+' : totalCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {mobileSearchOpen && (
          <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-3 md:hidden">
            <SearchInput value={searchQuery} onChange={onSearchChange} autoFocus />
          </div>
        )}
      </header>

      <MobileMenu
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        selectedCategory={selectedCategory}
        onSelectCategory={(id) => {
          onSelectCategory(id)
          setMobileMenuOpen(false)
        }}
        onOpenSellModal={() => {
          setMobileMenuOpen(false)
          onOpenSellModal()
        }}
      />
    </>
  )
}