import { useState, useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Heart, MapPin, ShieldCheck, ShoppingBag, ArrowLeft, Trash2, Star, UploadCloud } from 'lucide-react'
import { useMarketplace } from '../context/marketplace-context'
import { useAuth } from '../context/auth-context'
import { apiFetch, backendBaseUrl, type ProductImage } from '../lib/api'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'

function currency(amount: number) {
  return new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 0 }).format(amount)
}

export function ProductDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { addToCart, toggleFavorite, favorites } = useMarketplace()
  
  const [product, setProduct] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [isUploading, setIsUploading] = useState(false)

  const loadProduct = async () => {
    try {
      setIsLoading(true)
      const res = await apiFetch<any>(`/product/?id=${id}`)
      const data = res?.data ?? res
      
      if (data && data.name) {
        setProduct(data)
      } else {
        setProduct(null)
      }
    } catch (e) {
      console.error('Failed to load product', e)
      setProduct(null)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (id) {
      loadProduct()
    }
  }, [id])

  if (isLoading) {
    return (
      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center py-20">
        <div className="size-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </main>
    )
  }

  if (!product) {
    return (
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-6 px-4 py-20 text-center">
        <h1 className="text-3xl font-bold text-text-main dark:text-white">Product not found</h1>
        <p className="text-text-secondary">The listing you are looking for is no longer available.</p>
        <Button onClick={() => navigate('/')} className="mt-4 rounded-xl bg-primary px-8 text-white hover:bg-primary-hover font-bold">
          Back to home
        </Button>
      </main>
    )
  }

  const isOwner = user?.id === product.userId
  const isFavorite = favorites.includes(product.id || id)
  const images: ProductImage[] = product.images || []
  const activeImage = images[activeImageIndex]

  const handleDeleteImage = async (imageId: number) => {
    try {
      await apiFetch(`/product/${id}/image/${imageId}`, {
        method: 'DELETE'
      })
      toast.success('Image deleted successfully')
      if (activeImageIndex > 0) setActiveImageIndex(0)
      loadProduct()
    } catch (e) {
      toast.error('Failed to delete image')
    }
  }

  const handleSetMainImage = async (imageId: number) => {
    try {
      await apiFetch(`/product/${id}/image/${imageId}/main`, {
        method: 'PUT'
      })
      toast.success('Main image updated')
      loadProduct()
    } catch (e) {
      toast.error('Failed to update main image')
    }
  }

  const handleUploadImages = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    setIsUploading(true)
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        if (!file.type.startsWith('image/')) continue
        const formData = new FormData()
        formData.append('file', file)
        await apiFetch(`/product/${id}/image`, {
          method: 'POST',
          body: formData,
        })
      }
      toast.success('Images uploaded successfully!')
      loadProduct()
    } catch (e) {
      toast.error('Failed to upload some images.')
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-8 lg:px-8">
      <div className="flex items-center gap-3 text-sm font-medium text-text-secondary">
        <button onClick={() => navigate(-1)} className="hover:text-primary flex items-center gap-1 transition-colors">
          <ArrowLeft className="size-4" /> Back
        </button>
        <span>•</span>
        <Link to="/" className="hover:text-primary transition-colors">Home</Link>
        <span>•</span>
        <span className="text-text-main dark:text-gray-200 truncate max-w-[200px] sm:max-w-md">{product.name}</span>
      </div>

      <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="flex flex-col gap-4">
          <div className="relative aspect-4/3 w-full overflow-hidden rounded-3xl bg-gray-100 dark:bg-background-dark border border-border-light dark:border-border-dark group">
            {activeImage ? (
              <img src={`${backendBaseUrl}/${activeImage.url}`} alt={product.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-6xl opacity-20">📦</div>
            )}
            {isOwner && activeImage && (
              <div className="absolute right-4 top-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                {!activeImage.isPrimary && (
                  <button onClick={() => handleSetMainImage(activeImage.id)} className="flex items-center gap-1 rounded-full bg-white/90 backdrop-blur-sm px-3 py-1.5 text-xs font-bold text-primary shadow-sm hover:scale-105 transition-transform">
                    <Star className="size-3" /> Set Main
                  </button>
                )}
                <button onClick={() => handleDeleteImage(activeImage.id)} className="flex items-center gap-1 rounded-full bg-red-500/90 backdrop-blur-sm px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:scale-105 hover:bg-red-600 transition-transform">
                  <Trash2 className="size-3" /> Delete
                </button>
              </div>
            )}
          </div>
          
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
            {images.map((img, index) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setActiveImageIndex(index)}
                className={`relative aspect-square overflow-hidden rounded-2xl border-2 transition-all ${activeImageIndex === index ? 'border-primary ring-2 ring-primary/20' : 'border-transparent hover:border-border-light dark:hover:border-border-dark'} bg-gray-100 dark:bg-background-dark`}
              >
                <img src={`${backendBaseUrl}/${img.url}`} alt={`Thumbnail ${index + 1}`} className="h-full w-full object-cover" />
                {img.isPrimary && (
                  <div className="absolute top-1 left-1 rounded-full bg-white/90 p-1 shadow-sm text-primary">
                    <Star className="size-2.5 fill-current" />
                  </div>
                )}
              </button>
            ))}
            {isOwner && (
              <div className="relative aspect-square overflow-hidden rounded-2xl border-2 border-dashed border-primary/40 bg-primary/5 hover:bg-primary/10 transition-colors cursor-pointer group flex flex-col items-center justify-center gap-1 text-primary">
                <input type="file" multiple accept="image/*" onChange={(e) => handleUploadImages(e.target.files)} disabled={isUploading} className="absolute inset-0 z-10 cursor-pointer opacity-0" />
                {isUploading ? (
                  <div className="size-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                ) : (
                  <>
                    <UploadCloud className="size-6 group-hover:-translate-y-1 transition-transform" />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Add Photo</span>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-6 rounded-[2rem] border border-border-light dark:border-border-dark bg-white dark:bg-surface-dark p-6 sm:p-8 shadow-soft">
          <div>
            <div className="flex justify-between items-start gap-4 mb-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-text-main dark:text-white leading-tight">{product.name}</h1>
              {isOwner && (
                 <Button onClick={() => navigate(`/sell?editId=${product.id}`)} variant="outline" className="shrink-0 rounded-xl h-10 border-primary text-primary hover:bg-primary/5">
                   Edit Listing
                 </Button>
              )}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <span className="text-4xl font-black text-primary">{currency(product.basePrice)}</span>
              {product.productConditionName && (
                <span className="rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-primary border border-primary/20">
                  {product.productConditionName}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-text-secondary">
            <div className="flex items-center gap-2">
              <MapPin className="size-4 text-primary" />
              {product.location || 'Sri Lanka'}
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-green-500" />
              {product.userName ? 'Verified Seller' : 'Community Seller'}
            </div>
          </div>

          <div className="rounded-2xl border border-border-light dark:border-border-dark bg-gray-50 dark:bg-background-dark p-5">
            <h3 className="font-bold text-text-main dark:text-white mb-3 flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-[20px]">description</span> 
              Description
            </h3>
            <p className="text-sm leading-relaxed text-text-secondary dark:text-gray-300 whitespace-pre-wrap">{product.description}</p>
          </div>

          {!isOwner && user?.role !== 'seller' && user?.role !== 'admin' && (
            <div className="flex items-center gap-3 pt-2">
              <Button
                type="button"
                onClick={() => addToCart({
                  id: String(product.id),
                  title: product.name,
                  price: product.basePrice,
                  image: product.images?.[0]?.url ? `${backendBaseUrl}/${product.images[0].url}` : '',
                  condition: product.productConditionName || 'Good',
                  location: product.location || 'Sri Lanka',
                  seller: { name: product.userName || 'Unknown' }
                } as any)}
                className="flex-1 h-14 rounded-2xl bg-primary text-base font-bold text-white shadow-lg hover:bg-primary-hover transition-all hover:shadow-xl hover:-translate-y-0.5"
              >
                <ShoppingBag className="mr-2 size-5" /> Add to cart
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => toggleFavorite(product.id)}
                className={`size-14 rounded-2xl border-2 transition-all ${isFavorite ? 'border-red-500 text-red-500 bg-red-50 dark:bg-red-500/10' : 'border-border-light dark:border-border-dark text-text-secondary hover:text-red-500 hover:border-red-500 hover:bg-red-50 dark:hover:bg-red-500/10'}`}
              >
                <Heart className={`size-6 ${isFavorite ? 'fill-current' : ''}`} />
              </Button>
            </div>
          )}

          <div className="mt-2 rounded-2xl border border-border-light dark:border-border-dark bg-gray-50 dark:bg-background-dark p-4 flex items-center gap-3">
             <div className="size-10 rounded-full bg-primary/20 text-primary flex items-center justify-center font-black text-lg">
               {product.userName?.charAt(0) || 'U'}
             </div>
             <div>
               <p className="text-sm font-bold text-text-main dark:text-white">Listed by {product.userName || 'Unknown User'}</p>
               <p className="text-xs text-text-secondary">Member since {new Date(product.createdAt || Date.now()).getFullYear()}</p>
             </div>
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-2 mt-4">
        <div className="rounded-3xl border border-border-light dark:border-border-dark bg-white dark:bg-surface-dark p-6 sm:p-8 shadow-sm">
          <h2 className="text-xl font-bold text-text-main dark:text-white flex items-center gap-2 mb-6">
            <span className="material-symbols-outlined text-primary">analytics</span>
            Specifications
          </h2>
          <dl className="space-y-4 text-sm">
            <div className="flex items-center justify-between border-b border-border-light dark:border-border-dark pb-4">
              <dt className="text-text-secondary font-medium">Category</dt>
              <dd className="font-bold text-text-main dark:text-white">{product.categoryName || 'N/A'}</dd>
            </div>
            <div className="flex items-center justify-between border-b border-border-light dark:border-border-dark pb-4">
              <dt className="text-text-secondary font-medium">Brand</dt>
              <dd className="font-bold text-text-main dark:text-white">{product.brandName || 'N/A'}</dd>
            </div>
            <div className="flex items-center justify-between border-b border-border-light dark:border-border-dark pb-4">
              <dt className="text-text-secondary font-medium">Model</dt>
              <dd className="font-bold text-text-main dark:text-white">{product.modelName || 'N/A'}</dd>
            </div>
            <div className="flex items-center justify-between pb-2">
              <dt className="text-text-secondary font-medium">Condition</dt>
              <dd className="font-bold text-text-main dark:text-white">{product.productConditionName || 'N/A'}</dd>
            </div>
          </dl>
        </div>
        <div className="rounded-3xl border border-border-light dark:border-border-dark bg-white dark:bg-surface-dark p-6 sm:p-8 shadow-sm h-fit">
          <h2 className="text-xl font-bold text-text-main dark:text-white flex items-center gap-2 mb-4">
            <span className="material-symbols-outlined text-primary">security</span>
            Safety Tips
          </h2>
          <ul className="space-y-3 text-sm font-medium text-text-secondary leading-relaxed">
            <li className="flex items-start gap-2"><span className="text-primary">•</span> Meet in a safe, public location.</li>
            <li className="flex items-start gap-2"><span className="text-primary">•</span> Never pay in advance before inspecting the item.</li>
            <li className="flex items-start gap-2"><span className="text-primary">•</span> Check the item thoroughly to ensure it matches the description.</li>
          </ul>
        </div>
      </div>
    </main>
  )
}
