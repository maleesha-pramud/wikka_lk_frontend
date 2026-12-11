import * as React from 'react'
import { SuccessDialog } from './success-dialog'
import { toast } from 'sonner'
import { useAuth } from '../context/auth-context'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

type AuthMode = 'login' | 'register'

interface AuthDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: AuthMode
  onModeChange: (mode: AuthMode) => void
}

export function AuthDialog({ open, onOpenChange, mode, onModeChange }: AuthDialogProps) {
  const { login, register } = useAuth()

  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [confirmPassword, setConfirmPassword] = React.useState('')
  const [name, setName] = React.useState('')
  const [address, setAddress] = React.useState('')
  const [accountType, setAccountType] = React.useState<'buyer' | 'seller'>('buyer')
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const [showSuccess, setShowSuccess] = React.useState(false)
  const [successMessage, setSuccessMessage] = React.useState('')

  const handleSubmit = async () => {
    // Validation
    if (!email.trim()) return toast.error('Email is required')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return toast.error('Please enter a valid email address')
    if (!password.trim()) return toast.error('Password is required')
    if (password.length < 6) return toast.error('Password must be at least 6 characters long')

    if (mode === 'login') {
      setIsSubmitting(true)
      const success = await login(email.trim(), password)
      setIsSubmitting(false)
      if (success) {
        setSuccessMessage('You have successfully logged in.')
        setShowSuccess(true)
        setEmail('')
        setPassword('')
      }
    } else {
      if (!name.trim()) return toast.error('Name is required')
      if (name.trim().length < 2) return toast.error('Name must be at least 2 characters long')
      if (!address.trim()) return toast.error('Address is required')
      if (password !== confirmPassword) return toast.error('Passwords do not match')

      setIsSubmitting(true)
      const success = await register({
        name: name.trim(),
        email: email.trim(),
        address: address.trim(),
        password,
        accountType
      })
      setIsSubmitting(false)
      if (success) {
        setSuccessMessage('Registration successful! Please check your email for the activation link.')
        setShowSuccess(true)
        setPassword('')
        setConfirmPassword('')
        onModeChange('login') // Switch back to login for when they return
      }
    }
  }

  const toggleMode = () => {
    onModeChange(mode === 'login' ? 'register' : 'login')
    setEmail('')
    setPassword('')
    setConfirmPassword('')
    setName('')
    setAddress('')
    setAccountType('buyer')
  }

  const successDialogButtonAction = () => {
    setShowSuccess(false)
    onOpenChange(false)
  }

  const isLogin = mode === 'login'

  return (
    <>
      <Dialog open={open && !showSuccess} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[425px] p-0 overflow-hidden bg-transparent border-0 shadow-none [&>button]:hidden">
          <DialogHeader className="hidden">
            <DialogTitle>{isLogin ? 'Welcome back' : 'Create account'}</DialogTitle>
          </DialogHeader>
          <div className="relative w-full max-h-[90vh] overflow-y-auto bg-white dark:bg-surface-dark rounded-2xl shadow-2xl transition-all border border-gray-100 dark:border-gray-700 custom-scrollbar">
            <div className="p-8">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-text-main dark:text-white mb-2">
                  {isLogin ? 'Welcome back' : 'Create account'}
                </h2>
                <p className="text-text-secondary dark:text-gray-400">
                  {isLogin ? 'Sign in to your account to continue' : 'Join our community and start buying & selling'}
                </p>
              </div>

              <div className={`space-y-4 ${isLogin ? 'mb-8' : 'mb-6'}`}>
                {!isLogin && (
                  <div className="flex gap-4 pb-2">
                    <label className={`flex flex-1 items-center gap-3 cursor-pointer p-3 rounded-lg border-2 transition-all ${accountType === 'buyer' ? 'bg-primary/10 border-primary text-primary shadow-sm' : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-600 text-text-main dark:text-white'}`}>
                      <input type="radio" checked={accountType === 'buyer'} onChange={() => setAccountType('buyer')} className="sr-only" />
                      <span className="material-symbols-outlined text-[20px]">{accountType === 'buyer' ? 'check_circle' : 'radio_button_unchecked'}</span>
                      <span className="text-sm font-medium">Buyer</span>
                    </label>
                    <label className={`flex flex-1 items-center gap-3 cursor-pointer p-3 rounded-lg border-2 transition-all ${accountType === 'seller' ? 'bg-primary/10 border-primary text-primary shadow-sm' : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-600 text-text-main dark:text-white'}`}>
                      <input type="radio" checked={accountType === 'seller'} onChange={() => setAccountType('seller')} className="sr-only" />
                      <span className="material-symbols-outlined text-[20px]">{accountType === 'seller' ? 'check_circle' : 'radio_button_unchecked'}</span>
                      <span className="text-sm font-medium">Seller</span>
                    </label>
                  </div>
                )}

                {!isLogin && (
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-text-main dark:text-white flex items-center gap-2">
                      <span className="material-symbols-outlined text-[18px] text-gray-400">person</span>
                      Name
                    </label>
                    <input
                      type="text"
                      placeholder="Enter your full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full h-11 px-4 rounded-lg border border-gray-200 bg-white dark:bg-gray-800 dark:border-gray-600 text-text-main dark:text-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-text-main dark:text-white flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px] text-gray-400">email</span>
                    Email
                  </label>
                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-11 px-4 rounded-lg border border-gray-200 bg-white dark:bg-gray-800 dark:border-gray-600 text-text-main dark:text-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                  />
                </div>

                {!isLogin && (
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-text-main dark:text-white flex items-center gap-2">
                      <span className="material-symbols-outlined text-[18px] text-gray-400">location_on</span>
                      Address
                    </label>
                    <input
                      type="text"
                      placeholder="Enter your address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full h-11 px-4 rounded-lg border border-gray-200 bg-white dark:bg-gray-800 dark:border-gray-600 text-text-main dark:text-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                    />
                  </div>
                )}

                <div className="flex gap-4">
                  <div className="flex-1 space-y-1.5">
                    <label className="text-sm font-semibold text-text-main dark:text-white flex items-center gap-2">
                      <span className="material-symbols-outlined text-[18px] text-gray-400">lock</span>
                      Password
                    </label>
                    <input
                      type="password"
                      placeholder="Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full h-11 px-4 rounded-lg border border-gray-200 bg-white dark:bg-gray-800 dark:border-gray-600 text-text-main dark:text-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                    />
                  </div>
                  {!isLogin && (
                    <div className="flex-1 space-y-1.5">
                      <label className="text-sm font-semibold text-text-main dark:text-white flex items-center gap-2">
                        <span className="material-symbols-outlined text-[18px] text-gray-400">lock</span>
                        Confirm
                      </label>
                      <input
                        type="password"
                        placeholder="Confirm"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full h-11 px-4 rounded-lg border border-gray-200 bg-white dark:bg-gray-800 dark:border-gray-600 text-text-main dark:text-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                      />
                    </div>
                  )}
                </div>

                {isLogin && (
                  <div className="flex items-center justify-between pt-1">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input type="checkbox" className="size-4 rounded border-gray-300 text-primary focus:ring-primary/20" />
                      <span className="text-text-secondary dark:text-gray-400 text-sm">Remember me</span>
                    </label>
                    <a href="#" className="text-primary hover:text-primary-hover font-semibold text-sm">Forgot?</a>
                  </div>
                )}
              </div>

              <button
                onClick={handleSubmit}
                disabled={isSubmitting || !email.trim() || !password.trim()}
                className="w-full h-12 bg-primary hover:bg-primary-hover text-white font-bold rounded-xl shadow-lg shadow-primary/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <span className="material-symbols-outlined animate-spin">progress_activity</span>
                ) : (
                  <span className="material-symbols-outlined">{isLogin ? 'login' : 'person_add'}</span>
                )}
                {isSubmitting ? (isLogin ? 'Signing in...' : 'Creating...') : (isLogin ? 'Sign In' : 'Create Account')}
              </button>

              <p className="text-center text-sm text-text-secondary dark:text-gray-400 mt-6">
                {isLogin ? "Don't have an account? " : "Already have an account? "}
                <button onClick={toggleMode} className="text-primary hover:underline font-semibold">
                  {isLogin ? 'Sign up' : 'Sign in'}
                </button>
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      <SuccessDialog
        open={showSuccess}
        onOpenChange={(val) => {
          setShowSuccess(val)
          if (!val) {
            onOpenChange(false)
          }
        }}
        title={mode === 'register' ? "Account Created!" : "Successful!"}
        description={successMessage}
        buttonText={mode === 'register' ? "Got it" : "Continue"}
        buttonAction={() => successDialogButtonAction()}
      />
    </>
  )
}
