import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Link, useNavigate } from 'react-router-dom'
import { DeleteConfirmDialog } from '@/components/delete-confirm-dialog'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { apiFetch, backendBaseUrl } from '@/lib/api'
import { APP_STATUS } from '@/lib/constants'
import { useAuth } from '@/context/auth-context'

interface Listing {
  id: string
  title: string
  category: string
  price: number
  brand: string
  model: string
  condition: string
  views: number
  favorites: number
  status: 'active' | 'pending' | 'sold' | 'inactive' | 'blocked'
  statusId?: number
  modelId?: number
  productConditionId?: number
  categoryId?: number
  userId?: number
  contactNo?: string
  description?: string
  createdAt: string
  image: string
  images?: { id: number; url: string; isPrimary: boolean }[]
  stock: number
}

const apiToListingStatus = (status: string | number | undefined): Listing['status'] => {
  const normalized = typeof status === 'string' ? status.toLowerCase() : ''

  if (normalized.includes('blocked')) return 'blocked'
  if (normalized.includes('pending')) return 'pending'
  if (normalized.includes('sold')) return 'sold'
  if (normalized.includes('inactive')) return 'inactive'
  return 'active'
}

const normalizeProduct = (product: any): Listing => {
  const statusValue = product?.statusValue ?? product?.status ?? 'active'
  const statusId = Number(product?.statusId ?? APP_STATUS.ACTIVE)

  return {
    id: String(product?.id ?? product?.listingId ?? 'new-listing'),
    title: String(product?.name ?? product?.title ?? 'Untitled listing'),
    category: String(product?.categoryName ?? product?.category ?? 'General'),
    price: Number(product?.basePrice ?? product?.price ?? 0),
    brand: String(product?.brand ?? product?.modelName ?? 'Unknown brand'),
    model: String(product?.modelName ?? product?.model ?? 'Unknown model'),
    condition: String(product?.productConditionName ?? product?.condition ?? 'Unknown'),
    views: Number(product?.views ?? 0),
    favorites: Number(product?.favorites ?? 0),
    status: apiToListingStatus(statusValue || statusId),
    statusId,
    modelId: Number(product?.modelId ?? 0),
    productConditionId: Number(product?.productConditionId ?? 0),
    categoryId: Number(product?.categoryId ?? 0),
    userId: Number(product?.userId ?? 0),
    contactNo: String(product?.contactNo ?? ''),
    description: String(product?.description ?? ''),
    createdAt: String(product?.createdAt ?? new Date().toISOString()),
    image: product?.images?.find((img: any) => img.isPrimary)?.url ? `${backendBaseUrl}/${product.images.find((img: any) => img.isPrimary)?.url}` : '📦',
    images: product?.images ?? [],
    stock: Number(product?.stock ?? 1),
  }
}

const extractProductList = (payload: any): any[] => {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload?.products)) return payload.products
  if (Array.isArray(payload?.items)) return payload.items
  return []
}

