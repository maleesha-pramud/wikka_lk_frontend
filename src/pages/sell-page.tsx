import { useState, useEffect, type FormEventHandler } from 'react'
import { apiFetch, backendBaseUrl, type ProductImage } from '@/lib/api'
import { toast } from 'sonner'
import { useAuth } from '@/context/auth-context'
import { useSearchParams, useNavigate } from 'react-router-dom'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

interface FormErrors {
  productName?: string
  category?: string
  brand?: string
  model?: string
  basePrice?: string
  images?: string
  contact?: string
}

interface Brand {
  id: number
  name: string
}

interface Model {
  id: number
  name: string
  brandId: number
}

interface Category {
  id: number
  name: string
  icon?: string
}

interface Condition {
  id: number
  name: string
  createdAt: string
  updatedAt: string
}

export function SellPage() {
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const editId = searchParams.get('editId')
  const navigate = useNavigate()

  const [productName, setProductName] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [brand, setBrand] = useState('')
  const [model, setModel] = useState('')
  const [condition, setCondition] = useState('')
  const [basePrice, setBasePrice] = useState('')
  const [description, setDescription] = useState('')
  const [contact, setContact] = useState('')
  const [statusId] = useState(1) // Auto-set to active
  const [images, setImages] = useState<File[]>([])
  const [imagePreviews, setImagePreviews] = useState<string[]>([])
  const [existingImages, setExistingImages] = useState<ProductImage[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<FormErrors>({})
  const [showPreview, setShowPreview] = useState(false)

  // API data
  const [brands, setBrands] = useState<Brand[]>([])
  const [models, setModels] = useState<Model[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [conditions, setConditions] = useState<Condition[]>([])

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [categoriesData, brandsData, conditionsData] = await Promise.all([
          apiFetch<any>('/category'),
          apiFetch<any>('/brand'),
          apiFetch<any>('/product-condition')
        ])

        if (categoriesData.status) setCategories(categoriesData.data as Category[])
        if (brandsData.status) setBrands(brandsData.data as Brand[])
        if (conditionsData.status) setConditions(conditionsData.data as Condition[])
      } catch (error) {
        console.error('Failed to fetch data:', error)
        toast.error('Failed to load form data')
      }
    }
    fetchData()
  }, [])

  // Fetch models when brand changes
  useEffect(() => {
    if (!brand) {
      setModels([])
      return
    }
    const fetchModels = async () => {
      try {
        const result = await apiFetch<any>(`/model/brand/${brand}`)
        if (result.status) setModels(result.data as Model[])
      } catch (error) {
        console.error('Failed to fetch models:', error)
      }
    }
    fetchModels()
  }, [brand])

  // Draft auto-save
  useEffect(() => {
    if (editId) return
    const draft = { productName, selectedCategory, brand, model, condition, basePrice, description, contact }
    localStorage.setItem('sell-draft', JSON.stringify(draft))
  }, [productName, selectedCategory, brand, model, condition, basePrice, description, contact, editId])

  // Load draft
  useEffect(() => {
    if (editId) return
    const draft = localStorage.getItem('sell-draft')
    if (draft) {
      try {
        const parsed = JSON.parse(draft)
        setProductName(parsed.productName || '')
        setSelectedCategory(parsed.selectedCategory || '')
        setBrand(parsed.brand || '')
        setModel(parsed.model || '')
        setCondition(parsed.condition || '')
        setBasePrice(parsed.basePrice || '')
        setDescription(parsed.description || '')
        setContact(parsed.contact || '')
      } catch (e) { /* ignore */ }
    }
  }, [editId])

  // Load product for edit
  useEffect(() => {
    if (editId && categories.length > 0 && brands.length > 0 && conditions.length > 0) {
      const fetchEditData = async () => {
        try {
          const productRes = await apiFetch<any>(`/product/?id=${editId}`)
          const product = productRes?.data ?? productRes
          
          if (product && (product.userId === user?.id || user?.id === 1)) {
            setProductName(product.name || '')
            setSelectedCategory(String(product.categoryId || ''))
            setCondition(String(product.productConditionId || ''))
            setBasePrice(String(product.basePrice || ''))
            setDescription(product.description || '')
            setContact(product.contactNo || '')
            
            if (product.images) {
              setExistingImages(product.images)
            }

            const modelsRes = await apiFetch<any>('/model')
            const allModels = modelsRes?.data || []
            const prodModel = allModels.find((m: any) => m.id === product.modelId)
            
            if (prodModel) {
              setBrand(String(prodModel.brandId))
              setTimeout(() => {
                setModel(String(prodModel.id))
              }, 500)
            }
          } else {
            toast.error('Product not found')
            navigate('/dashboard/listings')
          }
        } catch (e) {
          toast.error('Failed to load listing for editing')
        }
      }
      fetchEditData()
    }
  }, [editId, categories.length, brands.length, conditions.length, user?.id, navigate])

  const validateForm = (): FormErrors => {
    const newErrors: FormErrors = {}
    if (!productName.trim() || productName.length < 5) newErrors.productName = 'Product Name is required (min 5 chars)'
    if (!selectedCategory) newErrors.category = 'Category is required'
    if (!brand) newErrors.brand = 'Brand is required'
    if (!model) newErrors.model = 'Model is required'
    if (!basePrice.trim() || isNaN(parseFloat(basePrice))) newErrors.basePrice = 'Valid price is required'
    if (images.length === 0 && existingImages.length === 0) newErrors.images = 'At least one photo is required'
    if (!contact.trim()) newErrors.contact = 'Contact number is required'
    if (contact && !/^(?:0?7\d{8}|(?:\+?94)7\d{8})$/.test(contact.replace(/\s+/g, ''))) {
      newErrors.contact = 'Contact number is invalid'
    }

    setErrors(newErrors)
    return newErrors
  }

  const handleSubmit: FormEventHandler<HTMLFormElement> = async (e) => {
    e.preventDefault()
    const formErrors = validateForm()
    const errorValues = Object.values(formErrors)

    if (errorValues.length > 0) {
      errorValues.forEach(err => {
        if (err) toast.error(err)
      })
      return
    }

    setIsSubmitting(true)
    try {
      const formattedContact = contact.replace(/\D/g, '')
      const payload = {
        name: productName,
        basePrice: parseFloat(basePrice),
        description,
        contactNo: formattedContact,
        modelId: parseInt(model),
        productConditionId: parseInt(condition),
        categoryId: parseInt(selectedCategory),
        userId: user?.id || 1,
        statusId
      }

      if (editId) {
        const editPayload = { ...payload, id: parseInt(editId) }
        const result = await apiFetch<any>(`/product/update?id=${editId}`, {
          method: 'PUT',
          body: JSON.stringify(editPayload),
        })

        if (result.status) {
          if (images.length > 0) {
            try {
              for (const imageFile of images) {
                const formData = new FormData()
                formData.append('file', imageFile)
                await apiFetch(`/product/${editId}/image`, {
                  method: 'POST',
                  body: formData,
                })
              }
              toast.success('Listing and new images updated successfully!')
            } catch (imgError) {
              toast.error('Listing updated, but images failed.')
            }
          } else {
            toast.success('Listing updated successfully!')
          }
          navigate('/dashboard/listings')
        } else {
          toast.error(result.message || 'Failed to update item')
        }
      } else {
        const result = await apiFetch<any>('/product', {
          method: 'POST',
          body: JSON.stringify(payload),
        })
        
        // Fallback: If backend doesn't return ID directly, fetch latest product for user
        let productId = result?.id || result?.data?.id || result?.product?.id
        
        if (result?.status && !productId) {
          try {
            const sellerProductsReq = await apiFetch<any>(`/product/seller?userId=${user?.id || 1}`)
            const sellerProducts = sellerProductsReq?.data || []
            if (sellerProducts.length > 0) {
              const latestProduct = sellerProducts.sort((a: any, b: any) => b.id - a.id)[0]
              if (latestProduct && latestProduct.name === productName) {
                productId = latestProduct.id
              }
            }
          } catch (e) {
            console.error('Failed to fetch newly created product ID', e)
          }
        }
        
        if (productId || result?.status) {
          if (productId && images.length > 0) {
            try {
              for (const imageFile of images) {
                const formData = new FormData()
                formData.append('file', imageFile)
                await apiFetch(`/product/${productId}/image`, {
                  method: 'POST',
                  body: formData,
                })
              }
              toast.success('Product and images uploaded successfully!')
            } catch (imgError) {
              console.error('Image upload failed:', imgError)
              toast.error('Product created, but some images failed to upload.')
            }
          } else {
            toast.success('Item listed successfully!')
          }
          
          localStorage.removeItem('sell-draft')
          // Reset form
          setProductName('')
          setSelectedCategory('')
          setBrand('')
          setModel('')
          setCondition('')
          setBasePrice('')
          setDescription('')
          setContact('')
          setImages([])
          setImagePreviews([])
        } else {
          toast.error(result.message || 'Failed to list item')
        }
      }
    } catch (error) {
      toast.error('Network error during listing')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleImageUpload = (files: FileList | null) => {
    if (!files) return
    const newFiles = Array.from(files).filter(f => f.type.startsWith('image/'))
    if (images.length + newFiles.length > 10) {
      toast.error('Max 10 images allowed')
      return
    }
    setImages(prev => [...prev, ...newFiles])
    newFiles.forEach(file => {
      const reader = new FileReader()
      reader.onload = (e) => setImagePreviews(prev => [...prev, e.target?.result as string])
      reader.readAsDataURL(file)
    })
  }

  const handleDeleteExistingImage = async (imageId: number) => {
    if (!editId) return
    try {
      await apiFetch(`/product/${editId}/image/${imageId}`, {
        method: 'DELETE'
      })
      setExistingImages(prev => prev.filter(img => img.id !== imageId))
      toast.success('Image deleted successfully')
    } catch (e) {
      toast.error('Failed to delete image')
    }
  }

  return (
    <main className="px-6 lg:px-8 py-8">
      <div className="mb-10 max-w-2xl">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-text-main dark:text-white tracking-tight mb-3">
          {editId ? 'Update Listing' : 'What are you selling?'}
        </h1>
        <p className="text-text-secondary dark:text-gray-400 text-lg">
          {editId ? 'Update your listing details below.' : 'Create a listing in seconds. Good photos help you sell faster.'}
        </p>
        <div className="mt-4 flex items-start gap-3 p-4 bg-primary/5 border border-primary/20 rounded-xl">
          <span className="material-symbols-outlined text-primary text-xl mt-0.5">lightbulb</span>
          <div>
            <p className="text-sm font-bold text-primary mb-1">Pro Tip: Detailed listings get 3x more views!</p>
            <p className="text-xs text-text-secondary">Take a few minutes to make your listing stand out.</p>
          </div>
        </div>
      </div>

      <form className="flex flex-col gap-8" onSubmit={handleSubmit}>
        {/* Section 1: Info */}
        <section className="bg-white dark:bg-surface-dark rounded-2xl p-6 md:p-8 border border-border-light/50 dark:border-border-dark shadow-sm">
          <h2 className="text-lg font-bold dark:text-white mb-6 flex items-center gap-3">
            <span className="bg-primary text-white rounded-full w-8 h-8 flex items-center justify-center text-sm">1</span>
            Item Information
          </h2>
          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold dark:text-white ml-1">Product Name</label>
              <div className="relative">
                <input type="text" placeholder="e.g. iPhone 13 Pro Max 128GB" value={productName} onChange={e => setProductName(e.target.value)} className="w-full h-12 px-4 rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-gray-800 dark:text-white outline-none focus:ring-2 focus:ring-primary" maxLength={50} />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-text-secondary">{productName.length}/50</span>
              </div>
              {errors.productName && <p className="text-red-500 text-xs mt-1">{errors.productName}</p>}
            </div>

            <div className="space-y-3">
              <label className="text-sm font-bold dark:text-white ml-1">Category</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                {categories.map(cat => (
                  <button key={cat.id} type="button" onClick={() => setSelectedCategory(cat.id.toString())} className={`flex flex-col items-center justify-center gap-2 h-24 rounded-xl border transition-all ${selectedCategory === cat.id.toString() ? 'border-2 border-primary bg-primary/5 text-primary' : 'border-border-light dark:border-border-dark dark:text-gray-400 hover:border-primary'}`}>
                    <span className="material-symbols-outlined text-3xl">{cat.icon || 'category'}</span>
                    <span className="text-[10px] font-bold">{cat.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold dark:text-white ml-1">Brand</label>
                <select value={brand} onChange={e => { setBrand(e.target.value); setModel(''); }} className="w-full h-12 px-4 rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-gray-800 dark:text-white outline-none focus:ring-2 focus:ring-primary">
                  <option value="">Select Brand</option>
                  {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold dark:text-white ml-1">Model</label>
                <select value={model} onChange={e => setModel(e.target.value)} disabled={!brand} className="w-full h-12 px-4 rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-gray-800 dark:text-white outline-none focus:ring-2 focus:ring-primary disabled:opacity-50">
                  <option value="">Select Model</option>
                  {models.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Photos */}
        <section className="bg-white dark:bg-surface-dark rounded-2xl p-6 md:p-8 border border-border-light/50 dark:border-border-dark shadow-sm">
          <h2 className="text-lg font-bold dark:text-white mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="bg-primary text-white rounded-full w-8 h-8 flex items-center justify-center text-sm">2</span>
              Photos
            </div>
            <span className="text-[10px] font-bold px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded">{images.length}/10</span>
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="aspect-square relative group">
              <input type="file" multiple className="absolute inset-0 opacity-0 cursor-pointer z-10" onChange={e => handleImageUpload(e.target.files)} />
              <div className="size-full border-2 border-dashed border-primary/30 rounded-xl flex flex-col items-center justify-center bg-primary/5 group-hover:bg-primary/10 transition-all">
                <span className="material-symbols-outlined text-primary text-3xl mb-1">add_a_photo</span>
                <span className="text-[10px] font-bold text-primary uppercase">Add Photos</span>
              </div>
            </div>
                {existingImages.map((img) => (
                  <div key={img.id} className="group relative aspect-square overflow-hidden rounded-xl border-2 border-border-light bg-gray-50 dark:border-border-dark dark:bg-background-dark">
                    <img src={`${backendBaseUrl}/${img.url}`} alt="Product uploaded" className="h-full w-full object-cover" />
                    <button type="button" onClick={() => handleDeleteExistingImage(img.id)} className="absolute right-2 top-2 rounded-full bg-red-500/90 p-1.5 text-white shadow-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600">
                      <span className="material-symbols-outlined text-[16px]">delete</span>
                    </button>
                    {img.isPrimary && (
                        <div className="absolute top-2 left-2 text-primary bg-white/90 backdrop-blur-sm rounded-full p-1 shadow-sm">
                          <span className="material-symbols-outlined text-[14px]">star</span>
                        </div>
                    )}
                  </div>
                ))}
                {imagePreviews.map((preview, index) => (
                  <div key={index} className="group relative aspect-square overflow-hidden rounded-xl border-2 border-border-light bg-gray-50 dark:border-border-dark dark:bg-background-dark">
                    <img src={preview} className="size-full object-cover" alt="Preview" />
                    <button type="button" onClick={() => { setImages(prev => prev.filter((_, i) => i !== index)); setImagePreviews(prev => prev.filter((_, i) => i !== index)); }} className="absolute top-1 right-1 bg-white/90 text-red-500 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-all"><span className="material-symbols-outlined text-sm">close</span></button>
                    {index === 0 && existingImages.length === 0 && <div className="absolute bottom-0 inset-x-0 bg-primary/90 text-white text-[8px] font-bold py-1 text-center uppercase tracking-widest">Main Photo</div>}
                  </div>
                ))}
          </div>
        </section>

        {/* Section 3: Details */}
        <section className="bg-white dark:bg-surface-dark rounded-2xl p-6 md:p-8 border border-border-light/50 dark:border-border-dark shadow-sm">
          <h2 className="text-lg font-bold dark:text-white mb-6 flex items-center gap-3">
            <span className="bg-primary text-white rounded-full w-8 h-8 flex items-center justify-center text-sm">3</span>
            Details
          </h2>
          <div className="space-y-6">
            <div className="space-y-3">
              <label className="text-sm font-bold dark:text-white ml-1">Condition</label>
              <div className="flex flex-wrap gap-2">
                {conditions.map(cond => (
                  <button key={cond.id} type="button" onClick={() => setCondition(cond.id.toString())} className={`px-4 py-2 rounded-full text-xs font-bold transition-all border ${condition === cond.id.toString() ? 'bg-primary text-white border-primary shadow-md' : 'bg-white dark:bg-gray-800 border-border-light dark:border-border-dark dark:text-gray-400'}`}>{cond.name}</button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold dark:text-white ml-1">Description</label>
              <textarea rows={6} placeholder="Describe your item. Be honest about features and defects." value={description} onChange={e => setDescription(e.target.value)} className="w-full p-4 rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-gray-800 dark:text-white outline-none focus:ring-2 focus:ring-primary resize-none" />
            </div>
          </div>
        </section>

        {/* Section 4: Pricing */}
        <section className="bg-white dark:bg-surface-dark rounded-2xl p-6 md:p-8 border border-border-light/50 dark:border-border-dark shadow-sm">
          <h2 className="text-lg font-bold dark:text-white mb-6 flex items-center gap-3">
            <span className="bg-primary text-white rounded-full w-8 h-8 flex items-center justify-center text-sm">4</span>
            Pricing & Contact
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold dark:text-white ml-1">Price (LKR)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary font-bold">Rs.</span>
                <input type="number" placeholder="0.00" value={basePrice} onChange={e => setBasePrice(e.target.value)} className="w-full h-12 pl-12 pr-4 rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-gray-800 dark:text-white outline-none focus:ring-2 focus:ring-primary" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold dark:text-white ml-1">Contact Number</label>
              <input type="tel" placeholder="+94 7X XXX XXXX" value={contact} onChange={e => setContact(e.target.value)} className="w-full h-12 px-4 rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-gray-800 dark:text-white outline-none focus:ring-2 focus:ring-primary" />
            </div>
          </div>
        </section>

        <div className="sticky bottom-6 z-40 bg-white/95 dark:bg-surface-dark/95 backdrop-blur-md p-5 rounded-2xl shadow-2xl border border-primary/20 flex items-center justify-between gap-6 transition-all animate-in slide-in-from-bottom-4">
          <div className="hidden sm:block">
            <p className="font-bold dark:text-white">Almost there!</p>
            <p className="text-[10px] text-text-secondary uppercase font-bold tracking-wider">
              {editId ? 'Review & Update' : 'Review & Publish'}
            </p>
          </div>
          <div className="flex gap-4 w-full sm:w-auto">
            <button type="button" onClick={() => editId ? navigate('/dashboard/listings') : setShowPreview(true)} className="flex-1 sm:w-40 h-12 rounded-xl border-2 border-primary text-primary font-bold hover:bg-primary/5 transition-all flex items-center justify-center gap-2">
              {editId ? 'Cancel' : <><span className="material-symbols-outlined">visibility</span> Preview</>}
            </button>
            <button type="submit" disabled={isSubmitting} className="flex-1 sm:w-48 h-12 bg-primary text-white font-bold rounded-xl shadow-lg hover:bg-primary-hover disabled:opacity-50 transition-all">
              {isSubmitting ? 'Saving...' : (editId ? 'Update Listing' : 'List Item')}
            </button>
          </div>
        </div>
      </form>

      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-white dark:bg-surface-dark border-gray-100 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold dark:text-white flex items-center gap-3">
              <span className="material-symbols-outlined text-primary">visibility</span> Preview Listing
            </DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-4">
            <div className="aspect-square bg-gray-50 dark:bg-background-dark rounded-2xl flex items-center justify-center overflow-hidden border border-border-light dark:border-border-dark">
              {imagePreviews.length > 0 ? <img src={imagePreviews[0]} className="size-full object-cover" /> : <span className="material-symbols-outlined text-8xl text-gray-200">image</span>}
            </div>
            <div className="space-y-6">
              <div>
                <h3 className="text-3xl font-extrabold dark:text-white mb-2">{productName || 'Your Product Title'}</h3>
                <p className="text-3xl font-bold text-primary">LKR {basePrice || '0.00'}</p>
              </div>
              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-background-dark rounded-xl">
                <div><p className="text-[10px] uppercase text-text-secondary font-bold">Brand</p><p className="font-bold dark:text-white">{brands.find(b => b.id.toString() === brand)?.name || 'Not set'}</p></div>
                <div><p className="text-[10px] uppercase text-text-secondary font-bold">Condition</p><p className="font-bold dark:text-white">{conditions.find(c => c.id.toString() === condition)?.name || 'Not set'}</p></div>
              </div>
              <div>
                <h4 className="font-bold dark:text-white mb-2 uppercase text-xs tracking-widest text-text-secondary">Description</h4>
                <p className="text-sm dark:text-gray-300 leading-relaxed whitespace-pre-wrap">{description || 'No description provided.'}</p>
              </div>
            </div>
          </div>
          <Button onClick={() => setShowPreview(false)} className="w-full mt-6 h-14 bg-primary hover:bg-primary-hover text-white font-bold rounded-xl shadow-lg transition-all">
            Looks Good, Publish Now
          </Button>
        </DialogContent>
      </Dialog>
    </main>
  )
}
