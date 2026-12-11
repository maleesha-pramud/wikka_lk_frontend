import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/auth-context'
import { useMarketplace } from '../context/marketplace-context'
import { currency } from '../lib/utils'

export function BuyerDashboardPage() {
  const { user } = useAuth()
  const { cart, favorites, orders, products, addToCart } = useMarketplace()
  const navigate = useNavigate()

  const stats = [
    { id: 'orders', label: 'Total Orders', value: orders.length.toString(), icon: 'shopping_bag', color: 'primary' },
    { id: 'favorites', label: 'My Favorites', value: favorites.length.toString(), icon: 'favorite', color: 'red-500' },
    { id: 'cart', label: 'Items in Cart', value: cart.reduce((acc, item) => acc + item.quantity, 0).toString(), icon: 'shopping_cart', color: 'blue-500' },
    { id: 'reviews', label: 'Reviews Given', value: '0', icon: 'star', color: 'yellow-500' }, // Assuming no reviews API yet
  ]

  const recentOrders = orders.slice(0, 3)

  // Recommend 3 random products, or first 3 if not random
  const recommendedItems = [...products]
    .sort(() => 0.5 - Math.random())
    .slice(0, 3)

  return (
    <div className="w-full">
      <div className="border-b border-border-light/50 dark:border-border-dark bg-surface-light dark:bg-surface-dark">
        <div className="px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-extrabold text-text-main dark:text-white tracking-tight">
            Welcome back, {user?.name?.split(' ')[0] || 'Buyer'}!
          </h1>
          <p className="text-text-secondary dark:text-gray-400 mt-1">Manage your orders and preferences here</p>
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
          <div className="lg:col-span-2 space-y-8">
            <section className="bg-white dark:bg-surface-dark rounded-2xl shadow-sm border border-border-light/50 dark:border-border-dark overflow-hidden">
              <div className="p-6 border-b border-border-light/50 dark:border-border-dark flex items-center justify-between">
                <h2 className="text-lg font-bold dark:text-white">Recent Orders</h2>
                <Link to="/buyer/orders" className="text-sm font-bold text-primary hover:underline">View All</Link>
              </div>
              <div className="divide-y divide-border-light/50 dark:divide-border-dark">
                {recentOrders.length === 0 ? (
                  <div className="p-6 text-center text-text-secondary">No recent orders found.</div>
                ) : recentOrders.map((order) => (
                  <div key={order.id} className="p-6 hover:bg-gray-50 dark:hover:bg-background-dark transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="size-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                          <span className="material-symbols-outlined text-gray-500">receipt</span>
                        </div>
                        <div>
                          <p className="font-bold dark:text-white">{order.id}</p>
                          <p className="text-sm text-text-secondary">{new Date(order.createdAt).toLocaleDateString()} · {order.items.reduce((sum, i) => sum + i.quantity, 0)} items</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-primary">{currency(order.total)}</p>
                        <span className={`text-xs font-bold px-2 py-1 rounded-full capitalize ${
                          order.status === 'delivered' ? 'bg-green-100 text-green-600' : 
                          order.status === 'processing' ? 'bg-blue-100 text-blue-600' : 'bg-yellow-100 text-yellow-600'
                        }`}>{order.status}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <section className="bg-white dark:bg-surface-dark rounded-2xl shadow-sm border border-border-light/50 dark:border-border-dark p-6">
            <h2 className="text-lg font-bold dark:text-white mb-6">Recommended for You</h2>
            <div className="space-y-6">
              {recommendedItems.map((item) => (
                <div key={item.id} className="flex gap-4 group">
                  <div 
                    onClick={() => navigate(`/product/${item.id}`)}
                    className="size-20 rounded-xl overflow-hidden shrink-0 border border-gray-100 dark:border-gray-700 cursor-pointer"
                  >
                    <img src={item.image} alt={item.title} className="size-full object-cover group-hover:scale-110 transition-transform" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 
                      onClick={() => navigate(`/product/${item.id}`)}
                      className="font-bold dark:text-white text-sm truncate mb-1 cursor-pointer hover:text-primary transition-colors"
                    >
                      {item.title}
                    </h4>
                    <p className="text-primary font-bold text-sm">{currency(item.price)}</p>
                    <button 
                      onClick={() => addToCart(item)}
                      className="mt-2 text-xs font-bold text-text-secondary hover:text-primary transition-colors flex items-center gap-1"
                    >
                      <span className="material-symbols-outlined text-xs">add_shopping_cart</span>
                      Add to Cart
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <button className="w-full mt-8 py-3 rounded-xl border border-primary text-primary font-bold text-sm hover:bg-primary/5 transition-colors">
              Discover More
            </button>
          </section>
        </div>
      </div>
    </div>
  )
}
