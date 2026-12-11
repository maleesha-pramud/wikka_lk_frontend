import { Outlet, Navigate } from 'react-router-dom'
import { useAuth } from '../../context/auth-context'
import BuyerSidebar from '../buyer-sidebar'
import { SiteHeader } from '../site-header'
import { ActivateNotification } from '../activate-notification'

export function DynamicRoleLayout() {
  const { user, isLoggedIn } = useAuth()

  if (!isLoggedIn) {
    return (
      <div className="flex min-h-screen flex-col bg-background-light text-text-main dark:bg-background-dark dark:text-white">
        <SiteHeader />
        <Outlet />
      </div>
    )
  }

  if (isLoggedIn && user?.role === 'seller') {
    return <Navigate to="/dashboard" replace />
  }

  if (isLoggedIn && user?.role === 'admin') {
    return <Navigate to="/admin" replace />
  }

  const renderSidebar = () => {
    switch (user?.role) {
      case 'buyer':
      default:
        return <BuyerSidebar name={user?.name} email={user?.email} />
    }
  }

  return (
    <div className="flex min-h-screen bg-background-light dark:bg-background-dark text-text-main dark:text-white">
      {renderSidebar()}
      <main className="flex-1 flex flex-col overflow-x-hidden">
        <ActivateNotification />
        <Outlet />
      </main>
    </div>
  )
}
