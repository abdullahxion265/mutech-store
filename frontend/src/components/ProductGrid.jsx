import { useEffect, useState } from 'react'
import { PackageSearch, CircleAlert, Loader2 } from 'lucide-react'
import ProductCard from './ProductCard'
import { categories } from '../data/categories'
import { useDevices } from '../hooks/useDevices'

const PAGE_SIZE = 8

export default function ProductGrid({ selectedCategory, searchQuery, onOpenProduct }) {
  const { devices, loading, error } = useDevices({ category: selectedCategory, search: searchQuery })
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  useEffect(() => {
    setVisibleCount(PAGE_SIZE)
  }, [selectedCategory, searchQuery])

  const visibleProducts = devices.slice(0, visibleCount)
  const categoryLabel = categories.find((c) => c.id === selectedCategory)?.label ?? 'All'

  return (
    <section id="shop" className="mx-auto max-w-7xl scroll-mt-40 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mb-8 flex flex-col gap-1 sm:mb-10">
        <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          {selectedCategory === 'all' ? 'All devices' : categoryLabel}
        </h2>
        {!loading && !error && (
          <p className="text-sm text-slate-500">
            {devices.length} {devices.length === 1 ? 'device' : 'devices'} available
          </p>
        )}
      </div>

      {loading ? (
        <div className="flex flex-col items-center gap-3 py-24 text-center">
          <Loader2 className="h-6 w-6 animate-spin text-cobalt-400" />
          <p className="text-sm text-slate-500">Loading devices...</p>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-red-200 bg-red-50/50 py-16 text-center">
          <CircleAlert className="h-8 w-8 text-red-300" strokeWidth={1.5} />
          <p className="text-sm font-medium text-red-700">Couldn't load devices</p>
          <p className="max-w-[36ch] text-xs text-red-500">{error} — make sure the API server is running.</p>
        </div>
      ) : visibleProducts.length > 0 ? (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} onOpen={onOpenProduct} />
            ))}
          </div>

          {visibleCount < devices.length && (
            <div className="mt-10 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                className="rounded-md border border-cobalt-800 bg-white px-6 py-2.5 text-sm font-semibold text-cobalt-800 transition hover:bg-cobalt-800 hover:text-white"
              >
                Load more
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-slate-300 py-16 text-center">
          <PackageSearch className="h-8 w-8 text-slate-300" strokeWidth={1.5} />
          <p className="text-sm font-medium text-slate-700">No devices match your search</p>
          <p className="text-xs text-slate-500">Try a different category or search term</p>
        </div>
      )}
    </section>
  )
}
