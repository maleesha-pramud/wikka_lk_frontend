import { Outlet } from 'react-router-dom'
import { SiteHeader } from '../site-header'

export function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-background-light text-text-main dark:bg-background-dark dark:text-white">
      <SiteHeader />
      <Outlet />
    </div>
  )
}
