import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { DeleteConfirmDialog } from '@/components/delete-confirm-dialog'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { apiFetch } from '@/lib/api'

interface Brand {
  id: number
  name: string
  createdAt: string
  updatedAt: string
}

export function BrandsPage() {
  const [brands, setBrands] = useState<Brand[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [showAddDialog, setShowAddDialog] = useState(false)
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null)
  const [deletingBrand, setDeletingBrand] = useState<Brand | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [formData, setFormData] = useState({
    name: '',
  })

  useEffect(() => {
    loadBrands()
  }, [])

  const loadBrands = async () => {
    try {
      setIsLoading(true)
      const result = await apiFetch<any>('/brand', {
        method: 'GET',
      })
      if (result.status) {
        setBrands(result.data as Brand[])
      } else {
        toast.error(result.message || 'Unable to load brands. Please try again.')
      }
    } catch (error) {
      console.error('Error loading brands:', error)
      toast.error('Network error. Please check your connection and try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const filteredBrands = brands.filter((brand) =>
    brand.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleAddBrand = async () => {
    if (!formData.name.trim()) {
      toast.error('Brand name is required')
      return
    }

    try {
      setIsSubmitting(true)
      const result = await apiFetch<any>('/brand', {
        method: 'POST',
        body: JSON.stringify({ name: formData.name.trim() }),
      })
      if (result.status) {
        toast.success('Brand added successfully!')
        setFormData({ name: '' })
        setShowAddDialog(false)
        await loadBrands()
      } else {
        toast.error(result.message || 'Unable to add brand. Please try again.')
      }
    } catch (error) {
      console.error('Error adding brand:', error)
      toast.error('Network error. Please check your connection and try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEditBrand = async () => {
    if (!editingBrand || !formData.name.trim()) {
      toast.error('Brand name is required')
      return
    }

    try {
      setIsSubmitting(true)
      const result = await apiFetch<any>(`/brand?id=${editingBrand.id}`, {
        method: 'PUT',
        body: JSON.stringify({ name: formData.name.trim() }),
      })
      if (result.status) {
        toast.success('Brand updated successfully!')
        setEditingBrand(null)
        setFormData({ name: '' })
        await loadBrands()
      } else {
        toast.error(result.message || 'Unable to update brand. Please try again.')
      }
    } catch (error) {
      console.error('Error updating brand:', error)
      toast.error('Network error. Please check your connection and try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteBrand = async () => {
    if (!deletingBrand) return

    try {
      const result = await apiFetch<any>(`/brand?id=${deletingBrand.id}`, {
        method: 'DELETE',
      })
      if (result.status) {
        toast.success('Brand deleted successfully!')
        setDeletingBrand(null)
        await loadBrands()
      } else {
        toast.error(result.message || 'Unable to delete brand. Please try again.')
      }
    } catch (error) {
      console.error('Error deleting brand:', error)
      toast.error('Network error. Please check your connection and try again.')
    }
  }

  const openEditDialog = (brand: Brand) => {
    setEditingBrand(brand)
    setFormData({ name: brand.name })
  }

  const closeDialog = () => {
    setShowAddDialog(false)
    setEditingBrand(null)
    setFormData({ name: '' })
  }

  const isDialogOpen = showAddDialog || !!editingBrand

  return (
    <div className="w-full">
      {/* Header */}
      <div className="border-b border-border-light/50 dark:border-border-dark bg-surface-light dark:bg-surface-dark">
        <div className="px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-extrabold text-text-main-light dark:text-text-main-dark tracking-tight">
                Brand Management
              </h1>
              <p className="text-text-secondary-light dark:text-text-secondary-dark mt-1">
                Manage all brands available on your platform
              </p>
            </div>
            <button
              onClick={() => setShowAddDialog(true)}
              className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white font-bold px-6 py-3 rounded-full shadow-lg shadow-primary/30 transition-all hover:scale-[1.02]"
            >
              <span className="material-symbols-outlined">add</span>
              Add Brand
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-6 lg:px-8 py-8">
        {/* Search & Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
          <div className="lg:col-span-3">
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-text-secondary-light dark:text-text-secondary-dark">
                search
              </span>
              <input
                type="text"
                placeholder="Search brands..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark text-text-main-light dark:text-text-main-dark placeholder-text-secondary-light/60 focus:ring-2 focus:ring-primary focus:border-primary transition-all shadow-sm outline-none"
              />
            </div>
          </div>
          <div className="bg-surface-light dark:bg-surface-dark rounded-2xl p-6 shadow-card border border-border-light/50 dark:border-border-dark">
            <div className="flex items-center gap-3 mb-2">
              <div className="flex items-center justify-center size-10 rounded-xl bg-primary/10 text-primary">
                <span className="material-symbols-outlined text-xl">label</span>
              </div>
              <h3 className="text-2xl font-bold text-text-main-light dark:text-text-main-dark">
                {brands.length}
              </h3>
            </div>
            <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark font-medium">
              Total Brands
            </p>
          </div>
        </div>

        {/* Brands Table */}
        <div className="bg-surface-light dark:bg-surface-dark rounded-2xl shadow-card border border-border-light/50 dark:border-border-dark overflow-hidden">
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="flex flex-col items-center gap-4">
                <span className="material-symbols-outlined animate-spin text-5xl text-primary">
                  progress_activity
                </span>
                <p className="text-text-secondary-light dark:text-text-secondary-dark font-medium">
                  Loading brands...
                </p>
              </div>
            </div>
          ) : filteredBrands.length === 0 ? (
            <div className="flex items-center justify-center py-20">
              <div className="flex flex-col items-center gap-4">
                <span className="material-symbols-outlined text-5xl text-text-secondary-light/30 dark:text-text-secondary-dark/30">
                  {searchQuery ? 'search_off' : 'inventory_2'}
                </span>
                <p className="text-text-secondary-light dark:text-text-secondary-dark font-medium">
                  {searchQuery ? 'No brands found matching your search' : 'No brands yet'}
                </p>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-background-light dark:bg-background-dark border-b border-border-light dark:border-border-dark">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-text-secondary-light dark:text-text-secondary-dark uppercase tracking-wider">ID</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-text-secondary-light dark:text-text-secondary-dark uppercase tracking-wider">Brand Name</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-text-secondary-light dark:text-text-secondary-dark uppercase tracking-wider">Created At</th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-text-secondary-light dark:text-text-secondary-dark uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-light dark:divide-border-dark">
                  {filteredBrands.map((brand) => (
                    <tr key={brand.id} className="hover:bg-background-light dark:hover:bg-background-dark transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-text-main-light dark:text-text-main-dark">{brand.id}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center justify-center size-10 rounded-xl bg-primary/10 text-primary font-bold">
                            {brand.name.charAt(0)}
                          </div>
                          <span className="font-bold text-text-main-light dark:text-text-main-dark">{brand.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary-light dark:text-text-secondary-dark">
                        {new Date(brand.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <button onClick={() => openEditDialog(brand)} className="p-2 rounded-lg hover:bg-background-light dark:hover:bg-background-dark text-text-secondary-light hover:text-primary transition-colors">
                            <span className="material-symbols-outlined text-xl">edit</span>
                          </button>
                          <button onClick={() => setDeletingBrand(brand)} className="p-2 rounded-lg hover:bg-background-light dark:hover:bg-background-dark text-text-secondary-light hover:text-red-500 transition-colors">
                            <span className="material-symbols-outlined text-xl">delete</span>
                          </button>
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

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={(open) => !open && closeDialog()}>
        <DialogContent className="sm:max-w-106.25 bg-white dark:bg-surface-dark border-gray-100 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-text-main dark:text-white">
              {editingBrand ? 'Edit Brand' : 'Add New Brand'}
            </DialogTitle>
            <DialogDescription className="text-text-secondary dark:text-gray-400">
              {editingBrand ? 'Update the brand information below.' : 'Add a new brand to your platform.'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-text-main dark:text-white ml-1">Brand Name</label>
              <input
                type="text"
                placeholder="e.g. Apple, Samsung"
                value={formData.name}
                onChange={(e) => setFormData({ name: e.target.value })}
                className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-text-main dark:text-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                autoFocus
              />
            </div>
          </div>

          <DialogFooter className="flex gap-4 sm:justify-end w-full mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={closeDialog}
              className="flex-1 h-12 rounded-xl border-gray-200 dark:border-gray-600 font-bold text-text-secondary hover:bg-gray-50 dark:hover:bg-gray-800 transition-all"
            >
              Cancel
            </Button>
            <Button
              onClick={editingBrand ? handleEditBrand : handleAddBrand}
              disabled={isSubmitting || !formData.name.trim()}
              className="flex-1 h-12 bg-primary hover:bg-primary-hover text-white font-bold rounded-xl shadow-lg shadow-primary/20 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <span className="material-symbols-outlined animate-spin">progress_activity</span>
              ) : (
                editingBrand ? 'Update' : 'Add Brand'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <DeleteConfirmDialog
        isOpen={!!deletingBrand}
        onClose={() => setDeletingBrand(null)}
        onConfirm={handleDeleteBrand}
        title="Delete Brand?"
        description={`Are you sure you want to delete "${deletingBrand?.name}"? This action cannot be undone.`}
      />
    </div>
  )
}