export function SellerListingsPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [listings, setListings] = useState<Listing[]>([])
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null)
  const [showDetailsDialog, setShowDetailsDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  const statusColors = {
    active: 'bg-green-100 text-green-600',
    pending: 'bg-yellow-100 text-yellow-600',
    sold: 'bg-blue-100 text-blue-600',
    inactive: 'bg-gray-100 text-gray-600',
    blocked: 'bg-red-100 text-red-600',
  }

  const loadListings = async () => {
    if (!user?.id) return
    try {
      setIsLoading(true)
      const result = await apiFetch<any>(`/product/seller?userId=${user.id}`, {
        method: 'GET',
      })
      const products = extractProductList(result)

      if (result.status || products.length > 0 || Array.isArray(result?.data) || Array.isArray(result)) {
        const normalized = products.map(normalizeProduct)
        setListings(normalized)
      } else {
        toast.error(result.message || 'Unable to load your listings.')
      }
    } catch (error) {
      console.error('Error loading listings:', error)
      toast.error('Network error while loading your listings.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (user?.id) {
      loadListings()
    }
  }, [user?.id])

  const fetchListingDetails = async (listingId: string | number) => {
    try {
      const result = await apiFetch<any>(`/product/?id=${listingId}`, {
        method: 'GET',
      })
      const product = result?.data ?? result
      return normalizeProduct(product)
    } catch (error) {
      console.error('Error fetching listing details:', error)
      return null
    }
  }



  const deleteListing = async (listingId: string) => {
    try {
      const result = await apiFetch<any>(`/product/delete?id=${listingId}`, {
        method: 'DELETE',
      })

      if (result.status) {
        toast.success('Listing deleted successfully.')
        setListings((currentListings) => currentListings.filter((listing) => listing.id !== listingId))
        return true
      }

      toast.error(result.message || 'Failed to delete listing.')
      return false
    } catch (error) {
      console.error('Error deleting listing:', error)
      toast.error('Network error. Please try again.')
      return false
    }
  }

  const deleteImage = async (listingId: string, imageId: number) => {
    try {
      await apiFetch(`/product/${listingId}/image/${imageId}`, {
        method: 'DELETE'
      })
      toast.success('Image deleted successfully.')
      const updated = await fetchListingDetails(listingId)
      if (updated) setSelectedListing(updated)
      loadListings()
    } catch (err) {
      toast.error('Failed to delete image.')
    }
  }

  const setMainImage = async (listingId: string, imageId: number) => {
    try {
      await apiFetch(`/product/${listingId}/image/${imageId}/main`, {
        method: 'PUT'
      })
      toast.success('Main image updated.')
      const updated = await fetchListingDetails(listingId)
      if (updated) setSelectedListing(updated)
      loadListings()
    } catch (err) {
      toast.error('Failed to update main image.')
    }
  }

  const filteredListings = listings.filter((listing) =>
    listing.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
    (!filterStatus || listing.status === filterStatus)
  )

  const stats = {
    total: listings.length,
    active: listings.filter((listing) => listing.status === 'active').length,
    sold: listings.filter((listing) => listing.status === 'sold').length,
    views: listings.reduce((sum, listing) => sum + listing.views, 0),
  }

  const closeDialog = () => {
    setShowDetailsDialog(false)
    setShowDeleteDialog(false)
    setSelectedListing(null)
  }

  const handleViewDetails = async (listing: Listing) => {
    const details = await fetchListingDetails(listing.id)
    const nextListing = details ?? listing
    setSelectedListing(nextListing)
    setShowDetailsDialog(true)
  }

  return (
    <div className="w-full">
      <div className="border-b border-border-light/50 dark:border-border-dark bg-surface-light dark:bg-surface-dark">
        <div className="px-6 lg:px-8 py-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-text-main dark:text-white">My Listings</h1>
            <p className="text-text-secondary dark:text-gray-400 mt-1">Manage all your product listings</p>
          </div>
          <Link to="/sell" className="bg-primary hover:bg-primary-hover text-white font-bold px-6 py-3 rounded-full shadow-lg transition-all hover:scale-105 flex items-center gap-2">
            <span className="material-symbols-outlined">add</span> New Listing
          </Link>
        </div>
      </div>

      <div className="px-6 lg:px-8 py-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total', value: stats.total, icon: 'inventory_2', color: 'bg-primary/10 text-primary' },
            { label: 'Active', value: stats.active, icon: 'check_circle', color: 'bg-green-100 text-green-600' },
            { label: 'Sold', value: stats.sold, icon: 'shopping_bag', color: 'bg-blue-100 text-blue-600' },
            { label: 'Views', value: stats.views, icon: 'visibility', color: 'bg-purple-100 text-purple-600' },
          ].map((stat) => (
            <div key={stat.label} className="bg-white dark:bg-surface-dark p-4 rounded-2xl border border-border-light/50 dark:border-border-dark shadow-sm">
              <div className={`size-10 rounded-lg ${stat.color} flex items-center justify-center mb-3`}><span className="material-symbols-outlined">{stat.icon}</span></div>
              <p className="text-2xl font-bold dark:text-white">{stat.value}</p>
              <p className="text-xs text-text-secondary">{stat.label} Listings</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="flex-1 relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-gray-400">search</span>
            <input type="text" placeholder="Search listings..." value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} className="w-full pl-12 pr-4 py-3 rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-surface-dark text-text-main dark:text-white focus:ring-2 focus:ring-primary outline-none" />
          </div>
          <select value={filterStatus} onChange={(event) => setFilterStatus(event.target.value)} className="px-4 py-3 rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-surface-dark text-text-main dark:text-white outline-none">
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="sold">Sold</option>
            <option value="inactive">Inactive</option>
            <option value="blocked">Blocked</option>
          </select>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-4">
              <span className="material-symbols-outlined animate-spin text-5xl text-primary">progress_activity</span>
              <p className="text-text-secondary">Loading listings...</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredListings.map((listing) => (
              <div key={listing.id} className="bg-white dark:bg-surface-dark rounded-2xl border border-border-light/50 dark:border-border-dark shadow-sm overflow-hidden group hover:shadow-md transition-all">
                <div className="aspect-video bg-gray-50 dark:bg-background-dark flex items-center justify-center text-6xl relative overflow-hidden">
                  {listing.image !== '📦' ? (
                    <img src={listing.image} alt={listing.title} className="w-full h-full object-cover" />
                  ) : (
                    listing.image
                  )}
                  <div className="absolute top-2 right-2"><span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${statusColors[listing.status]}`}>{listing.status}</span></div>
                </div>
                <div className="p-5">
                  <h3 className="font-bold dark:text-white mb-2 line-clamp-1">{listing.title}</h3>
                  <p className="text-xl font-bold text-primary mb-4">LKR {listing.price.toLocaleString()}</p>
                  <div className="flex items-center gap-4 text-xs text-text-secondary mb-6">
                    <span className="flex items-center gap-1"><span className="material-symbols-outlined text-sm">visibility</span> {listing.views}</span>
                    <span className="flex items-center gap-1"><span className="material-symbols-outlined text-sm">favorite</span> {listing.favorites}</span>
                  </div>
                  <div className="flex gap-2 pt-4 border-t border-border-light dark:border-border-dark">
                    <button onClick={() => handleViewDetails(listing)} className="flex-1 py-2 rounded-lg bg-gray-50 dark:bg-background-dark hover:bg-primary/10 text-xs font-bold transition-all">View</button>
                    <button onClick={() => { setSelectedListing(listing); setShowDeleteDialog(true); }} className="flex-1 py-2 rounded-lg bg-gray-50 dark:bg-background-dark hover:bg-red-50 text-red-500 text-xs font-bold transition-all">Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="sm:max-w-lg bg-white dark:bg-surface-dark border-gray-100 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold dark:text-white">Listing Details</DialogTitle>
          </DialogHeader>

          {selectedListing && (
            <div className="space-y-4 py-4">
              <div className="aspect-video bg-gray-50 dark:bg-background-dark rounded-xl flex items-center justify-center text-8xl mb-2 overflow-hidden">
                {selectedListing.image !== '📦' ? (
                  <img src={selectedListing.image} alt={selectedListing.title} className="w-full h-full object-cover" />
                ) : (
                  selectedListing.image
                )}
              </div>
              
              {selectedListing.images && selectedListing.images.length > 0 && (
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {selectedListing.images.map((img) => (
                    <div key={img.id} className="relative min-w-[80px] w-20 h-20 rounded-lg overflow-hidden border border-gray-200 group">
                      <img src={`${backendBaseUrl}/${img.url}`} alt="thumbnail" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1">
                        {!img.isPrimary && (
                          <button onClick={() => setMainImage(selectedListing.id, img.id)} className="text-white bg-primary text-[10px] px-2 py-0.5 rounded-full hover:scale-105 transition-transform">
                            Set Main
                          </button>
                        )}
                        <button onClick={() => deleteImage(selectedListing.id, img.id)} className="text-white bg-red-500 text-[10px] px-2 py-0.5 rounded-full hover:scale-105 transition-transform">
                          Delete
                        </button>
                      </div>
                      {img.isPrimary && (
                        <div className="absolute top-1 right-1 text-primary bg-white rounded-full p-0.5 shadow">
                          <span className="material-symbols-outlined text-[12px]">star</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
              <div className="flex justify-between items-start gap-3">
                <h3 className="text-xl font-bold dark:text-white">{selectedListing.title}</h3>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${statusColors[selectedListing.status]}`}>{selectedListing.status}</span>
              </div>
              <p className="text-2xl font-bold text-primary">LKR {selectedListing.price.toLocaleString()}</p>
              <p className="text-sm text-text-secondary dark:text-gray-300 whitespace-pre-wrap">{selectedListing.description || 'No description available.'}</p>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border-light dark:border-border-dark">
                <div><p className="text-[10px] uppercase text-text-secondary font-bold">Brand</p><p className="font-bold dark:text-white">{selectedListing.brand}</p></div>
                <div><p className="text-[10px] uppercase text-text-secondary font-bold">Model</p><p className="font-bold dark:text-white">{selectedListing.model}</p></div>
                <div><p className="text-[10px] uppercase text-text-secondary font-bold">Condition</p><p className="font-bold dark:text-white">{selectedListing.condition}</p></div>
                <div><p className="text-[10px] uppercase text-text-secondary font-bold">Category</p><p className="font-bold dark:text-white">{selectedListing.category}</p></div>
              </div>
            </div>
          )}

          <div className="flex gap-3 mt-4">
            {selectedListing && (
              <Button onClick={() => {
                setShowDetailsDialog(false)
                navigate(`/sell?editId=${selectedListing.id}`)
              }} className="flex-1 h-12 bg-primary hover:bg-primary-hover text-white font-bold rounded-xl shadow-lg">
                Update Listing
              </Button>
            )}
            <Button onClick={closeDialog} className="flex-1 h-12 bg-muted text-text-main dark:text-white hover:bg-muted/80 font-bold rounded-xl">
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        isOpen={showDeleteDialog}
        onClose={closeDialog}
        onConfirm={async () => {
          if (selectedListing) {
            const success = await deleteListing(selectedListing.id)
            if (success) {
              closeDialog()
            }
          }
        }}
        title="Delete Listing?"
        description="Are you sure you want to delete this listing? This action cannot be undone."
      />
    </div>
  )
}
