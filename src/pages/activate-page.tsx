import { useEffect, useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuth } from '@/context/auth-context'
import { apiFetch } from '@/lib/api'

export function ActivatePage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { checkSession } = useAuth()
  const [isActivating, setIsActivating] = useState(true)
  const [showSuccess, setShowSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [countdown, setCountdown] = useState(5)

  const email = searchParams.get('email')
  const code = searchParams.get('code')

  useEffect(() => {
    if (!email || !code) {
      setError('Invalid activation link. Missing email or code.')
      setIsActivating(false)
      return
    }

    const activateAccount = async () => {
      try {
        const result = await apiFetch<any>('/user/activate', {
          method: 'POST',
          body: JSON.stringify({ email, verificationCode: code }),
        })
        
        if (result.status) {
          await checkSession()
          setShowSuccess(true)
        } else {
          setError(result.message || 'Activation failed. The link might be expired or invalid.')
          toast.error(result.message || 'Activation failed')
        }
      } catch (err) {
        console.error('Error activating:', err)
        setError('A network error occurred while trying to activate your account.')
        toast.error('Network error during activation')
      } finally {
        setIsActivating(false)
      }
    }

    activateAccount()
  }, [email, code, checkSession])

  useEffect(() => {
    if (!isActivating) {
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer)
            navigate('/')
            return 0
          }
          return prev - 1
        })
      }, 1000)
      return () => clearInterval(timer)
    }
  }, [isActivating, navigate])

  return (
    <div className="flex items-center justify-center min-h-[60vh] p-4">
      {isActivating ? (
        <div className="text-center space-y-4">
          <span className="material-symbols-outlined animate-spin text-5xl text-primary block mx-auto">progress_activity</span>
          <h2 className="text-2xl font-bold dark:text-white">Activating Account...</h2>
          <p className="text-text-secondary">Please wait while we verify your activation code.</p>
        </div>
      ) : error ? (
        <div className="text-center w-full max-w-md bg-white dark:bg-surface-dark p-8 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-xl">
          <span className="material-symbols-outlined text-6xl text-red-500 mb-4 block mx-auto">error</span>
          <h2 className="text-2xl font-bold dark:text-white mb-2">Activation Failed</h2>
          <p className="text-text-secondary dark:text-gray-400 mb-6">
            {error}
            <br/><br/>
            Redirecting to home page in <span className="font-bold text-text-main dark:text-white">{countdown}</span> seconds...
          </p>
          <button 
            onClick={() => navigate('/')}
            className="w-full h-12 bg-primary hover:bg-primary-hover text-white font-bold rounded-xl shadow-lg transition-all"
          >
            Go to Home Now
          </button>
        </div>
      ) : showSuccess ? (
        <div className="text-center w-full max-w-md bg-white dark:bg-surface-dark p-8 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-xl">
          <div className="flex h-20 w-20 items-center justify-center mx-auto mb-4">
            <svg className="ft-green-tick" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="80" height="80">
              <style>{`
                @keyframes grow {
                  60% { transform: scale(.8); stroke-width: 4px; fill-opacity: 0; }
                  100% { transform: scale(.9); stroke-width: 8px; fill-opacity: 1; fill: #13C1AC; }
                }
                @keyframes draw {
                  0% { stroke-opacity: 1; stroke-dashoffset: 30px; }
                  100% { stroke-opacity: 1; stroke-dashoffset: 0; }
                }
                .circle {
                  fill: #13C1AC;
                  fill-opacity: 0;
                  stroke: #13C1AC;
                  stroke-width: 16px;
                  transform-origin: center;
                  transform: scale(0);
                  animation: grow 1s cubic-bezier(.25, .25, .25, 1.25) forwards;
                }
                .tick {
                  fill: none;
                  stroke: #FFF;
                  stroke-width: 6;
                  stroke-linecap: round;
                  stroke-linejoin: round;
                  stroke-miterlimit: 10;
                  stroke-opacity: 0;
                  stroke-dasharray: 30px;
                  stroke-dashoffset: 30px;
                  animation: draw .5s cubic-bezier(.25, .25, .25, 1) forwards;
                  animation-delay: .6s;
                }
              `}</style>
              <circle className="circle" cx="24" cy="24" r="22" />
              <path className="tick" d="M14 27l5.917 4.917L34 17" />
            </svg>
          </div>
          <h2 className="text-2xl font-extrabold text-primary dark:text-primary mb-2">Account Activated!</h2>
          <p className="text-text-secondary dark:text-gray-400 mb-6 text-lg">
            Your account has been successfully activated. You can now access all features of the platform.
            <br/><br/>
            <span className="text-sm">Redirecting to home page in <span className="font-bold text-text-main dark:text-white">{countdown}</span> seconds...</span>
          </p>
          <button 
            onClick={() => navigate('/')}
            className="w-full h-12 bg-primary hover:bg-primary-hover text-white font-bold rounded-xl shadow-lg transition-all"
          >
            Go to Home Now
          </button>
        </div>
      ) : null}
    </div>
  )
}
