import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { type Product } from '../lib/api'
import { useMarketplace } from '../context/marketplace-context'
import { ProductCard } from '../components/product-card'

const categories = [
  { id: 'cars', label: 'Cars', icon: 'car-front', description: 'Vehicles, spare parts, and accessories' },
  { id: 'bikes', label: 'Motorbikes', icon: 'bike', description: 'Scooters, bikes, and commuting gear' },
  { id: 'fashion', label: 'Fashion', icon: 'shirt', description: 'Style, clothing, shoes, and bags' },
  { id: 'property', label: 'Real Estate', icon: 'house', description: 'Homes, rentals, and land' },
  { id: 'audio', label: 'Audio & TV', icon: 'headphones', description: 'TVs, speakers, and entertainment' },
  { id: 'sports', label: 'Sports', icon: 'trophy', description: 'Fitness, outdoor, and sports gear' },
  { id: 'gaming', label: 'Gaming', icon: 'gamepad-2', description: 'Consoles, games, and accessories' },
  { id: 'home', label: 'Home', icon: 'sofa', description: 'Furniture, decor, and household items' },
]

const conditionOptions: Array<'all' | Product['condition']> = ['all', 'New', 'Like New', 'Good', 'Fair']

export function SearchPage() {
  const { products, favorites, toggleFavorite } = useMarketplace()
  const [query, setQuery] = useState('')
  const [selectedCondition, setSelectedCondition] = useState<'all' | Product['condition']>('all')
  const [selectedCategory, setSelectedCategory] = useState('all')

  const filteredProducts = useMemo(() => {
    const normalized = query.trim().toLowerCase()

    return products.filter((product) => {
      const matchesQuery =
        !normalized ||
        [product.title, product.brand, product.model, product.category, product.location, product.description]
          .join(' ')
          .toLowerCase()
          .includes(normalized)

      const matchesCondition = selectedCondition === 'all' || product.condition === selectedCondition
      const matchesCategory = selectedCategory === 'all' || product.category.toLowerCase() === selectedCategory

      return matchesQuery && matchesCondition && matchesCategory
    })
  }, [products, query, selectedCondition, selectedCategory])

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-10 lg:px-8">
      <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-slate-900/60 p-6 shadow-xl">
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-slate-300">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search for products, brands, locations..."
            className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
          />
        </div>

        <div className="flex flex-wrap gap-3">
          {conditionOptions.map((condition) => (
            <button
              key={condition}
              type="button"
              onClick={() => setSelectedCondition(condition)}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${selectedCondition === condition ? 'border-cyan-400 bg-cyan-400 text-slate-950' : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'}`}
            >
              {condition === 'all' ? 'Any condition' : condition}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${selectedCategory === 'all' ? 'border-cyan-400 bg-cyan-400 text-slate-950' : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'}`}
          >
            All categories
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => setSelectedCategory(category.label.toLowerCase())}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${selectedCategory === category.label.toLowerCase() ? 'border-cyan-400 bg-cyan-400 text-slate-950' : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'}`}
            >
              {category.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Search results</h2>
          <p className="mt-1 text-sm text-slate-400">Showing {filteredProducts.length} items</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {filteredProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            isFavorite={favorites.includes(product.id)}
            onFavoriteToggle={toggleFavorite}
          />
        ))}
      </div>
    </main>
  )
}
