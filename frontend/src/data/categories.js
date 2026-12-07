import {
  LayoutGrid,
  Laptop,
  Cpu,
  Smartphone,
  TabletSmartphone,
  RefreshCw,
  Headphones,
} from 'lucide-react'

// "id" must match a product's `category` field, except 'all' and 'refurbished'
// which are handled as special cases in ProductGrid's filtering logic.
export const categories = [
  { id: 'all', label: 'All', icon: LayoutGrid },
  { id: 'laptops', label: 'Laptops', icon: Laptop },
  { id: 'macbooks', label: 'MacBooks', icon: Cpu },
  { id: 'iphones', label: 'iPhones', icon: Smartphone },
  { id: 'androids', label: 'Androids', icon: TabletSmartphone },
  { id: 'refurbished', label: 'Refurbished', icon: RefreshCw },
  { id: 'accessories', label: 'Accessories', icon: Headphones },
]

// Singular, display-ready name for a product's category (cards and the detail modal).
const SINGULAR = {
  macbooks: 'MacBook',
  laptops: 'Laptop',
  iphones: 'iPhone',
  androids: 'Android',
  accessories: 'Accessory',
}

export function categoryLabel(id) {
  return SINGULAR[id] ?? id
}
