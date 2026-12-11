import * as React from 'react'
import { toast } from 'sonner'
import { apiFetch } from '../lib/api'

type UserRole = 'admin' | 'buyer' | 'seller'

interface User {
  id: number
  name: string
  email: string
  role: UserRole
  status_id: number
}

interface AuthContextType {
  user: User | null
  isLoggedIn: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<boolean>
  register: (data: any) => Promise<boolean>
  logout: () => Promise<void>
  checkSession: () => Promise<void>
}

const AuthContext = React.createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<User | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)

  const checkSession = React.useCallback(async () => {
    try {
      const result = await apiFetch<any>('/user', {
        method: 'GET',
      })

      if (result && result.status && result.data) {
        setUser({
          id: result.data.id,
          name: result.data.name,
          email: result.data.email,
          role: result.data.userRole?.toLowerCase() as UserRole,
          status_id: result.data.status_id ?? result.data.statusId ?? 1,
        })
      } else {
        setUser(null)
      }
    } catch (error) {
      console.error('Session check failed:', error)
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }, [])

  React.useEffect(() => {
    checkSession()
  }, [checkSession])

  const login = async (email: string, password: string) => {
    try {
      const result = await apiFetch<any>('/user/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      if (result.status) {
        await checkSession()
        return true
      }
      toast.error(result.message || 'Login failed')
      return false
    } catch (error) {
      toast.error('Network error during login')
      return false
    }
  }

  const register = async (data: any) => {
    try {
      const result = await apiFetch<any>('/user', {
        method: 'POST',
        body: JSON.stringify({
          ...data,
          accountType: data.accountType === 'seller' ? 2 : 3,
        }),
      })
      if (result.status) {
        await checkSession()
        return true
      }
      toast.error(result.message || 'Registration failed')
      return false
    } catch (error) {
      toast.error('Network error during registration')
      return false
    }
  }

  const logout = async () => {
    try {
      const result = await apiFetch<any>('/user/logout', {
        method: 'GET',
      })
      if (result.status) {
        setUser(null)
        toast.success('Logged out successfully')
      }
    } catch (error) {
      console.error('Logout failed:', error)
      // Even if API fails, we clear local state
      setUser(null)
    }
  }

  return (
    <AuthContext.Provider value={{ 
      user, 
      isLoggedIn: !!user, 
      isLoading, 
      login, 
      register, 
      logout, 
      checkSession 
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = React.useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
