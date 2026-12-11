import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import * as LucideIcons from 'lucide-react'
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

type LucideIconComponent = React.ComponentType<{ size?: number }>

interface Category {
  id: number
  name: string
  icon: string
  productsCount: number
  createdAt: string
  status: 'active' | 'inactive'
}

const POPULAR_ICONS = [
  'Camera', 'Smartphone', 'Laptop', 'Gamepad2', 'Watch', 'Headphones',
  'Tv', 'Monitor', 'Keyboard', 'Mouse', 'Speaker', 'Mic',
  'Shirt', 'ShoppingBag', 'Package', 'Home', 'Car', 'Bike',
  'Book', 'Briefcase', 'Heart', 'Star', 'Gift', 'Music',
  'Coffee', 'Pizza', 'Utensils', 'Dumbbell', 'Palette', 'Wrench',
  'Scissors', 'Paintbrush', 'Glasses', 'Baby', 'Dog', 'Cat', 'Activity'
]

export function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [showAddDialog, setShowAddDialog] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [iconSearch, setIconSearch] = useState('')
  const [formData, setFormData] = useState({
    name: '',
    icon: 'Package',
  })

  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    try {
      setLoading(true)
      const result = await apiFetch<any>('/category', {
        method: 'GET',
      })
      if (result.status) {
        setCategories(result.data as Category[])
      } else {
        toast.error(result.message || 'Failed to fetch categories')
      }
    } catch (error) {
      console.error('Error loading categories:', error)
      toast.error('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleAddCategory = async () => {
    if (!formData.name.trim()) {
      toast.error('Please enter a category name')
      return
    }

    try {
      setIsSubmitting(true)
      const result = await apiFetch<any>('/category', {
        method: 'POST',
        body: JSON.stringify({ name: formData.name.trim(), icon: formData.icon }),
      })
      if (result.status) {
        toast.success('Category added successfully!')
        closeDialog()
        await fetchCategories()
      } else {
        toast.error(result.message || 'Failed to add category')
      }
    } catch (error) {
      toast.error('Network error. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEditCategory = async () => {
    if (!editingCategory || !formData.name.trim()) {
      toast.error('Please enter a category name')
      return
    }

    try {
      setIsSubmitting(true)
      const result = await apiFetch<any>(`/category?id=${editingCategory.id}`, {
        method: 'PUT',
        body: JSON.stringify({ name: formData.name.trim(), icon: formData.icon }),
      })
      if (result.status) {
        toast.success('Category updated successfully!')
        closeDialog()
        await fetchCategories()
      } else {
        toast.error(result.message || 'Failed to update category')
      }
    } catch (error) {
      toast.error('Network error. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteCategory = async () => {
    if (!deletingCategory) return

    try {
      const result = await apiFetch<any>(`/category?id=${deletingCategory.id}`, {
        method: 'DELETE',
      })
      if (result.status) {
        toast.success('Category deleted successfully!')
        setDeletingCategory(null)
        await fetchCategories()
      } else {
        toast.error(result.message || 'Failed to delete category')
      }
    } catch (error) {
      toast.error('Network error. Please try again.')
    }
  }

  const openEditDialog = (category: Category) => {
    setEditingCategory(category)
    setFormData({ name: category.name, icon: category.icon })
  }

  const closeDialog = () => {
    setShowAddDialog(false)
    setEditingCategory(null)
    setFormData({ name: '', icon: 'Package' })
    setIconSearch('')
  }

  const isDialogOpen = showAddDialog || !!editingCategory

  return (
    <div className="w-full">
      {/* Header */}
      <div className="border-b border-border-light/50 dark:border-border-dark bg-surface-light dark:bg-surface-dark">
        <div className="px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-extrabold text-text-main-light dark:text-text-main-dark tracking-tight">
                Category Management
              </h1>
              <p className="text-text-secondary-light dark:text-text-secondary-dark mt-1">
                Manage all product categories on your platform
              </p>
            </div>
            <button
              onClick={() => setShowAddDialog(true)}
              className="flex items-center gap-2 bg-primary hover:bg-primary-hover text-white font-bold px-6 py-3 rounded-full shadow-lg shadow-primary/30 transition-all hover:scale-[1.02]"
            >
              <span className="material-symbols-outlined">add</span>
              Add Category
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
                placeholder="Search categories..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark text-text-main-light dark:text-text-main-dark placeholder-text-secondary-light/60 focus:ring-2 focus:ring-primary focus:border-primary transition-all shadow-sm outline-none"
              />
            </div>
          </div>
          <div className="bg-surface-light dark:bg-surface-dark rounded-2xl p-6 shadow-card border border-border-light/50 dark:border-border-dark">
            <div className="flex items-center gap-3 mb-2">
              <div className="flex items-center justify-center size-10 rounded-xl bg-primary/10 text-primary">
                <span className="material-symbols-outlined text-xl">widgets</span>
              </div>
              <h3 className="text-2xl font-bold text-text-main-light dark:text-text-main-dark">
                {categories.length}
              </h3>
            </div>
            <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark font-medium">
              Total Categories
            </p>
          </div>
        </div>

        {/* Categories Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="flex flex-col items-center gap-3">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              <p className="text-text-secondary-light dark:text-text-secondary-dark">Loading categories...</p>
            </div>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-20">
            <span className="material-symbols-outlined text-6xl text-text-secondary-light/30 dark:text-text-secondary-dark/30 mb-4">
              widgets
            </span>
            <h3 className="text-xl font-bold text-text-main-light dark:text-text-main-dark mb-2">
              No categories found
            </h3>
            <p className="text-text-secondary-light dark:text-text-secondary-dark mb-6">
              {searchQuery ? "Try adjusting your search" : "Get started by adding your first category"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredCategories.map((category) => (
            <div
              key={category.id}
              className="bg-surface-light dark:bg-surface-dark rounded-2xl p-6 shadow-card border border-border-light/50 dark:border-border-dark hover:shadow-hover transition-all group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center justify-center size-16 rounded-2xl bg-primary/10 text-primary group-hover:scale-110 transition-transform">
                  {(() => {
                    const IconComponent = (LucideIcons as unknown as Record<string, LucideIconComponent>)[category.icon] || LucideIcons.Package;
                    return <IconComponent size={40} />;
                  })()}
                </div>
                <div className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                    category.status === "active"
                      ? "bg-green-500/10 text-green-500"
                      : "bg-gray-500/10 text-gray-500"
                  }`}
                >
                  {category.status || 'active'}
                </div>
              </div>

              <h3 className="text-lg font-bold text-text-main-light dark:text-text-main-dark mb-2">
                {category.name}
              </h3>

              <div className="flex items-center gap-2 text-sm text-text-secondary-light dark:text-text-secondary-dark mb-4">
                <span className="material-symbols-outlined text-base">inventory_2</span>
                <span>{category.productsCount || 0} products</span>
              </div>

              <div className="flex gap-2 pt-4 border-t border-border-light dark:border-border-dark">
                <button
                  onClick={() => openEditDialog(category)}
                  className="flex-1 px-3 py-2 rounded-lg bg-background-light dark:bg-background-dark hover:bg-primary/10 dark:hover:bg-primary/20 text-text-secondary-light dark:text-text-secondary-dark hover:text-primary transition-all text-sm font-bold"
                >
                  Edit
                </button>
                <button
                  onClick={() => setDeletingCategory(category)}
                  className="flex-1 px-3 py-2 rounded-lg bg-background-light dark:bg-background-dark hover:bg-red-500/10 text-text-secondary-light dark:text-text-secondary-dark hover:text-red-500 transition-all text-sm font-bold"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
        )}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={(open) => !open && closeDialog()}>
        <DialogContent className="sm:max-w-106.25 bg-white dark:bg-surface-dark border-gray-100 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-text-main dark:text-white">
              {editingCategory ? "Edit Category" : "Add New Category"}
            </DialogTitle>
            <DialogDescription className="text-text-secondary dark:text-gray-400">
              {editingCategory ? "Update the category information below." : "Add a new category to your platform."}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-text-main dark:text-white ml-1">Category Name</label>
              <input
                type="text"
                placeholder="e.g. Electronics, Fashion"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full h-12 px-4 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-text-main dark:text-white focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                autoFocus
              />
            </div>
            
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-text-main dark:text-white ml-1">Select Icon</label>
              
              {/* Selected Icon Preview */}
              <div className="flex items-center gap-3 p-4 rounded-xl bg-background-light dark:bg-background-dark border border-gray-100 dark:border-gray-700">
                <div className="flex items-center justify-center size-12 rounded-xl bg-primary/10 text-primary">
                  {(() => {
                    const IconComponent = (LucideIcons as unknown as Record<string, LucideIconComponent>)[formData.icon] || LucideIcons.Package;
                    return <IconComponent size={28} />;
                  })()}
                </div>
                <div>
                  <p className="text-sm font-bold text-text-main dark:text-white">{formData.icon}</p>
                  <p className="text-xs text-text-secondary dark:text-gray-400">Selected icon</p>
                </div>
              </div>

              {/* Icon Search */}
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <LucideIcons.Search size={18} />
                </span>
                <input
                  type="text"
                  placeholder="Search icons..."
                  value={iconSearch}
                  onChange={(e) => setIconSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-600 bg-background-light/30 dark:bg-background-dark text-text-main dark:text-white text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                />
              </div>

              {/* Icon Grid */}
              <div className="max-h-60 overflow-y-auto rounded-xl border border-gray-200 dark:border-gray-600 bg-background-light/30 dark:bg-background-dark p-3">
                <div className="grid grid-cols-6 gap-2">
                  {POPULAR_ICONS
                    .filter(icon => icon.toLowerCase().includes(iconSearch.toLowerCase()))
                    .map((iconName) => {
                      const IconComponent = (LucideIcons as unknown as Record<string, LucideIconComponent>)[iconName];
                      if (!IconComponent) return null;
                      const isSelected = formData.icon === iconName;
                      return (
                        <button
                          key={iconName}
                          type="button"
                          onClick={() => setFormData({ ...formData, icon: iconName })}
                          className={`flex items-center justify-center size-10 rounded-lg transition-all ${
                            isSelected
                              ? "bg-primary text-white shadow-lg scale-105"
                              : "bg-white dark:bg-surface-dark hover:bg-primary/10 dark:hover:bg-primary/20 text-text-main dark:text-white"
                          }`}
                          title={iconName}
                        >
                          <IconComponent size={20} />
                        </button>
                      );
                    })}
                </div>
              </div>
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
              onClick={editingCategory ? handleEditCategory : handleAddCategory}
              disabled={isSubmitting || !formData.name.trim()}
              className="flex-1 h-12 bg-primary hover:bg-primary-hover text-white font-bold rounded-xl shadow-lg shadow-primary/20 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <span className="material-symbols-outlined animate-spin">progress_activity</span>
              ) : (
                editingCategory ? "Update" : "Add Category"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        isOpen={!!deletingCategory}
        onClose={() => setDeletingCategory(null)}
        onConfirm={handleDeleteCategory}
        title="Delete Category?"
        description={`Are you sure you want to delete "${deletingCategory?.name}"? This action cannot be undone.`}
      />
    </div>
  )
}
