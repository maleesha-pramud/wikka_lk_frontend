import { useState } from 'react'

export function AdminDashboardPage() {
  const [stats] = useState([
    { id: 'users', label: 'Total Users', value: '0', change: '0', icon: 'group', color: 'primary' },
    { id: 'listings', label: 'Active Listings', value: '0', change: '0', icon: 'inventory_2', color: 'blue-500' },
    { id: 'orders', label: 'Total Orders', value: '0', change: '0', icon: 'shopping_bag', color: 'green-500' },
    { id: 'revenue', label: 'Total Revenue', value: 'LKR 0', change: '0', icon: 'payments', color: 'purple-500' },
  ])

  const recentActivity: any[] = []

  const pendingActions = [
    { id: 1, title: 'Review reported listings', count: 0, icon: 'flag', color: 'red-500' },
    { id: 2, title: 'Verify new sellers', count: 0, icon: 'verified_user', color: 'blue-500' },
    { id: 3, title: 'Approve pending listings', count: 0, icon: 'pending', color: 'yellow-500' },
    { id: 4, title: 'Resolve user disputes', count: 0, icon: 'gavel', color: 'purple-500' },
  ]

  const topSellers: any[] = []

  return (
    <div className="w-full">
      {/* Header */}
      <div className="border-b border-border-light/50 dark:border-border-dark bg-surface-light dark:bg-surface-dark">
        <div className="px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-extrabold text-text-main-light dark:text-text-main-dark tracking-tight">
                Admin Dashboard
              </h1>
              <p className="text-text-secondary-light dark:text-text-secondary-dark mt-1">
                Monitor and manage your marketplace platform
              </p>
            </div>
            <div className="flex gap-3">
              <button className="flex items-center gap-2 bg-surface-light dark:bg-surface-dark border border-border-light/50 dark:border-border-dark hover:border-primary text-text-main-light dark:text-text-main-dark font-semibold px-4 py-2 rounded-lg transition-all">
                <span className="material-symbols-outlined text-lg">download</span>
                Export
              </button>
              <button className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white font-bold px-6 py-3 rounded-full shadow-lg shadow-primary/30 transition-all hover:scale-[1.02]">
                <span className="material-symbols-outlined">analytics</span>
                View Reports
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat) => (
            <div
              key={stat.id}
              className="bg-surface-light dark:bg-surface-dark rounded-2xl p-6 shadow-card border border-border-light/50 dark:border-border-dark hover:shadow-hover transition-all"
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`flex items-center justify-center size-12 rounded-xl bg-primary/10 text-primary`}>
                  <span className="material-symbols-outlined text-2xl">{stat.icon}</span>
                </div>
                <span className="text-xs font-bold text-green-500 bg-green-500/10 px-2 py-1 rounded-full">
                  {stat.change}
                </span>
              </div>
              <h3 className="text-2xl font-bold text-text-main-light dark:text-text-main-dark mb-1">
                {stat.value}
              </h3>
              <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark font-medium">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Recent Activity */}
          <div className="lg:col-span-2 bg-surface-light dark:bg-surface-dark rounded-2xl shadow-card border border-border-light/50 dark:border-border-dark">
              <div className="p-6 border-b border-border-light/50 dark:border-border-dark flex items-center justify-between">
                <h2 className="text-lg font-bold text-text-main-light dark:text-text-main-dark">Recent Activity</h2>
                <button className="text-sm font-bold text-primary hover:underline">View All</button>
              </div>
              <div className="divide-y divide-border-light/50 dark:divide-border-dark">
                {recentActivity.length === 0 ? (
                  <div className="p-6 text-center text-text-secondary">No recent activity.</div>
                ) : recentActivity.map((activity) => (
                  <div key={activity.id} className="p-6 hover:bg-gray-50 dark:hover:bg-background-dark transition-colors">
                    <div className="flex items-center gap-4">
                      <div className={`size-10 rounded-full flex items-center justify-center bg-${activity.color}/10 text-${activity.color}`}>
                        <span className="material-symbols-outlined text-[20px]">{activity.icon}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-text-main-light dark:text-text-main-dark truncate">{activity.message}</p>
                        <p className="text-sm text-text-secondary">{activity.time}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          {/* Pending Actions */}
          <div className="bg-surface-light dark:bg-surface-dark rounded-2xl shadow-card border border-border-light/50 dark:border-border-dark">
            <div className="p-6 border-b border-border-light/50 dark:border-border-dark">
              <h2 className="text-lg font-bold text-text-main-light dark:text-text-main-dark">
                Pending Actions
              </h2>
            </div>
            <div className="divide-y divide-border-light/50 dark:divide-border-dark">
              {pendingActions.map((action) => (
                <div
                  key={action.id}
                  className="p-6 hover:bg-background-light dark:hover:bg-background-dark transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className={`flex items-center justify-center size-10 rounded-full bg-primary/10 text-primary`}>
                      <span className="material-symbols-outlined text-xl">{action.icon}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-text-main-light dark:text-text-main-dark">
                        {action.title}
                      </p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold bg-primary/10 text-primary`}>
                      {action.count}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top Sellers */}
        <div className="bg-surface-light dark:bg-surface-dark rounded-2xl shadow-card border border-border-light/50 dark:border-border-dark">
              <div className="p-6 border-b border-border-light/50 dark:border-border-dark flex items-center justify-between">
                <h2 className="text-lg font-bold text-text-main-light dark:text-text-main-dark">Top Sellers</h2>
                <button className="text-sm font-bold text-primary hover:underline">View Report</button>
              </div>
              <div className="p-6">
                <div className="space-y-6">
                  {topSellers.length === 0 ? (
                    <div className="text-center text-text-secondary">No data available.</div>
                  ) : topSellers.map((seller, index) => (
                    <div key={seller.id} className="flex items-center gap-4">
                      <div className="size-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center font-bold text-text-secondary">
                        {index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-text-main-light dark:text-text-main-dark truncate">{seller.name}</p>
                        <p className="text-sm text-text-secondary">{seller.listings} listings · {seller.sales} sales</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-primary">{seller.revenue}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
        </div>
      </div>
    </div>
  )
}
