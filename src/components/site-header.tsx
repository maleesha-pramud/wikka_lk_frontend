import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMarketplace } from '../context/marketplace-context'
import { AuthDialog } from './auth-dialog'
import { ProfilePopover } from './profile-popover'
import { useAuth } from '../context/auth-context'

export function SiteHeader() {
  const { cart } = useMarketplace()
  const { isLoggedIn, user } = useAuth()
  const userRole = user?.role || null
  
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const [searchQuery, setSearchQuery] = useState('')
  const [authDialogOpen, setAuthDialogOpen] = useState(false)
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')

  const openAuthDialog = (mode: 'login' | 'register') => {
    setAuthMode(mode)
    setAuthDialogOpen(true)
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white/95 px-4 py-4 shadow-sm backdrop-blur-md transition-all dark:border-gray-800 dark:bg-background-dark/95 md:px-6">
      <div className="mx-auto flex max-w-350 items-center justify-between gap-4 md:gap-6">
        <Link to="/" className="flex items-center gap-3 shrink-0">
          <div className="flex size-10 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-primary/20">
            <span className="material-symbols-outlined text-2xl font-bold">storefront</span>
          </div>
          <span className="text-xl font-bold tracking-tight text-primary dark:text-white whitespace-nowrap">
            Wikka.lk
          </span>
        </Link>

        <nav className="hidden md:flex flex-1 justify-center gap-10">
          <div className="relative w-full max-w-xl">
            <span className="material-symbols-outlined pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[22px] text-gray-400">
              search
            </span>
            <input
              type="text"
              placeholder="Search for products, categories, brands..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="h-11 w-full rounded-full border border-gray-200 bg-gray-50/50 pl-12 pr-4 text-sm text-text-main placeholder:text-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary dark:border-gray-700 dark:bg-gray-800/50 dark:text-white dark:focus:bg-gray-800 transition-all"
            />
          </div>
        </nav>

        <div className="hidden md:flex items-center gap-3 shrink-0">
          {userRole !== 'seller' && userRole !== 'admin' && (
            <Link
              to="/buyer/cart"
              className="relative flex size-11 items-center justify-center rounded-full transition-colors hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <span className="material-symbols-outlined text-[24px] text-text-main dark:text-white">
                shopping_cart
              </span>
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs font-bold text-white">
                  {itemCount > 9 ? '9+' : itemCount}
                </span>
              )}
            </Link>
          )}

          {!isLoggedIn ? (
            <>
              <button 
                onClick={() => openAuthDialog('login')}
                className="h-11 rounded-md border border-gray-200 bg-white px-6 text-sm font-semibold text-text-main transition-all hover:border-primary/20 hover:bg-primary/5 hover:text-primary dark:bg-background-dark dark:text-white"
              >
                Login
              </button>
              <button 
                onClick={() => openAuthDialog('register')}
                className="h-11 rounded-md border border-gray-200 bg-white px-6 text-sm font-semibold text-text-main transition-all hover:border-primary/20 hover:bg-primary/5 hover:text-primary dark:bg-background-dark dark:text-white"
              >
                Register
              </button>
            </>
          ) : (
            <div className="flex items-center gap-3">
              {userRole === 'admin' ? (
                <Link to="/admin" className="flex h-11 items-center justify-center gap-2 rounded-full bg-red-400 px-6 text-sm font-bold text-white shadow-lg shadow-primary/20 transition-all hover:-translate-y-px hover:bg-red-500 hover:shadow-primary/30 active:translate-y-px whitespace-nowrap">
                  <span className="material-symbols-outlined text-[20px]">add</span>
                  <span>Admin Dashboard</span>
                </Link>
              ) : userRole === 'seller' && (
                <Link to="/sell" className="flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-white shadow-lg shadow-primary/20 transition-all hover:-translate-y-px hover:bg-primary-hover hover:shadow-primary/30 active:translate-y-px whitespace-nowrap">
                  <span className="material-symbols-outlined text-[20px]">add</span>
                  <span>Sell Product</span>
                </Link>
              )}
              <ProfilePopover />
            </div>
          )}
        </div>

        <button
          className="md:hidden flex items-center justify-center size-10 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors shrink-0"
          aria-label="Toggle menu"
        >
          <span className="material-symbols-outlined text-[24px] text-text-main dark:text-white">menu</span>
        </button>
      </div>

      <AuthDialog 
        open={authDialogOpen} 
        onOpenChange={setAuthDialogOpen} 
        mode={authMode} 
        onModeChange={setAuthMode} 
      />
    </header>
  )
}
