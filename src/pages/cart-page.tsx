import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react'
import { useMarketplace } from '../context/marketplace-context'
import { useAuth } from '../context/auth-context'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

function currency(amount: number) {
  return new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 0 }).format(amount)
}

export function CartPage() {
  const navigate = useNavigate()
  const { cart, removeFromCart, updateCartQuantity } = useMarketplace()
  const { isLoggedIn } = useAuth()

  const summary = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
    return { subtotal, total: subtotal }
  }, [cart])

  if (cart.length === 0) {
    return (
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-6 px-4 py-20 text-center">
        <div className="flex size-24 items-center justify-center rounded-full bg-primary/10 text-primary mb-2">
          <ShoppingBag className="size-10" />
        </div>
        <h1 className="text-3xl font-extrabold text-text-main dark:text-white">Your cart is empty</h1>
        <p className="text-text-secondary dark:text-gray-400 max-w-sm">Looks like you haven't added anything to your cart yet. Let's fix that!</p>
        <Button
          onClick={() => navigate('/')}
          className="mt-2 rounded-xl bg-primary px-8 h-12 text-base font-bold text-white shadow-lg hover:bg-primary-hover hover:-translate-y-0.5 transition-all"
        >
          Browse listings
        </Button>
      </main>
    )
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-8 lg:px-8">
      <h1 className="text-3xl sm:text-4xl font-extrabold text-text-main dark:text-white tracking-tight">Shopping Cart</h1>

      <div className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-4">
          {cart.map((item) => (
            <div key={item.productId} className="flex flex-col sm:flex-row gap-4 rounded-3xl border border-border-light dark:border-border-dark bg-white dark:bg-surface-dark p-4 shadow-sm transition-shadow hover:shadow-md">
              <div className="aspect-square sm:aspect-auto sm:h-32 sm:w-32 shrink-0 overflow-hidden rounded-2xl bg-gray-100 dark:bg-background-dark border border-border-light/50 dark:border-border-dark">
                {item.image ? (
                  <img src={item.image} alt={item.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-4xl opacity-20">📦</div>
                )}
              </div>
              
              <div className="flex flex-1 flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-text-main dark:text-white line-clamp-2">{item.title}</h3>
                    <p className="text-xs sm:text-sm font-medium text-text-secondary mt-1">
                      {item.location} <span className="mx-1.5">•</span> {item.condition}
                    </p>
                  </div>
                  <span className="text-lg sm:text-xl font-black text-primary whitespace-nowrap">{currency(item.price * item.quantity)}</span>
                </div>
                
                <div className="flex items-center justify-between border-t border-border-light dark:border-border-dark pt-4 sm:border-0 sm:pt-0">
                  <div className="flex items-center gap-3 rounded-full border border-border-light dark:border-border-dark bg-gray-50 dark:bg-background-dark px-2 py-1">
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(item.productId, item.quantity - 1)}
                      className="inline-flex size-8 items-center justify-center rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 text-text-main dark:text-white transition-colors"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-4 text-center text-sm font-bold text-text-main dark:text-white">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(item.productId, item.quantity + 1)}
                      className="inline-flex size-8 items-center justify-center rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 text-text-main dark:text-white transition-colors"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.productId)}
                    className="flex items-center gap-1.5 text-sm font-bold text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 px-3 py-1.5 rounded-xl transition-colors"
                  >
                    <Trash2 className="size-4" /> <span className="hidden sm:inline">Remove</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="h-fit rounded-3xl border border-border-light dark:border-border-dark bg-white dark:bg-surface-dark p-6 sm:p-8 shadow-sm">
          <h2 className="text-xl font-extrabold text-text-main dark:text-white border-b border-border-light dark:border-border-dark pb-4">Order Summary</h2>
          <div className="mt-6 space-y-4 text-sm font-medium text-text-secondary dark:text-gray-300">
            <div className="flex items-center justify-between">
              <span>Subtotal</span>
              <span className="text-text-main dark:text-white">{currency(summary.subtotal)}</span>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-border-light dark:border-border-dark pt-6 text-lg font-black text-text-main dark:text-white">
              <span>Total</span>
              <span className="text-primary text-2xl">{currency(summary.total)}</span>
            </div>
          </div>
          <Button
            onClick={() => {
              if (!isLoggedIn) {
                toast.error('Please log in to proceed to checkout')
              } else {
                navigate('/buyer/checkout')
              }
            }}
            className="mt-8 w-full rounded-2xl bg-primary h-14 text-base font-bold text-white shadow-lg hover:bg-primary-hover hover:-translate-y-0.5 hover:shadow-xl transition-all"
          >
            Proceed to Checkout
          </Button>
          <p className="mt-4 text-center text-xs text-text-secondary">
            Secure checkout powered by Wikka.LK
          </p>
        </div>
      </div>
    </main>
  )
}
