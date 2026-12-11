import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { APP_STATUS } from '@/lib/constants'
import { apiFetch } from '@/lib/api'

interface User {
  id: number
  name: string
  email: string
  user_role: string
  user_role_id?: number
  createdAt: string
  status_id?: number
}

export function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    try {
      setIsLoading(true)
      const result = await apiFetch<any>('/user/all', {
        method: 'GET',
      })
      if (result.status) {
        setUsers(result.data as User[])
      } else {
        toast.error(result.message || 'Unable to load users. Please try again.')
      }
    } catch (error) {
      console.error('Error loading users:', error)
      toast.error('Network error. Please check your connection and try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const filteredUsers = users.filter((user) =>
    user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleStatusChange = async (userId: number, newStatusId: number) => {
    try {
      const result = await apiFetch<any>('/user/change-status', {
        method: 'PUT',
        body: JSON.stringify({ id: userId, statusId: newStatusId }),
      })
      if (result.status) {
        toast.success('User status updated successfully!')
        setUsers(users.map(u => u.id === userId ? { ...u, status_id: newStatusId } : u))
      } else {
        toast.error(result.message || 'Failed to update user status.')
      }
    } catch (error) {
      console.error('Error updating status:', error)
      toast.error('Network error. Please try again.')
    }
  }

  return (
    <div className="w-full">
      {/* Header */}
      <div className="border-b border-border-light/50 dark:border-border-dark bg-surface-light dark:bg-surface-dark">
        <div className="px-6 lg:px-8 py-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-text-main-light dark:text-text-main-dark">
              User Management
            </h1>
            <p className="text-text-secondary dark:text-gray-400 mt-1">
              View platform users, roles, and access
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-6 lg:px-8 py-8">
        {/* Search & Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
          <div className="lg:col-span-3 relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-gray-400">
              search
            </span>
            <input
              type="text"
              placeholder="Search users by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-surface-dark text-text-main dark:text-white focus:ring-2 focus:ring-primary outline-none"
            />
          </div>
          <div className="bg-white dark:bg-surface-dark rounded-2xl p-6 shadow-sm border border-border-light dark:border-border-dark flex items-center gap-4">
            <div className="flex items-center justify-center size-10 rounded-xl bg-primary/10 text-primary">
              <span className="material-symbols-outlined text-xl">group</span>
            </div>
            <div>
              <p className="text-2xl font-bold dark:text-white">
                {users.length}
              </p>
              <p className="text-xs text-text-secondary">
                Total Users
              </p>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white dark:bg-surface-dark rounded-2xl shadow-sm border border-border-light dark:border-border-dark overflow-hidden">
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="flex flex-col items-center gap-4">
                <span className="material-symbols-outlined animate-spin text-5xl text-primary">
                  progress_activity
                </span>
                <p className="text-text-secondary">
                  Loading users...
                </p>
              </div>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="flex items-center justify-center py-20">
              <div className="flex flex-col items-center gap-4">
                <span className="material-symbols-outlined text-5xl text-text-secondary/30">
                  {searchQuery ? 'search_off' : 'person_off'}
                </span>
                <p className="text-text-secondary font-medium">
                  {searchQuery ? 'No users found matching your search' : 'No users found'}
                </p>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 dark:bg-background-dark border-b border-border-light dark:border-border-dark">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase">ID</th>
                    <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase">Name</th>
                    <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase">Email</th>
                    <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase">Role</th>
                    <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase">Created At</th>
                    <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-light dark:divide-border-dark">
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-background-dark transition-colors">
                      <td className="px-6 py-4 font-bold text-sm dark:text-white">{user.id}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center justify-center size-8 rounded-full bg-primary/10 text-primary font-bold text-xs">
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-bold dark:text-white">{user.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm dark:text-gray-300">
                        {user.email}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 inline-flex text-xs font-bold rounded-full capitalize ${
                          user.user_role?.toLowerCase() === 'admin' ? 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-300' :
                          user.user_role?.toLowerCase() === 'seller' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-300' :
                          'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-300'
                        }`}>
                          {user.user_role || 'Buyer'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-text-secondary dark:text-gray-400">
                        {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="px-6 py-4">
                        <div className="relative inline-block w-28">
                          <select
                            value={user.status_id || APP_STATUS.ACTIVE}
                            onChange={(e) => handleStatusChange(user.id, parseInt(e.target.value))}
                            className={`block w-full appearance-none rounded-full border-2 py-1.5 pl-3 pr-7 text-[10px] font-bold uppercase transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer ${
                              user.status_id === APP_STATUS.BLOCKED
                                ? 'border-red-200 bg-red-50 text-red-600 hover:bg-red-100 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40'
                                : user.status_id === APP_STATUS.PENDING
                                ? 'border-yellow-200 bg-yellow-50 text-yellow-600 hover:bg-yellow-100 dark:border-yellow-900/50 dark:bg-yellow-900/20 dark:text-yellow-400 dark:hover:bg-yellow-900/40'
                                : 'border-green-200 bg-green-50 text-green-600 hover:bg-green-100 dark:border-green-900/50 dark:bg-green-900/20 dark:text-green-400 dark:hover:bg-green-900/40'
                            }`}
                          >
                            <option value={APP_STATUS.ACTIVE} className="bg-white text-gray-900 dark:bg-surface-dark dark:text-white font-bold">ACTIVE</option>
                            <option value={APP_STATUS.PENDING} className="bg-white text-gray-900 dark:bg-surface-dark dark:text-white font-bold">PENDING</option>
                            <option value={APP_STATUS.BLOCKED} className="bg-white text-gray-900 dark:bg-surface-dark dark:text-white font-bold">BLOCKED</option>
                            {user.status_id !== APP_STATUS.ACTIVE && user.status_id !== APP_STATUS.PENDING && user.status_id !== APP_STATUS.BLOCKED && (
                              <option value={user.status_id} className="bg-white text-gray-900 dark:bg-surface-dark dark:text-white font-bold" disabled>
                                {`STATUS ${user.status_id}`}
                              </option>
                            )}
                          </select>
                          <div className={`pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2 ${
                            user.status_id === APP_STATUS.BLOCKED ? 'text-red-500' : user.status_id === APP_STATUS.PENDING ? 'text-yellow-600 dark:text-yellow-500' : 'text-green-500'
                          }`}>
                            <span className="material-symbols-outlined text-sm">expand_more</span>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
