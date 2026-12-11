import { useState } from 'react'
import { toast } from 'sonner'
import { useAuth } from '../context/auth-context'

export function UserSettingsPage() {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState<'profile' | 'account' | 'notifications' | 'security'>('profile')

  const tabs = [
    { id: 'profile', label: 'Profile', icon: 'person' },
    { id: 'account', label: 'Account', icon: 'manage_accounts' },
    { id: 'notifications', label: 'Notifications', icon: 'notifications' },
    { id: 'security', label: 'Security', icon: 'lock' },
  ] as const

  return (
    <div className="w-full">
      <div className="border-b border-border-light/50 dark:border-border-dark bg-surface-light dark:bg-surface-dark">
        <div className="px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-extrabold text-text-main dark:text-white tracking-tight">Settings</h1>
          <p className="text-text-secondary dark:text-gray-400 mt-1">Manage your account and preferences</p>
        </div>
      </div>

      <div className="px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-surface-dark rounded-2xl p-3 border border-border-light/50 dark:border-border-dark shadow-sm">
              {tabs.map(tab => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-bold mb-2 ${activeTab === tab.id ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-text-secondary hover:bg-gray-50 dark:hover:bg-background-dark dark:text-gray-400'}`}>
                  <span className="material-symbols-outlined text-xl">{tab.icon}</span>
                  <span className="text-sm">{tab.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="bg-white dark:bg-surface-dark rounded-2xl p-8 border border-border-light/50 dark:border-border-dark shadow-sm">
              {activeTab === 'profile' && (
                <div className="space-y-8">
                  <div className="flex items-center gap-6">
                    <div className="size-24 rounded-full bg-gradient-to-br from-primary to-primary-hover flex items-center justify-center text-white text-3xl font-bold shadow-xl">
                      {user?.name?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div className="space-y-2">
                      <button className="px-4 py-2 bg-primary text-white text-xs font-bold rounded-lg hover:bg-primary-hover transition-all">Upload New</button>
                      <button className="block px-4 py-2 border text-xs font-bold rounded-lg hover:bg-gray-50 dark:text-white transition-all">Remove</button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2"><label className="text-xs font-bold uppercase text-text-secondary">Full Name</label><input type="text" defaultValue={user?.name || ''} className="w-full h-12 px-4 rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-gray-800 dark:text-white outline-none focus:ring-2 focus:ring-primary" /></div>
                    <div className="space-y-2"><label className="text-xs font-bold uppercase text-text-secondary">Email Address</label><input type="email" defaultValue={user?.email || ''} className="w-full h-12 px-4 rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-gray-800 dark:text-white outline-none focus:ring-2 focus:ring-primary" /></div>
                    <div className="space-y-2 md:col-span-2"><label className="text-xs font-bold uppercase text-text-secondary">Bio</label><textarea rows={4} defaultValue="" className="w-full p-4 rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-gray-800 dark:text-white outline-none focus:ring-2 focus:ring-primary resize-none" /></div>
                  </div>
                  <button onClick={() => toast.success('Profile updated!')} className="px-8 py-3 bg-primary text-white font-bold rounded-xl shadow-lg hover:scale-105 transition-all">Save Changes</button>
                </div>
              )}
              {activeTab !== 'profile' && <div className="py-20 text-center"><span className="material-symbols-outlined text-6xl text-gray-200 mb-4">settings</span><p className="text-text-secondary">Section coming soon</p></div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
