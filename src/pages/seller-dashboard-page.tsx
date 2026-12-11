import { useState } from 'react'
import { Link } from 'react-router-dom'

export function SellerDashboardPage() {
  const [stats] = useState([
    { id: 'sales', label: 'Total Sales', value: 'LKR 0', icon: 'payments', color: 'primary' },
    { id: 'listings', label: 'Active Listings', value: '0', icon: 'list_alt', color: 'blue-500' },
    { id: 'views', label: 'Product Views', value: '0', icon: 'visibility', color: 'purple-500' },
    { id: 'rating', label: 'Seller Rating', value: '0.0', icon: 'star', color: 'yellow-500' },
  ])

  const recentSales: any[] = []

  return (
    <div className="w-full">
      <div className="border-b border-border-light/50 dark:border-border-dark bg-surface-light dark:bg-surface-dark">
        <div className="px-6 lg:px-8 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-text-main dark:text-white tracking-tight">
              Seller Dashboard
            </h1>
            <p className="text-text-secondary dark:text-gray-400 mt-1">Monitor your sales and manage listings</p>
          </div>
          <Link to="/sell" className="bg-primary hover:bg-primary-hover text-white font-bold px-6 py-3 rounded-full shadow-lg transition-all hover:scale-105 flex items-center justify-center gap-2">
            <span className="material-symbols-outlined">add_circle</span>
            Sell New Product
          </Link>
        </div>
      </div>

      <div className="px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat) => (
            <div key={stat.id} className="bg-white dark:bg-surface-dark rounded-2xl p-6 shadow-sm border border-border-light/50 dark:border-border-dark hover:shadow-md transition-all">
              <div className="flex items-center justify-center size-12 rounded-xl bg-primary/10 text-primary mb-4">
                <span className="material-symbols-outlined text-2xl">{stat.icon}</span>
              </div>
              <h3 className="text-2xl font-bold dark:text-white mb-1">{stat.value}</h3>
              <p className="text-sm text-text-secondary font-medium">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white dark:bg-surface-dark rounded-2xl shadow-sm border border-border-light/50 dark:border-border-dark overflow-hidden">
            <div className="p-6 border-b border-border-light/50 dark:border-border-dark flex items-center justify-between">
              <h2 className="text-lg font-bold dark:text-white">Recent Sales</h2>
              <Link to="/dashboard/orders" className="text-sm font-bold text-primary hover:underline">View All Orders</Link>
            </div>
            <div className="divide-y divide-border-light/50 dark:divide-border-dark">
                {recentSales.length === 0 ? (
                  <div className="p-6 text-center text-text-secondary">No recent sales found.</div>
                ) : recentSales.map((sale) => (
                  <div key={sale.id} className="p-6 hover:bg-gray-50 dark:hover:bg-background-dark transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="size-10 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 flex items-center justify-center">
                          <span className="material-symbols-outlined">payments</span>
                        </div>
                        <div>
                          <p className="font-bold dark:text-white">{sale.product}</p>
                          <p className="text-sm text-text-secondary">{sale.buyer} · {sale.date}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-primary">{sale.amount}</p>
                        <p className="text-xs font-bold text-text-secondary">{sale.id}</p>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-primary dark:bg-primary-hover rounded-2xl p-6 text-white shadow-lg shadow-primary/20">
              <h3 className="font-bold text-lg mb-2">Grow Your Business</h3>
              <p className="text-white/80 text-sm mb-6">Promote your listings to reach more buyers and increase your sales by up to 50%.</p>
              <button className="w-full py-3 bg-white text-primary font-bold rounded-xl hover:bg-gray-50 transition-all active:scale-95">
                Promote Listings
              </button>
            </div>

            <div className="bg-white dark:bg-surface-dark rounded-2xl p-6 shadow-sm border border-border-light/50 dark:border-border-dark">
              <h3 className="font-bold dark:text-white mb-4">Quick Links</h3>
              <div className="space-y-3">
                <Link to="/dashboard/listings" className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-background-dark transition-all group">
                  <span className="material-symbols-outlined text-text-secondary group-hover:text-primary">inventory_2</span>
                  <span className="text-sm font-semibold dark:text-white">Manage Listings</span>
                </Link>
                <Link to="/dashboard/reviews" className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-background-dark transition-all group">
                  <span className="material-symbols-outlined text-text-secondary group-hover:text-primary">star</span>
                  <span className="text-sm font-semibold dark:text-white">Customer Reviews</span>
                </Link>
                <Link to="/dashboard/settings" className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-background-dark transition-all group">
                  <span className="material-symbols-outlined text-text-secondary group-hover:text-primary">settings</span>
                  <span className="text-sm font-semibold dark:text-white">Store Settings</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
