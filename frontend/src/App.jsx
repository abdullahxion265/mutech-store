import { useCallback, useState } from 'react'
import Header from './components/Header'
import Hero from './components/Hero'
import TrustBar from './components/TrustBar'
import CategoryNav from './components/CategoryNav'
import ProductGrid from './components/ProductGrid'
import Footer from './components/Footer'
import Toast from './components/Toast'
import CartDrawer from './components/CartDrawer'
import ProductModal from './components/ProductModal'
import SellApplicationModal from './components/SellApplicationModal'
import AuthModal from './components/AuthModal'
import { useBookmarks } from './context/BookmarksContext'

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [sellModalOpen, setSellModalOpen] = useState(false)

  const { isBookmarked, toggleBookmark, authModalOpen, closeAuthModal } = useBookmarks()

  const scrollToShop = useCallback(() => {
    document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  // Used by entry points far from the grid (hero CTAs, footer, mobile menu) —
  // sets the filter and brings the grid into view.
  const selectCategoryAndScroll = useCallback(
    (id) => {
      setSelectedCategory(id)
      scrollToShop()
    },
    [scrollToShop]
  )

  return (
    <div id="top" className="min-h-screen bg-cobalt-50">
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onSelectCategory={selectCategoryAndScroll}
        onOpenSellModal={() => setSellModalOpen(true)}
      />

      <main>
        <Hero
          onShopNow={() => selectCategoryAndScroll('all')}
          onBrowsePreOwned={() => selectCategoryAndScroll('refurbished')}
        />
        <TrustBar />
        {/* Already sits right above the grid, so plain filtering here — no scroll needed. */}
        <CategoryNav selectedCategory={selectedCategory} onSelect={setSelectedCategory} />
        <ProductGrid
          selectedCategory={selectedCategory}
          searchQuery={searchQuery}
          onOpenProduct={setSelectedProduct}
        />
      </main>

      <Footer onSelectCategory={selectCategoryAndScroll} onOpenSellModal={() => setSellModalOpen(true)} />

      <Toast />
      <CartDrawer />

      <ProductModal
        device={selectedProduct}
        open={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        isBookmarked={selectedProduct ? isBookmarked(selectedProduct.id) : false}
        onToggleBookmark={() => selectedProduct && toggleBookmark(selectedProduct)}
      />

      <SellApplicationModal open={sellModalOpen} onClose={() => setSellModalOpen(false)} />

      <AuthModal open={authModalOpen} onClose={closeAuthModal} />
    </div>
  )
}
