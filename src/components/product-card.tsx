import { useNavigate } from 'react-router-dom'
import type { Product } from '../lib/api'

interface ProductCardProps {
  product: Product
  isFavorite: boolean
  onFavoriteToggle: (productId: string) => void
}

function currency(amount: number) {
  return new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 0 }).format(amount)
}

export function ProductCard({ product, isFavorite, onFavoriteToggle }: ProductCardProps) {
  const navigate = useNavigate()

  return (
    <article
      className="group relative flex cursor-pointer flex-col gap-3 rounded-2xl bg-white p-2.5 shadow-soft transition-all hover:shadow-hover dark:bg-surface-dark"
      onClick={() => navigate(`/product/${product.id}`)}
    >
      <div className="block overflow-hidden rounded-xl">
        <div className="relative aspect-4/3 w-full overflow-hidden rounded-xl bg-gray-100">
          <img src={product.image} alt={product.alt} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              onFavoriteToggle(product.id)
            }}
            className={`absolute right-2 top-2 flex size-8 items-center justify-center rounded-full bg-white shadow-sm transition-colors dark:bg-background-dark/80 ${isFavorite ? 'text-red-500' : 'text-gray-400 hover:text-red-500'}`}
          >
            <span className={`material-symbols-outlined text-[20px] ${isFavorite ? 'filled-icon' : ''}`}>
              favorite
            </span>
          </button>
          {product.condition && (
            <span className="absolute bottom-2 left-2 rounded-md bg-white/90 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-text-main shadow-sm backdrop-blur-sm dark:bg-black/80 dark:text-white">
              {product.condition}
            </span>
          )}
        </div>
      </div>

      <div className="px-1 pb-2">
        <div className="mb-1 flex items-baseline justify-between">
          <span className="text-lg font-bold text-text-main dark:text-white">{currency(product.price)}</span>
        </div>
        <h3 className="line-clamp-2 text-sm font-medium text-text-main dark:text-gray-200">{product.title}</h3>
        <div className="mt-2 flex items-center gap-1 text-xs font-medium text-gray-400">
          <span className="material-symbols-outlined text-[14px]">location_on</span>
          <span>
            {product.location} · {product.distance}
          </span>
        </div>
      </div>
    </article>
  )
}
