import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import Layout from '@/components/Layout';
import { RequireAuth, RequireAdmin, RequireGuest, PageSpinner } from '@/components/Guards';
import Home from '@/pages/Home';
import Shop from '@/pages/Shop';
import ProductDetail from '@/pages/ProductDetail';
import HeatGuide from '@/pages/HeatGuide';
import CartPage from '@/pages/CartPage';
import Checkout from '@/pages/Checkout';
import OrderConfirmed from '@/pages/OrderConfirmed';
import Login from '@/pages/Login';
import Signup from '@/pages/Signup';
import AuthConfirm from '@/pages/AuthConfirm';
import Account from '@/pages/Account';
import Subscriptions from '@/pages/Subscriptions';
import Wholesale from '@/pages/Wholesale';
import Admin from '@/pages/Admin';
import Masterclass from '@/pages/Masterclass';

export default function App() {
  const { ready } = useAuth();
  if (!ready) return <PageSpinner />;

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/product/:sku" element={<ProductDetail />} />
        <Route path="/heat-guide" element={<HeatGuide />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-confirmed/:orderId" element={<OrderConfirmed />} />
        <Route path="/login" element={<RequireGuest><Login /></RequireGuest>} />
        <Route path="/signup" element={<RequireGuest><Signup /></RequireGuest>} />
        <Route path="/auth/confirm" element={<AuthConfirm />} />
        <Route path="/account" element={<RequireAuth><Account /></RequireAuth>} />
        <Route path="/subscriptions" element={<Subscriptions />} />
        <Route path="/wholesale" element={<RequireAuth><Wholesale /></RequireAuth>} />
        <Route path="/admin" element={<RequireAdmin><Admin /></RequireAdmin>} />
        <Route path="/masterclass" element={<Masterclass />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}