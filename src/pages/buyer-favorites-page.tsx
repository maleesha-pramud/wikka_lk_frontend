import { useMarketplace } from '../context/marketplace-context'
import { ProductCard } from '../components/product-card'

export function BuyerFavoritesPage() {
  const { products, favorites, toggleFavorite } = useMarketplace()

  // Filter products that are in the user's favorites list
  const favoriteProducts = products.filter(product => favorites.includes(product.id))

  return (
    <div className="w-full">
      <div className="border-b border-border-light/50 dark:border-border-dark bg-surface-light dark:bg-surface-dark">
        <div className="px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-extrabold text-text-main dark:text-white tracking-tight">
            My Favorites
          </h1>
          <p className="text-text-secondary dark:text-gray-400 mt-1">Items you've saved for later</p>
        </div>
      </div>

      <div className="px-6 lg:px-8 py-8">
        {favoriteProducts.length === 0 ? (
          <div className="bg-white dark:bg-surface-dark rounded-2xl p-12 text-center border border-border-light/50 dark:border-border-dark shadow-sm">
            <span className="material-symbols-outlined text-6xl text-gray-200 dark:text-gray-700 mb-4 block">favorite</span>
            <h2 className="text-xl font-bold dark:text-white mb-2">No Favorites Yet</h2>
            <p className="text-text-secondary">Click the heart icon on products you like to save them here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {favoriteProducts.map((product) => (
              <ProductCard 
                key={product.id} 
                product={product} 
                isFavorite={true}
                onFavoriteToggle={() => toggleFavorite(product.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
