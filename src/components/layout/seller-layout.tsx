import { Outlet } from 'react-router-dom'
import SellerSidebar from '../seller-sidebar'
import { useAuth } from '../../context/auth-context'
import { ActivateNotification } from '../activate-notification'

export function SellerLayout() {
  const { user } = useAuth()

  return (
    <div className="flex min-h-screen bg-background-light dark:bg-background-dark text-text-main dark:text-white">
      <SellerSidebar name={user?.name} email={user?.email} />
      <main className="flex-1 flex flex-col overflow-x-hidden">
        <ActivateNotification />
        <Outlet />
      </main>
    </div>
  )
}
