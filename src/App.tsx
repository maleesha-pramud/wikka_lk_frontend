import { Navigate, Route, Routes, Outlet } from 'react-router-dom'
import { AppLayout } from './components/layout/app-layout'
import { DynamicRoleLayout } from './components/layout/dynamic-role-layout'
import { AdminLayout } from './components/layout/admin-layout'
import { BuyerLayout } from './components/layout/buyer-layout'
import { SellerLayout } from './components/layout/seller-layout'
import { HomePage } from './pages/home-page'
import { SearchPage } from './pages/search-page'
import { ActivatePage } from './pages/activate-page'
import { ProductDetailsPage } from './pages/product-details-page'
import { CartPage } from './pages/cart-page'
import { CheckoutPage } from './pages/checkout-page'
import { BuyerDashboardPage } from './pages/buyer-dashboard-page'
import { SellerDashboardPage } from './pages/seller-dashboard-page'
import { AdminDashboardPage } from './pages/admin-dashboard-page'
import { BrandsPage as AdminBrandsPage } from './pages/admin-brands-page'
import { CategoriesPage as AdminCategoriesPage } from './pages/admin-categories-page'
import { ModelsPage as AdminModelsPage } from './pages/admin-models-page'
import { ColorsPage as AdminColorsPage } from './pages/admin-colors-page'
import { AdminUsersPage } from './pages/admin-users-page'
import { AdminListingsPage } from './pages/admin-listings-page'
import { SellerListingsPage } from './pages/seller-listings-page'
import { SellerOrdersPage } from './pages/seller-orders-page'
import { BuyerOrdersPage } from './pages/buyer-orders-page'
import { BuyerFavoritesPage } from './pages/buyer-favorites-page'
import { UserSettingsPage } from './pages/user-settings-page'
import { SellPage } from './pages/sell-page'
import { ProtectedRoute } from './components/protected-route'
import { MarketplaceProvider } from './context/marketplace-context'

function App() {
  return (
    <Routes>
      <Route element={
        <MarketplaceProvider>
          <Outlet />
        </MarketplaceProvider>
      }>
        <Route element={<AppLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/product/:id" element={<ProductDetailsPage />} />
        <Route path="/activate" element={<ActivatePage />} />
      </Route>

      <Route element={<DynamicRoleLayout />}>
        <Route path="/buyer/cart" element={<CartPage />} />
      </Route>

      {/* Protected Buyer Routes */}
      <Route path="/buyer" element={
        <ProtectedRoute allowedRoles={['buyer']}>
          <BuyerLayout />
        </ProtectedRoute>
      }>
        <Route index element={<BuyerDashboardPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="orders" element={<BuyerOrdersPage />} />
        <Route path="favorites" element={<BuyerFavoritesPage />} />
        <Route path="reviews" element={<div className="p-8 text-center text-text-secondary">My Reviews coming soon</div>} />
        <Route path="settings" element={<UserSettingsPage />} />
      </Route>
      </Route>

      {/* Protected Seller Routes */}
      <Route path="/dashboard" element={
        <ProtectedRoute allowedRoles={['seller']}>
          <SellerLayout />
        </ProtectedRoute>
      }>
        <Route index element={<SellerDashboardPage />} />
        <Route path="listings" element={<SellerListingsPage />} />
        <Route path="orders" element={<SellerOrdersPage />} />
        <Route path="reviews" element={<div className="p-8 text-center text-text-secondary">Seller Reviews coming soon</div>} />
        <Route path="settings" element={<UserSettingsPage />} />
      </Route>

      <Route path="/sell" element={
        <ProtectedRoute allowedRoles={['seller']}>
          <SellerLayout />
        </ProtectedRoute>
      }>
        <Route index element={<SellPage />} />
      </Route>

      {/* Protected Admin Routes */}
      <Route path="/admin" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminLayout />
        </ProtectedRoute>
      }>
        <Route index element={<AdminDashboardPage />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="listings" element={<AdminListingsPage />} />
        <Route path="brands" element={<AdminBrandsPage />} />
        <Route path="categories" element={<AdminCategoriesPage />} />
        <Route path="models" element={<AdminModelsPage />} />
        <Route path="colors" element={<AdminColorsPage />} />
        <Route path="settings" element={<UserSettingsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App