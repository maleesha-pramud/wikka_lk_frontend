import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { APP_STATUS } from '@/lib/constants'
import { apiFetch, backendBaseUrl } from '@/lib/api'

interface Listing {
  id: number
  name: string
  basePrice: number
  description: string
  contactNo: string
  modelId: number
  modelName: string
  productConditionId: number
  productConditionName: string
  categoryId: number
  categoryName: string
  userId: number
  userName: string
  statusId: number
  statusValue: string
  createdAt: string
  image: string
}

const normalizeListingData = (listing: any): Listing | null => {
  if (!listing || typeof listing !== 'object') return null

  const statusId = Number(listing.statusId ?? APP_STATUS.ACTIVE)
  const resolvedStatus = typeof listing.statusValue === 'string' && listing.statusValue
    ? listing.statusValue.toLowerCase()
    : statusId === APP_STATUS.BLOCKED
      ? 'blocked'
      : statusId === APP_STATUS.PENDING
        ? 'pending'
        : 'active'

  return {
    id: Number(listing.id ?? 0),
    name: String(listing.name ?? 'Untitled listing'),
    basePrice: Number(listing.basePrice ?? 0),
    description: String(listing.description ?? ''),
    contactNo: String(listing.contactNo ?? ''),
    modelId: Number(listing.modelId ?? 0),
    modelName: String(listing.modelName ?? 'Unknown model'),
    productConditionId: Number(listing.productConditionId ?? 0),
    productConditionName: String(listing.productConditionName ?? 'Unknown condition'),
    categoryId: Number(listing.categoryId ?? 0),
    categoryName: String(listing.categoryName ?? 'Uncategorized'),
    userId: Number(listing.userId ?? 0),
    userName: String(listing.userName ?? 'Unknown user'),
    statusId,
    statusValue: resolvedStatus,
    createdAt: String(listing.createdAt ?? new Date().toISOString()),
    image: listing?.images?.find((img: any) => img.isPrimary)?.url ? `${backendBaseUrl}/${listing.images.find((img: any) => img.isPrimary)?.url}` : '📦',
  }
}

const extractProductList = (payload: any): any[] => {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload?.products)) return payload.products
  if (Array.isArray(payload?.items)) return payload.items
  if (payload && typeof payload === 'object' && Array.isArray(payload?.data?.items)) return payload.data.items
  return []
}

