import { Outlet } from 'react-router-dom'
import AdminSidebar from '../admin-sidebar'
import { useAuth } from '../../context/auth-context'
import { ActivateNotification } from '../activate-notification'

export function AdminLayout() {
  const { user } = useAuth()

  return (
    <div className="flex min-h-screen bg-background-light dark:bg-background-dark">
      <AdminSidebar name={user?.name} email={user?.email} />
      <main className="flex-1 flex flex-col overflow-x-hidden">
        <ActivateNotification />
        <Outlet />
      </main>
    </div>
  )
}
