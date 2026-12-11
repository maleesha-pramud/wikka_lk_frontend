import { useMarketplace } from '../context/marketplace-context'
import { currency } from '../lib/utils'

export function BuyerOrdersPage() {
  const { orders } = useMarketplace()

  return (
    <div className="w-full">
      <div className="border-b border-border-light/50 dark:border-border-dark bg-surface-light dark:bg-surface-dark">
        <div className="px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-extrabold text-text-main dark:text-white tracking-tight">
            Order History
          </h1>
          <p className="text-text-secondary dark:text-gray-400 mt-1">Review and manage your past purchases</p>
        </div>
      </div>

      <div className="px-6 lg:px-8 py-8 max-w-5xl">
        {orders.length === 0 ? (
          <div className="bg-white dark:bg-surface-dark rounded-2xl p-12 text-center border border-border-light/50 dark:border-border-dark shadow-sm">
            <span className="material-symbols-outlined text-6xl text-gray-200 dark:text-gray-700 mb-4 block">receipt_long</span>
            <h2 className="text-xl font-bold dark:text-white mb-2">No Orders Yet</h2>
            <p className="text-text-secondary">When you make a purchase, it will appear here.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order.id} className="bg-white dark:bg-surface-dark rounded-2xl shadow-sm border border-border-light/50 dark:border-border-dark overflow-hidden">
                {/* Order Header */}
                <div className="bg-gray-50 dark:bg-background-dark p-6 border-b border-border-light/50 dark:border-border-dark flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-x-8 gap-y-2 text-sm">
                    <div>
                      <p className="font-bold text-text-main dark:text-white mb-0.5">Order Placed</p>
                      <p className="text-text-secondary">{new Date(order.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="font-bold text-text-main dark:text-white mb-0.5">Total Amount</p>
                      <p className="text-text-secondary">{currency(order.total)}</p>
                    </div>
                    <div>
                      <p className="font-bold text-text-main dark:text-white mb-0.5">Order ID</p>
                      <p className="text-text-secondary">#{order.id}</p>
                    </div>
                  </div>
                  <div>
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase ${
                      order.status === 'completed' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                      order.status === 'pending' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                      'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                    }`}>
                      {order.status}
                    </span>
                  </div>
                </div>

                {/* Order Items */}
                <div className="divide-y divide-border-light/50 dark:divide-border-dark">
                  {order.items.map((item, index) => (
                    <div key={`${order.id}-${item.productId}-${index}`} className="p-6 flex flex-col sm:flex-row gap-6 hover:bg-gray-50 dark:hover:bg-background-dark transition-colors">
                      <div className="size-24 shrink-0 rounded-xl overflow-hidden border border-border-light dark:border-border-dark bg-white">
                        <img 
                          src={item.image || 'https://images.unsplash.com/photo-1526406915894-7bcd65f60845?auto=format&fit=crop&q=80&w=300'} 
                          alt={item.title} 
                          className="size-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <h3 className="font-bold text-lg dark:text-white truncate mb-1">{item.title}</h3>
                        <p className="text-sm text-text-secondary mb-2">Quantity: {item.quantity}</p>
                        <p className="font-bold text-primary">{currency(item.price)}</p>
                      </div>
                      <div className="flex sm:flex-col justify-end gap-2 shrink-0 sm:w-40">
                        <button className="flex-1 sm:flex-none px-4 py-2 bg-primary text-white text-sm font-bold rounded-xl hover:bg-primary-hover transition-colors text-center">
                          Buy Again
                        </button>
                        {order.status === 'completed' && (
                          <button className="flex-1 sm:flex-none px-4 py-2 border border-border-light dark:border-border-dark text-text-main dark:text-white text-sm font-bold rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-center">
                            Write Review
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