export function AdminListingsPage() {
  const [listings, setListings] = useState<Listing[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    loadListings()
  }, [])

  const loadListings = async () => {
    try {
      setIsLoading(true)
      const result = await apiFetch<any>('/product/all', {
        method: 'GET',
      })
      const products = extractProductList(result)

      if (result.status || products.length > 0 || Array.isArray(result?.data) || Array.isArray(result)) {
        const normalized = products.map(normalizeListingData).filter((item): item is Listing => !!item)
        setListings(normalized)
      } else {
        toast.error(result.message || 'Unable to load listings. Please try again.')
      }
    } catch (error) {
      console.error('Error loading listings:', error)
      toast.error('Network error. Please check your connection and try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const filteredListings = listings.filter((listing) =>
    listing.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    listing.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    listing.modelName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    listing.categoryName.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleStatusChange = async (listingId: number, newStatusId: number) => {
    try {
      const result = await apiFetch<any>('/product/change-status', {
        method: 'PUT',
        body: JSON.stringify({ id: listingId, statusId: newStatusId }),
      })
      if (result.status) {
        toast.success('Listing status updated successfully!')
        setListings((currentListings) =>
          currentListings.map((listing) => {
            if (listing.id !== listingId) return listing

            const nextStatus = newStatusId === APP_STATUS.ACTIVE ? 'active' : newStatusId === APP_STATUS.PENDING ? 'pending' : newStatusId === APP_STATUS.BLOCKED ? 'blocked' : listing.statusValue

            return {
              ...listing,
              statusId: newStatusId,
              statusValue: nextStatus,
            }
          })
        )
      } else {
        toast.error(result.message || 'Failed to update listing status.')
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
              Listings Management
            </h1>
            <p className="text-text-secondary dark:text-gray-400 mt-1">
              View and manage all product listings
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
              placeholder="Search listings by title, seller, model or category..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-surface-dark text-text-main dark:text-white focus:ring-2 focus:ring-primary outline-none"
            />
          </div>
          <div className="bg-white dark:bg-surface-dark rounded-2xl p-6 shadow-sm border border-border-light dark:border-border-dark flex items-center gap-4">
            <div className="flex items-center justify-center size-10 rounded-xl bg-primary/10 text-primary">
              <span className="material-symbols-outlined text-xl">inventory_2</span>
            </div>
            <div>
              <p className="text-2xl font-bold dark:text-white">
                {listings.length}
              </p>
              <p className="text-xs text-text-secondary">
                Total Listings
              </p>
            </div>
          </div>
        </div>

        {/* Listings Table */}
        <div className="bg-white dark:bg-surface-dark rounded-2xl shadow-sm border border-border-light dark:border-border-dark overflow-hidden">
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="flex flex-col items-center gap-4">
                <span className="material-symbols-outlined animate-spin text-5xl text-primary">
                  progress_activity
                </span>
                <p className="text-text-secondary">
                  Loading listings...
                </p>
              </div>
            </div>
          ) : filteredListings.length === 0 ? (
            <div className="flex items-center justify-center py-20">
              <div className="flex flex-col items-center gap-4">
                <span className="material-symbols-outlined text-5xl text-text-secondary/30">
                  {searchQuery ? 'search_off' : 'inventory_2'}
                </span>
                <p className="text-text-secondary font-medium">
                  {searchQuery ? 'No listings found matching your search' : 'No listings found'}
                </p>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 dark:bg-background-dark border-b border-border-light dark:border-border-dark">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase">ID</th>
                    <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase">Title / Condition</th>
                    <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase">Category / Model</th>
                    <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase">Seller</th>
                    <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase">Price (LKR)</th>
                    <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-light dark:divide-border-dark">
                  {filteredListings.map((listing) => (
                    <tr key={listing.id} className="hover:bg-gray-50 dark:hover:bg-background-dark transition-colors">
                      <td className="px-6 py-4 font-bold text-sm dark:text-white">{listing.id}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="size-10 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-xl overflow-hidden">
                            {listing.image !== '📦' ? (
                              <img src={listing.image} alt={listing.name} className="w-full h-full object-cover" />
                            ) : (
                              listing.image
                            )}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-bold dark:text-white truncate max-w-50" title={listing.name}>{listing.name}</span>
                            <span className="text-xs text-text-secondary">{listing.productConditionName}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="text-sm font-medium dark:text-gray-300">{listing.categoryName}</span>
                          <span className="text-xs text-text-secondary">{listing.modelName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="flex items-center justify-center size-6 rounded-full bg-blue-100 text-blue-600 font-bold text-[10px]">
                            {listing.userName.charAt(0).toUpperCase()}
                          </div>
                          <span className="text-sm dark:text-gray-300">{listing.userName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm font-bold text-primary">
                        {listing.basePrice.toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="relative inline-block w-28">
                          <select
                            value={listing.statusId || APP_STATUS.ACTIVE}
                            onChange={(e) => handleStatusChange(listing.id, parseInt(e.target.value))}
                            className={`block w-full appearance-none rounded-full border-2 py-1.5 pl-3 pr-7 text-[10px] font-bold uppercase transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer ${
                              listing.statusId === APP_STATUS.BLOCKED || listing.statusValue?.toLowerCase() === 'sold'
                                ? 'border-red-200 bg-red-50 text-red-600 hover:bg-red-100 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40'
                                : listing.statusId === APP_STATUS.PENDING
                                ? 'border-yellow-200 bg-yellow-50 text-yellow-600 hover:bg-yellow-100 dark:border-yellow-900/50 dark:bg-yellow-900/20 dark:text-yellow-400 dark:hover:bg-yellow-900/40'
                                : 'border-green-200 bg-green-50 text-green-600 hover:bg-green-100 dark:border-green-900/50 dark:bg-green-900/20 dark:text-green-400 dark:hover:bg-green-900/40'
                            }`}
                          >
                            <option value={APP_STATUS.ACTIVE} className="bg-white text-gray-900 dark:bg-surface-dark dark:text-white font-bold">ACTIVE</option>
                            <option value={APP_STATUS.PENDING} className="bg-white text-gray-900 dark:bg-surface-dark dark:text-white font-bold">PENDING</option>
                            <option value={APP_STATUS.BLOCKED} className="bg-white text-gray-900 dark:bg-surface-dark dark:text-white font-bold">BLOCKED</option>
                            {listing.statusId !== APP_STATUS.ACTIVE && listing.statusId !== APP_STATUS.PENDING && listing.statusId !== APP_STATUS.BLOCKED && (
                              <option value={listing.statusId} className="bg-white text-gray-900 dark:bg-surface-dark dark:text-white font-bold" disabled>
                                {listing.statusValue?.toUpperCase() || `STATUS ${listing.statusId}`}
                              </option>
                            )}
                          </select>
                          <div className={`pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2 ${
                            listing.statusId === APP_STATUS.BLOCKED || listing.statusValue?.toLowerCase() === 'sold' ? 'text-red-500' : listing.statusId === APP_STATUS.PENDING ? 'text-yellow-600 dark:text-yellow-500' : 'text-green-500'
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
