import { useLocation, Link } from 'react-router-dom'
import { useState } from 'react'

const sellerSidebarNavItems = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', href: '/dashboard' },
  { id: 'listings', label: 'My Listings', icon: 'list_alt', href: '/dashboard/listings' },
  { id: 'orders', label: 'Orders', icon: 'shopping_bag', href: '/dashboard/orders' },
  { id: 'sell', label: 'Sell New Product', icon: 'add_circle', href: '/sell' },
  { id: 'settings', label: 'Settings', icon: 'settings', href: '/dashboard/settings' },
]

export default function SellerSidebar({ name, email }: { name?: string | null; email?: string | null }) {
  const location = useLocation()
  const pathname = location.pathname
  const [isCollapsed, setIsCollapsed] = useState(false)

  const initials = name 
    ? name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
    : 'U'

  return (
    <>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden hidden" id="sidebar-overlay"></div>
      <aside className={`fixed left-0 top-0 z-50 h-screen bg-surface-light dark:bg-surface-dark border-r border-border-light/50 dark:border-border-dark transition-all duration-300 ${isCollapsed ? 'w-20' : 'w-64'} lg:sticky lg:top-0`}>
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between p-6 border-b border-border-light/50 dark:border-border-dark">
            {!isCollapsed && (
              <Link to="/" className="flex items-center gap-2">
                <div className="flex size-9 items-center justify-center rounded-full bg-primary text-white">
                  <span className="material-symbols-outlined text-xl">storefront</span>
                </div>
                <span className="text-xl font-bold tracking-tight text-text-main dark:text-white">Wikka.lk</span>
              </Link>
            )}
            <button onClick={() => setIsCollapsed(!isCollapsed)} className="hidden lg:flex items-center justify-center size-8 rounded-lg hover:bg-background-light dark:hover:bg-background-dark text-text-secondary transition-colors">
              <span className="material-symbols-outlined text-xl">{isCollapsed ? 'menu_open' : 'menu'}</span>
            </button>
          </div>
          <nav className="flex-1 overflow-y-auto p-4">
            <div className="space-y-1">
              {sellerSidebarNavItems.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link key={item.id} to={item.href} className={`group flex items-center gap-3 px-3 py-3 rounded-xl transition-all ${isActive ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'text-text-secondary hover:bg-background-light dark:hover:bg-background-dark hover:text-text-main dark:hover:text-white'}`} title={isCollapsed ? item.label : undefined}>
                    <span className="material-symbols-outlined text-2xl">{item.icon}</span>
                    {!isCollapsed && <span className="flex-1 font-semibold text-sm">{item.label}</span>}
                  </Link>
                )
              })}
            </div>
          </nav>
          <div className="p-4 border-t border-border-light/50 dark:border-border-dark">
            <div className={`flex items-center gap-3 p-3 rounded-xl bg-background-light dark:bg-background-dark ${isCollapsed ? 'justify-center' : ''}`}>
              <div className="size-10 rounded-full bg-primary text-white flex items-center justify-center font-bold shrink-0">{initials}</div>
              {!isCollapsed && (
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-text-main dark:text-white truncate">{name ?? 'User'}</p>
                  <p className="text-xs text-text-secondary truncate">{email}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
