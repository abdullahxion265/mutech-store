import { categories } from '../data/categories'

export default function CategoryNav({ selectedCategory, onSelect }) {
  return (
    <nav
      aria-label="Product categories"
      className="sticky top-16 z-30 border-b border-slate-200/80 bg-white/95 shadow-[0_2px_10px_rgba(16,42,131,0.04)] backdrop-blur-md sm:top-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="scrollbar-hide flex items-center gap-2 overflow-x-auto py-3">
          {categories.map((category) => {
            const isActive = category.id === selectedCategory
            const Icon = category.icon

            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onSelect(category.id)}
                aria-pressed={isActive}
                className={`group flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-[13px] font-semibold tracking-[-0.01em] transition-all duration-150 ${
                  isActive
                    ? 'border-[#102A83] bg-[#102A83] text-white shadow-xs'
                    : 'border-slate-200 bg-slate-50/80 text-slate-700 hover:border-[#102A83]/30 hover:bg-white hover:text-[#102A83]'
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 transition-colors ${
                    isActive ? 'text-white' : 'text-slate-500 group-hover:text-[#102A83]'
                  }`}
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span>{category.label}</span>
              </button>
            )
          })}
        </div>
      </div>
    </nav>
  )
}