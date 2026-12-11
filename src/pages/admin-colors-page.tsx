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

interface Color {
  id: number
  name: string
  hexCode: string
  productsCount: number
  createdAt: string
  status: 'active' | 'inactive'
}

export function ColorsPage() {
  const [colors, setColors] = useState<Color[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [showAddDialog, setShowAddDialog] = useState(false)
  const [editingColor, setEditingColor] = useState<Color | null>(null)
  const [deletingColor, setDeletingColor] = useState<Color | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [formData, setFormData] = useState({
    name: '',
    hexCode: '#000000',
  })

  useEffect(() => {
    loadColors()
  }, [])

  const loadColors = async () => {
    try {
      const result = await apiFetch<any>('/color', { method: 'GET' })
      if (result.status) {
        setColors(result.data as Color[])
      } else {
        toast.error(result.message || 'Failed to load colors')
      }
    } catch (error) {
      console.error('Error loading colors:', error)
      toast.error('Network error. Please try again.')
    }
  }

  const filteredColors = colors.filter((color) =>
    color.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    color.hexCode.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleAddColor = async () => {
    if (!formData.name.trim() || !/^#[0-9A-F]{6}$/i.test(formData.hexCode)) {
      toast.error('Valid name and hex code are required')
      return
    }

    try {
      setIsSubmitting(true)
      const result = await apiFetch<any>('/color', {
        method: 'POST',
        body: JSON.stringify({ name: formData.name.trim(), hexCode: formData.hexCode.toUpperCase() }),
      })
      if (result.status) {
        toast.success('Color added successfully!')
        closeDialog()
        await loadColors()
      } else {
        toast.error(result.message || 'Failed to add color')
      }
    } catch (error) {
      toast.error('Network error. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEditColor = async () => {
    if (!editingColor || !formData.name.trim() || !/^#[0-9A-F]{6}$/i.test(formData.hexCode)) {
      toast.error('Valid name and hex code are required')
      return
    }

    try {
      setIsSubmitting(true)
      const result = await apiFetch<any>(`/color?id=${editingColor.id}`, {
        method: 'PUT',
        body: JSON.stringify({ name: formData.name.trim(), hexCode: formData.hexCode.toUpperCase() }),
      })
      if (result.status) {
        toast.success('Color updated successfully!')
        closeDialog()
        await loadColors()
      } else {
        toast.error(result.message || 'Failed to update color')
      }
    } catch (error) {
      toast.error('Network error. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteColor = async () => {
    if (!deletingColor) return

    try {
      const result = await apiFetch<any>(`/color?id=${deletingColor.id}`, { method: 'DELETE' })
      if (result.status) {
        toast.success('Color deleted!')
        setDeletingColor(null)
        await loadColors()
      } else {
        toast.error(result.message || 'Failed to delete color')
      }
    } catch (error) {
      toast.error('Network error')
    }
  }

  const openEditDialog = (color: Color) => {
    setEditingColor(color)
    setFormData({ name: color.name, hexCode: color.hexCode })
  }

  const closeDialog = () => {
    setShowAddDialog(false)
    setEditingColor(null)
    setFormData({ name: '', hexCode: '#000000' })
  }

  const isDialogOpen = showAddDialog || !!editingColor

  return (
    <div className="w-full">
      <div className="border-b border-border-light/50 dark:border-border-dark bg-surface-light dark:bg-surface-dark">
        <div className="px-6 lg:px-8 py-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-extrabold text-text-main-light dark:text-text-main-dark">Color Management</h1>
            <p className="text-text-secondary dark:text-gray-400 mt-1">Manage platform product colors</p>
          </div>
          <button onClick={() => setShowAddDialog(true)} className="bg-primary hover:bg-primary-hover text-white font-bold px-6 py-3 rounded-full shadow-lg transition-all hover:scale-105 flex items-center gap-2">
            <span className="material-symbols-outlined">add</span> Add Color
          </button>
        </div>
      </div>

      <div className="px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
          <div className="lg:col-span-3 relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-gray-400">search</span>
            <input
              type="text"
              placeholder="Search colors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-surface-dark text-text-main dark:text-white focus:ring-2 focus:ring-primary outline-none"
            />
          </div>
          <div className="bg-white dark:bg-surface-dark rounded-2xl p-6 shadow-sm border border-border-light dark:border-border-dark flex items-center gap-4">
            <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center"><span className="material-symbols-outlined">palette</span></div>
            <div>
              <p className="text-2xl font-bold dark:text-white">{colors.length}</p>
              <p className="text-xs text-text-secondary">Total Colors</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredColors.map((c) => (
            <div key={c.id} className="bg-white dark:bg-surface-dark rounded-2xl p-6 shadow-sm border border-border-light dark:border-border-dark hover:shadow-md transition-all group">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="size-16 rounded-2xl shadow-sm border group-hover:scale-110 transition-transform" style={{ backgroundColor: c.hexCode }}></div>
                  <div>
                    <h3 className="font-bold dark:text-white">{c.name}</h3>
                    <p className="text-xs font-mono text-text-secondary">{c.hexCode}</p>
                  </div>
                </div>
                <div className={`px-2.5 py-1 rounded-full text-xs font-bold ${c.status === 'active' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'}`}>{c.status || 'active'}</div>
              </div>
              <div className="flex gap-2 pt-4 border-t border-border-light dark:border-border-dark">
                <button onClick={() => openEditDialog(c)} className="flex-1 py-2 rounded-lg bg-gray-50 dark:bg-background-dark hover:bg-primary/10 text-text-secondary hover:text-primary transition-all text-sm font-bold">Edit</button>
                <button onClick={() => setDeletingColor(c)} className="flex-1 py-2 rounded-lg bg-gray-50 dark:bg-background-dark hover:bg-red-50 text-text-secondary hover:text-red-500 transition-all text-sm font-bold">Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={(open) => !open && closeDialog()}>
        <DialogContent className="sm:max-w-[425px] bg-white dark:bg-surface-dark border-gray-100 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold dark:text-white">
              {editingColor ? 'Edit Color' : 'Add New Color'}
            </DialogTitle>
            <DialogDescription className="text-text-secondary dark:text-gray-400">
              {editingColor ? 'Update the color information below.' : 'Add a new color to your platform.'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-bold dark:text-white">Color Name</label>
              <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full h-12 px-4 rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-gray-800 dark:text-white focus:ring-2 focus:ring-primary outline-none" placeholder="e.g. Navy Blue" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold dark:text-white">Color Code</label>
              <div className="flex gap-2">
                <input type="text" value={formData.hexCode} onChange={e => setFormData({...formData, hexCode: e.target.value})} className="flex-1 h-12 px-4 rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-gray-800 dark:text-white focus:ring-2 focus:ring-primary outline-none font-mono" placeholder="#000000" />
                <input type="color" value={formData.hexCode} onChange={e => setFormData({...formData, hexCode: e.target.value})} className="size-12 rounded-xl border border-border-light cursor-pointer" />
              </div>
            </div>
          </div>
          
          <DialogFooter className="flex gap-4 sm:justify-end w-full mt-4">
            <Button variant="outline" onClick={closeDialog} className="flex-1 h-12 rounded-xl border font-bold text-text-secondary hover:bg-gray-50">
              Cancel
            </Button>
            <Button onClick={editingColor ? handleEditColor : handleAddColor} disabled={isSubmitting} className="flex-1 h-12 bg-primary hover:bg-primary-hover text-white font-bold rounded-xl shadow-lg disabled:opacity-50">
              {isSubmitting ? 'Processing...' : (editingColor ? 'Update' : 'Add Color')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        isOpen={!!deletingColor}
        onClose={() => setDeletingColor(null)}
        onConfirm={handleDeleteColor}
        title="Delete Color?"
        description={`Are you sure you want to delete "${deletingColor?.name}"? This action cannot be undone.`}
      />
    </div>
  )
}
