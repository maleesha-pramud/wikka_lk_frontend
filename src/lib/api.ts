export type ProductCondition = 'New' | 'Like New' | 'Good' | 'Fair'

export interface Seller {
  name: string
  rating: number
  reviews: number
  verified: boolean
  memberSince: string
}

export interface ProductImage {
  id: number
  url: string
  isPrimary: boolean
}

export interface Product {
  id: string
  title: string
  price: number
  condition: ProductCondition
  location: string
  distance: string
  category: string
  brand: string
  model: string
  color: string
  storage: string
  description: string
  views: number
  featured: boolean
  isFavorite: boolean
  image: string
  images?: ProductImage[]
  alt: string
  seller: Seller
  specifications: Record<string, string>
  listedAt: string
  tags: string[]
}

export interface Category {
  id: string
  label: string
  icon: string
  description: string
}

export interface ListingInput {
  title: string
  price: number
  condition: Product['condition']
  category: string
  location: string
  description: string
  image: string
}

const rawBaseUrl = import.meta.env.VITE_BACKEND_BASE_URL as string | undefined
export const backendBaseUrl = rawBaseUrl?.replace(/\/$/, '') ?? ''

export async function apiFetch<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${backendBaseUrl}${endpoint}`
  
  const defaultHeaders: Record<string, string> = {}
  
  if (!(options?.body instanceof FormData)) {
    defaultHeaders['Content-Type'] = 'application/json'
  }

  const config: RequestInit = {
    ...options,
    credentials: 'include',
    headers: {
      ...defaultHeaders,
      ...options?.headers,
    },
  }

  const response = await fetch(url, config)

  if (!response.ok) {
    let errorMessage = `API request failed: ${response.status} ${response.statusText}`
    try {
      const errorBody = await response.json()
      if (errorBody && errorBody.message) {
        errorMessage = errorBody.message
      }
    } catch {
      // Ignore if not json
    }
    throw new Error(errorMessage)
  }

  if (response.status === 204) {
    return null as unknown as T
  }

  return response.json()
}

export const api = {
  products: {
    list: async () => {
      const res = await apiFetch<any>('/product/all')
      const products = Array.isArray(res) ? res : res?.data || []
      return products.map((p: any) => ({
        ...p,
        title: p.title || p.name,
        price: p.price || p.basePrice || 0,
        image: p.images?.find((img: any) => img.isPrimary)?.url ? `${backendBaseUrl}/${p.images.find((img: any) => img.isPrimary).url}` : (p.image || 'https://images.unsplash.com/photo-1526406915894-7bcd65f60845?auto=format&fit=crop&q=80&w=600'),
      }))
    },
    create: (data: ListingInput) => apiFetch<Product>('/product', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  },
  categories: {
    list: () => apiFetch<Category[]>('/categories'),
  },
  user: {
    login: (credentials: { email: string; password: string }) => apiFetch<{ email: string }>('/user/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),
  }
}
