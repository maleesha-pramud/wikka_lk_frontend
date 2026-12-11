import { useAuth } from '../context/auth-context'
import { APP_STATUS } from '../lib/constants'

export function ActivateNotification() {
  const { user } = useAuth()
  
  if (!user || user.status_id !== APP_STATUS.PENDING) return null

  return (
    <div className="bg-yellow-500 text-yellow-950 px-4 py-3 flex items-center justify-center gap-3 text-sm font-bold shadow-sm relative z-40">
      <span className="material-symbols-outlined text-[20px]">warning</span>
      <span>Your account is currently pending activation. Please check your email for the activation link.</span>
    </div>
  )
}
