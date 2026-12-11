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

interface Model {
  id: number
  name: string
  brandId: number
  brandName: string
  createdAt: string
  updatedAt: string
}

interface Brand {
  id: number
  name: string
}

export function ModelsPage() {
  const [models, setModels] = useState<Model[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [showAddDialog, setShowAddDialog] = useState(false)
  const [editingModel, setEditingModel] = useState<Model | null>(null)
  const [deletingModel, setDeletingModel] = useState<Model | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterBrand, setFilterBrand] = useState('')
  const [formData, setFormData] = useState({
    name: '',
    brandId: '',
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setIsLoading(true)
      const [modelsResult, brandsResult] = await Promise.all([
        apiFetch<any>('/model', { method: 'GET' }),
        apiFetch<any>('/brand', { method: 'GET' })
      ])

      if (modelsResult.status) setModels(modelsResult.data as Model[])
      if (brandsResult.status) setBrands(brandsResult.data as Brand[])
      
    } catch (error) {
      console.error('Error loading data:', error)
      toast.error('Network error. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const filteredModels = models.filter((model) => {
    const matchesSearch = model.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      model.brandName.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesBrand = !filterBrand || model.brandName === filterBrand
    return matchesSearch && matchesBrand
  })

  const handleAddModel = async () => {
    if (!formData.name.trim() || !formData.brandId) {
      toast.error('Model name and Brand are required')
      return
    }

    try {
      setIsSubmitting(true)
      const result = await apiFetch<any>('/model', {
        method: 'POST',
        body: JSON.stringify({ name: formData.name.trim(), brandId: parseInt(formData.brandId) }),
      })
      if (result.status) {
        toast.success('Model added successfully!')
        closeDialog()
        await loadData()
      } else {
        toast.error(result.message || 'Failed to add model')
      }
    } catch (error) {
      toast.error('Network error. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEditModel = async () => {
    if (!editingModel || !formData.name.trim() || !formData.brandId) {
      toast.error('Model name and Brand are required')
      return
    }

    try {
      setIsSubmitting(true)
      const result = await apiFetch<any>(`/model?id=${editingModel.id}`, {
        method: 'PUT',
        body: JSON.stringify({ name: formData.name.trim(), brandId: parseInt(formData.brandId) }),
      })
      if (result.status) {
        toast.success('Model updated successfully!')
        closeDialog()
        await loadData()
      } else {
        toast.error(result.message || 'Failed to update model')
      }
    } catch (error) {
      toast.error('Network error. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteModel = async () => {
    if (!deletingModel) return

    try {
      const result = await apiFetch<any>(`/model?id=${deletingModel.id}`, {
        method: 'DELETE',
      })
      if (result.status) {
        toast.success('Model deleted successfully!')
        setDeletingModel(null)
        await loadData()
      } else {
        toast.error(result.message || 'Failed to delete model')
      }
    } catch (error) {
      toast.error('Network error. Please try again.')
    }
  }

  const openEditDialog = (model: Model) => {
    setEditingModel(model)
    setFormData({ name: model.name, brandId: model.brandId.toString() })
  }

  const closeDialog = () => {
    setShowAddDialog(false)
    setEditingModel(null)
    setFormData({ name: '', brandId: '' })
  }

  const isDialogOpen = showAddDialog || !!editingModel

  return (
    <div className="w-full">
      <div className="border-b border-border-light/50 dark:border-border-dark bg-surface-light dark:bg-surface-dark">
        <div className="px-6 lg:px-8 py-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-text-main-light dark:text-text-main-dark">Model Management</h1>
            <p className="text-text-secondary dark:text-gray-400 mt-1">Manage platform product models</p>
          </div>
          <button onClick={() => setShowAddDialog(true)} className="bg-primary hover:bg-primary-hover text-white font-bold px-6 py-3 rounded-full shadow-lg transition-all hover:scale-105 flex items-center gap-2">
            <span className="material-symbols-outlined">add</span> Add Model
          </button>
        </div>
      </div>

      <div className="px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-8">
          <div className="lg:col-span-2 relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-gray-400">search</span>
            <input
              type="text"
              placeholder="Search models..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-surface-dark text-text-main dark:text-white focus:ring-2 focus:ring-primary outline-none"
            />
          </div>
          <div className="lg:col-span-2">
            <select
              value={filterBrand}
              onChange={(e) => setFilterBrand(e.target.value)}
              className="w-full rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-surface-dark text-text-main dark:text-white px-4 py-3.5 focus:ring-2 focus:ring-primary outline-none appearance-none"
            >
              <option value="">All Brands</option>
              {brands.map(b => <option key={b.id} value={b.name}>{b.name}</option>)}
            </select>
          </div>
          <div className="bg-white dark:bg-surface-dark rounded-2xl p-6 shadow-sm border border-border-light dark:border-border-dark flex items-center gap-4">
            <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center"><span className="material-symbols-outlined">category</span></div>
            <div>
              <p className="text-2xl font-bold dark:text-white">{models.length}</p>
              <p className="text-xs text-text-secondary">Total Models</p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-surface-dark rounded-2xl shadow-sm border border-border-light dark:border-border-dark overflow-hidden">
          {isLoading ? (
            <div className="py-20 flex flex-col items-center gap-4"><span className="material-symbols-outlined animate-spin text-5xl text-primary">progress_activity</span><p className="text-text-secondary">Loading models...</p></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 dark:bg-background-dark border-b border-border-light dark:border-border-dark">
                  <tr>
                    <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase">ID</th>
                    <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase">Model Name</th>
                    <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase">Brand</th>
                    <th className="px-6 py-4 text-xs font-bold text-text-secondary uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-light dark:divide-border-dark">
                  {filteredModels.map((m) => (
                    <tr key={m.id} className="hover:bg-gray-50 dark:hover:bg-background-dark transition-colors">
                      <td className="px-6 py-4 font-bold text-sm dark:text-white">{m.id}</td>
                      <td className="px-6 py-4 font-bold dark:text-white">{m.name}</td>
                      <td className="px-6 py-4"><span className="px-3 py-1 rounded-full text-xs font-bold bg-primary/10 text-primary">{m.brandName}</span></td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button onClick={() => openEditDialog(m)} className="p-2 rounded-lg hover:bg-primary/10 text-text-secondary hover:text-primary transition-colors"><span className="material-symbols-outlined text-xl">edit</span></button>
                          <button onClick={() => setDeletingModel(m)} className="p-2 rounded-lg hover:bg-red-100 text-text-secondary hover:text-red-500 transition-colors"><span className="material-symbols-outlined text-xl">delete</span></button>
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

      {/* Dialogs */}
      <Dialog open={isDialogOpen} onOpenChange={(open) => !open && closeDialog()}>
        <DialogContent className="sm:max-w-106.25 bg-white dark:bg-surface-dark border-gray-100 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold dark:text-white">
              {editingModel ? 'Edit Model' : 'Add New Model'}
            </DialogTitle>
            <DialogDescription className="text-text-secondary dark:text-gray-400">
              {editingModel ? 'Update the model information below.' : 'Add a new model to your platform.'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-bold dark:text-white">Model Name</label>
              <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-gray-800 dark:text-white focus:ring-2 focus:ring-primary outline-none" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold dark:text-white">Brand</label>
              <select value={formData.brandId} onChange={e => setFormData({...formData, brandId: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-gray-800 dark:text-white focus:ring-2 focus:ring-primary outline-none">
                <option value="">Select Brand</option>
                {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
          </div>
          
          <DialogFooter className="flex gap-4 sm:justify-end w-full mt-4">
            <Button variant="outline" onClick={closeDialog} className="flex-1 h-12 rounded-xl border font-bold text-text-secondary hover:bg-gray-50">
              Cancel
            </Button>
            <Button onClick={editingModel ? handleEditModel : handleAddModel} disabled={isSubmitting} className="flex-1 h-12 bg-primary hover:bg-primary-hover text-white font-bold rounded-xl shadow-lg disabled:opacity-50">
              {isSubmitting ? 'Processing...' : (editingModel ? 'Update' : 'Add Model')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        isOpen={!!deletingModel}
        onClose={() => setDeletingModel(null)}
        onConfirm={handleDeleteModel}
        title="Delete Model?"
        description={`Delete "${deletingModel?.name}"? This cannot be undone.`}
      />
    </div>
  )
}
