import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { toast } from 'sonner'
import { api, type Product, type ListingInput, apiFetch, backendBaseUrl } from '../lib/api'
import { useAuth } from './auth-context'

export interface CartItem {
  productId: string
  title: string
  price: number
  image: string
  condition: Product['condition']
  location: string
  sellerName: string
  quantity: number
}

export interface OrderRecord {
  id: string
  items: CartItem[]
  subtotal: number
  shipping: number
  total: number
  status: 'pending' | 'processing' | 'delivered' | 'completed' | 'cancelled' | 'failed'
  createdAt: string
}

interface MarketplaceContextValue {
  products: Product[]
  favorites: string[]
  cart: CartItem[]
  orders: OrderRecord[]
  isLoadingProducts: boolean
  addToCart: (product: Product) => void
  updateCartQuantity: (productId: string, quantity: number) => void
  removeFromCart: (productId: string) => void
  clearCart: () => void
  toggleFavorite: (productId: string) => void
  placeOrder: () => OrderRecord | null
  submitListing: (input: ListingInput) => Promise<Product>
  findProduct: (productId: string) => Product | undefined
}

const MarketplaceContext = createContext<MarketplaceContextValue | undefined>(undefined)

const storageKeys = {
  favorites: 'wikka-favorites',
  cart: 'wikka-cart',
  orders: 'wikka-orders',
}

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') {
    return fallback
  }

  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function computeCartTotals(cart: CartItem[]) {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  return {
    subtotal,
    shipping: 0,
    total: subtotal,
    itemCount: cart.reduce((sum, item) => sum + item.quantity, 0),
  }
}

function writeStorage<T>(key: string, value: T) {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.setItem(key, JSON.stringify(value))
}

export function MarketplaceProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([])
  const [isLoadingProducts, setIsLoadingProducts] = useState(true)
  const [favorites, setFavorites] = useState<string[]>(() => readStorage<string[]>(storageKeys.favorites, []))
  const [cart, setCart] = useState<CartItem[]>(() => readStorage<CartItem[]>(storageKeys.cart, []))
  const [orders, setOrders] = useState<OrderRecord[]>(() => readStorage<OrderRecord[]>(storageKeys.orders, []))
  const { user } = useAuth()

  useEffect(() => {
    let active = true

    async function syncProducts() {
      setIsLoadingProducts(true)
      try {
        const fetchedProducts = await api.products.list()
        if (active) {
          setProducts(fetchedProducts || [])
        }
      } catch (error) {
        if (active) {
          toast.error('Failed to load products from API')
          setProducts([])
        }
      } finally {
        if (active) {
          setIsLoadingProducts(false)
        }
      }
    }

    void syncProducts()

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    writeStorage(storageKeys.favorites, favorites)
  }, [favorites])

  useEffect(() => {
    writeStorage(storageKeys.cart, cart)
  }, [cart])

  useEffect(() => {
    writeStorage(storageKeys.orders, orders)
  }, [orders])

  // Sync real backend orders if logged in
  useEffect(() => {
    if (user?.id) {
      apiFetch<any>(`/order/buyer?userId=${user.id}`)
        .then((response) => {
          if (response && response.status && Array.isArray(response.data)) {
            // Map backend orders to frontend OrderRecord format
            const mappedOrders: OrderRecord[] = response.data.map((bo: any) => ({
              id: bo.id.toString(),
              items: (bo.items || []).map((i: any) => ({
                productId: i.productId?.toString() || '0',
                title: i.productName || 'Unknown Product',
                price: i.unitPrice || 0,
                quantity: i.qty || 1,
                image: i.mainImage ? `${backendBaseUrl || ''}/${i.mainImage}` : '',
                condition: 'Good',
                location: 'Sri Lanka',
                sellerName: 'Unknown'
              })),
              subtotal: bo.totalAmount || 0,
              shipping: 0,
              total: bo.totalAmount || 0,
              status: (bo.status?.toLowerCase() || 'pending') as any,
              createdAt: bo.createdAt || new Date().toISOString()
            }))
            // Sort to show newest first
            mappedOrders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            setOrders(mappedOrders)
          }
        })
        .catch(console.error)
    }
  }, [user?.id])

  const findProduct = useCallback(
    (productId: string) => products.find((product) => product.id === productId),
    [products],
  )

  const addToCart = useCallback((product: Product) => {
    setCart((currentCart) => {
      const existingItem = currentCart.find((item) => item.productId === product.id)

      if (existingItem) {
        return currentCart.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        )
      }

      return [
        ...currentCart,
        {
          productId: product.id,
          title: product.title,
          price: product.price,
          image: product.image,
          condition: product.condition,
          location: product.location,
          sellerName: product.seller.name,
          quantity: 1,
        },
      ]
    })

    toast.success(`${product.title} added to cart`)
  }, [])

  const updateCartQuantity = useCallback((productId: string, quantity: number) => {
    setCart((currentCart) =>
      currentCart
        .map((item) => (item.productId === productId ? { ...item, quantity } : item))
        .filter((item) => item.quantity > 0),
    )
  }, [])

  const removeFromCart = useCallback((productId: string) => {
    setCart((currentCart) => currentCart.filter((item) => item.productId !== productId))
    toast.message('Item removed from cart')
  }, [])

  const clearCart = useCallback(() => {
    setCart([])
  }, [])

  const toggleFavorite = useCallback((productId: string) => {
    setFavorites((currentFavorites) => {
      const nextFavorites = currentFavorites.includes(productId)
        ? currentFavorites.filter((id) => id !== productId)
        : [...currentFavorites, productId]

      toast.message(
        currentFavorites.includes(productId)
          ? 'Removed from favorites'
          : 'Added to favorites',
      )

      return nextFavorites
    })
  }, [])

  const placeOrder = useCallback(() => {
    if (cart.length === 0) {
      toast.error('Add at least one item before checking out')
      return null
    }

    const totals = computeCartTotals(cart)
    const order: OrderRecord = {
      id: `ORD-${Date.now()}`,
      items: cart,
      subtotal: totals.subtotal,
      shipping: totals.shipping,
      total: totals.total,
      status: 'processing',
      createdAt: new Date().toISOString(),
    }

    setOrders((currentOrders) => [order, ...currentOrders])
    setCart([])
    toast.success('Order placed successfully')
    return order
  }, [cart])

  const submitListing = useCallback(async (input: ListingInput) => {
    try {
      const listing = await api.products.create(input)
      setProducts((currentProducts) => [listing, ...currentProducts])
      toast.success('Listing submitted successfully')
      return listing
    } catch (error) {
      toast.error('Failed to submit listing')
      throw error
    }
  }, [])

  const value = useMemo<MarketplaceContextValue>(
    () => ({
      products,
      favorites,
      cart,
      orders,
      isLoadingProducts,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      toggleFavorite,
      placeOrder,
      submitListing,
      findProduct,
    }),
    [
      products,
      favorites,
      cart,
      orders,
      isLoadingProducts,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      toggleFavorite,
      placeOrder,
      submitListing,
      findProduct,
    ],
  )

  return <MarketplaceContext.Provider value={value}>{children}</MarketplaceContext.Provider>
}

export function useMarketplace() {
  const context = useContext(MarketplaceContext)

  if (!context) {
    throw new Error('useMarketplace must be used inside MarketplaceProvider')
  }

  return context
}
