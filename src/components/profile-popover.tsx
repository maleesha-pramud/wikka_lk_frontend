import * as React from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/auth-context'

export function ProfilePopover() {
  const { user, logout } = useAuth()
  const userRole = user?.role || null
  const [open, setOpen] = React.useState(false)

  const getMenuItems = () => {
    switch (userRole) {
      case 'admin':
        return [
          { label: 'Admin Dashboard', icon: 'dashboard', href: '/admin' },
          { label: 'My Profile', icon: 'person', href: '/admin/settings' },
        ]
      case 'seller':
        return [
          { label: 'Seller Dashboard', icon: 'dashboard', href: '/dashboard' },
          { label: 'My Profile', icon: 'person', href: '/dashboard/settings' },
          { label: 'My Listings', icon: 'list_alt', href: '/dashboard/listings' },
          { label: 'My Orders', icon: 'shopping_bag', href: '/dashboard/orders' },
        ]
      case 'buyer':
      default:
        return [
          { label: 'My Profile', icon: 'person', href: '/buyer/settings' },
          { label: 'My Dashboard', icon: 'dashboard', href: '/buyer' },
          { label: 'My Orders', icon: 'shopping_bag', href: '/buyer/orders' },
          { label: 'My Favorites', icon: 'favorite', href: '/buyer/favorites' },
        ]
    }
  }

  const menuItems = getMenuItems()

  return (
    <div className="relative">
      <button 
        onClick={() => setOpen(!open)}
        className="size-11 cursor-pointer overflow-hidden rounded-full border-2 border-white ring-1 ring-gray-100 dark:border-gray-700 dark:ring-gray-800 shrink-0 hover:ring-primary/30 transition-all"
      >
        <img
          className="h-full w-full object-cover"
          alt="User profile"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuDRpYHOqajivS0wCP-hE2yyA9nuZAtcKMiHDkE2Y2qBhN7I2ApLzUpEuPe0YP1DpVDLBJgu2IARzqZG1P0za8P47_m_34YvDQMq9bj4UQk-5JYTjNJvR3AZ9DJjwk_NojD-qfppMHYFmfdNtlELnJxI1XZisxV6kr2Zl8IXDZA7ee3hWH312hfCMB1FD6fYmBvCJbvJhzwOx0cwIUbTBCln5w_mAzv0kJw8WkG0z26kziDydAPLi-gnokEM9AAp1BFcW7V3TOuDA1A"
        />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-surface-dark rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 py-2 z-50 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700 mb-1">
              <p className="text-sm font-semibold text-text-main dark:text-white truncate">{user?.name || 'User'}</p>
              <p className="text-xs text-text-secondary dark:text-gray-400 truncate">{user?.email}</p>
            </div>
            
            {menuItems.map((item) => (
              <Link
                  key={item.label}
                  to={item.href || '#'}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm text-text-main dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <span className="material-symbols-outlined text-[20px] text-gray-400">{item.icon}</span>
                  {item.label}
                </Link>
            ))}

            <div className="h-px bg-gray-100 dark:bg-gray-700 my-1" />
            <button
              onClick={() => {
                logout()
                setOpen(false)
              }}
              className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors text-left"
            >
              <span className="material-symbols-outlined text-[20px]">logout</span>
              Logout
            </button>
          </div>
        </>
      )}
    </div>
  )
}
