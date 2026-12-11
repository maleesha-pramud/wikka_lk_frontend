import { useState } from 'react'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

interface Order {
  id: string
  customerName: string
  productName: string
  quantity: number
  totalPrice: number
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  orderDate: string
  shippingAddress: string
  contactNumber: string
}

export function SellerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState('')

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-600',
    processing: 'bg-blue-100 text-blue-600',
    shipped: 'bg-purple-100 text-purple-600',
    delivered: 'bg-green-100 text-green-600',
    cancelled: 'bg-red-100 text-red-600',
  }

  const filteredOrders = orders.filter(o => 
    (o.id.toLowerCase().includes(searchQuery.toLowerCase()) || o.customerName.toLowerCase().includes(searchQuery.toLowerCase())) &&
    (!filterStatus || o.status === filterStatus)
  )

  const updateStatus = (id: string, newStatus: Order['status']) => {
    setOrders(orders.map(o => o.id === id ? { ...o, status: newStatus } : o))
    toast.success(`Order ${id} updated to ${newStatus}`)
  }

  return (
    <div className="w-full">
      <div className="border-b border-border-light/50 dark:border-border-dark bg-surface-light dark:bg-surface-dark">
        <div className="px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-extrabold text-text-main dark:text-white tracking-tight">Order Management</h1>
          <p className="text-text-secondary dark:text-gray-400 mt-1">Track and manage all customer orders</p>
        </div>
      </div>

      <div className="px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="flex-1 relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-gray-400">search</span>
            <input type="text" placeholder="Search orders..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="w-full pl-12 pr-4 py-3 rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-surface-dark text-text-main dark:text-white focus:ring-2 focus:ring-primary outline-none" />
          </div>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-4 py-3 rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-surface-dark text-text-main dark:text-white outline-none">
            <option value="">All Statuses</option>
            {['pending', 'processing', 'shipped', 'delivered', 'cancelled'].map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
          </select>
        </div>

        <div className="bg-white dark:bg-surface-dark rounded-2xl border border-border-light/50 dark:border-border-dark overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 dark:bg-background-dark border-b border-border-light dark:border-border-dark">
                <tr>
                  <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase">Order ID</th>
                  <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase">Customer</th>
                  <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase">Product</th>
                  <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase">Amount</th>
                  <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase">Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light dark:divide-border-dark">
                {filteredOrders.map(order => (
                  <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-background-dark transition-colors">
                    <td className="px-6 py-4 font-bold text-primary text-sm">{order.id}</td>
                    <td className="px-6 py-4 dark:text-white font-medium">{order.customerName}</td>
                    <td className="px-6 py-4"><p className="text-sm dark:text-white line-clamp-1">{order.productName}</p><p className="text-[10px] text-text-secondary">Qty: {order.quantity}</p></td>
                    <td className="px-6 py-4 font-bold dark:text-white">LKR {order.totalPrice.toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <div className="relative group">
                        <button className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${statusColors[order.status]}`}>{order.status}</button>
                        <div className="absolute left-0 top-full mt-1 hidden group-hover:block z-10 bg-white dark:bg-surface-dark border rounded-xl shadow-xl p-2 min-w-[120px]">
                          {['pending', 'processing', 'shipped', 'delivered', 'cancelled'].map(s => (
                            <button key={s} onClick={() => updateStatus(order.id, s as Order['status'])} className="w-full text-left px-3 py-2 text-[10px] font-bold hover:bg-gray-50 dark:hover:bg-background-dark dark:text-white rounded-lg capitalize">{s}</button>
                          ))}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <button onClick={() => setSelectedOrder(order)} className="p-2 rounded-lg hover:bg-primary/10 text-text-secondary hover:text-primary transition-colors"><span className="material-symbols-outlined text-xl">visibility</span></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Dialog open={!!selectedOrder} onOpenChange={(open) => !open && setSelectedOrder(null)}>
        <DialogContent className="sm:max-w-lg bg-white dark:bg-surface-dark border-gray-100 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold dark:text-white">Order Details</DialogTitle>
          </DialogHeader>
          
          {selectedOrder && (
            <div className="space-y-6 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div><p className="text-[10px] uppercase text-text-secondary font-bold">Customer</p><p className="font-bold dark:text-white">{selectedOrder.customerName}</p></div>
                <div><p className="text-[10px] uppercase text-text-secondary font-bold">Contact</p><p className="font-bold dark:text-white">{selectedOrder.contactNumber}</p></div>
              </div>
              <div><p className="text-[10px] uppercase text-text-secondary font-bold">Shipping Address</p><p className="font-bold dark:text-white">{selectedOrder.shippingAddress}</p></div>
              <div className="p-4 bg-gray-50 dark:bg-background-dark rounded-xl border border-border-light dark:border-border-dark">
                <div className="flex justify-between items-center"><p className="font-bold dark:text-white">{selectedOrder.productName}</p><p className="text-primary font-bold">LKR {selectedOrder.totalPrice.toLocaleString()}</p></div>
                <p className="text-xs text-text-secondary mt-1">Quantity: {selectedOrder.quantity}</p>
              </div>
            </div>
          )}
          
          <Button onClick={() => setSelectedOrder(null)} className="w-full mt-4 h-12 bg-primary hover:bg-primary-hover text-white font-bold rounded-xl shadow-lg">
            Close Details
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  )
}
