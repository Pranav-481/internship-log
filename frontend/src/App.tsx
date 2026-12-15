import React, { useState, useEffect } from 'react';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CartDrawer } from './components/CartDrawer';
import { Home } from './pages/Home';
import { Products } from './pages/Products';
import { ProductDetails } from './pages/ProductDetails';
import { Wishlist } from './pages/Wishlist';
import { Addresses } from './pages/Addresses';
import { Checkout } from './pages/Checkout';
import { Orders } from './pages/Orders';
import { OrderDetails } from './pages/OrderDetails';
import { Admin } from './pages/Admin';
import { Owner } from './pages/Owner';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { AuthSelection } from './pages/AuthSelection';

export function App() {
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return window.location.pathname || '/';
  });

  const [searchParams, setSearchParams] = useState<URLSearchParams>(() => {
    return new URLSearchParams(window.location.search);
  });

  // Listen to browser popstate (back/forward)
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
      setSearchParams(new URLSearchParams(window.location.search));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (path: string) => {
    const [pathname, search] = path.split('?');
    window.history.pushState({}, '', path);
    setCurrentPath(pathname);
    setSearchParams(new URLSearchParams(search || ''));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewProductDetails = (id: string | number) => {
    navigate(`/products/${id}`);
  };

  // Route Resolver
  const renderPage = () => {
    // 1. Order Details: /orders/:id
    const orderDetailMatch = currentPath.match(/^\/orders\/([^\/]+)$/);
    if (orderDetailMatch) {
      const orderId = orderDetailMatch[1];
      return (
        <OrderDetails
          orderId={orderId}
          onBack={() => navigate('/orders')}
          onNavigate={navigate}
        />
      );
    }

    // 2. Product Details: /products/:id
    const productDetailMatch = currentPath.match(/^\/products\/([^\/]+)$/);
    if (productDetailMatch) {
      const productId = productDetailMatch[1];
      return (
        <ProductDetails
          productId={productId}
          onBack={() => navigate('/products')}
        />
      );
    }

    // 3. Products Catalog: /products
    if (currentPath === '/products') {
      const category = searchParams.get('category') || 'all';
      const search = searchParams.get('search') || '';
      return (
        <Products
          initialCategory={category}
          initialSearch={search}
          onViewDetails={handleViewProductDetails}
        />
      );
    }

    // 4. Wishlist: /wishlist
    if (currentPath === '/wishlist') {
      return (
        <Wishlist
          onNavigate={navigate}
          onViewDetails={handleViewProductDetails}
        />
      );
    }

    // 5. Saved Addresses: /addresses
    if (currentPath === '/addresses') {
      return <Addresses />;
    }

    // 6. Checkout: /checkout
    if (currentPath === '/checkout') {
      return <Checkout onNavigate={navigate} />;
    }

    // 7. Orders: /orders
    if (currentPath === '/orders') {
      return <Orders onNavigate={navigate} />;
    }

    // 8. Admin Management: /admin
    if (currentPath === '/admin') {
      return <Admin />;
    }

    // 9. Owner Management: /owner
    if (currentPath === '/owner') {
      return <Owner />;
    }

    // Login Selection
    if (currentPath === '/login') {
      return <AuthSelection type="login" onNavigate={navigate} />;
    }

    if (currentPath === '/register') {
      return (
        <Register
          onNavigate={navigate}
          onSuccessRedirect="/"
        />
      );
    }

    // Customer Login
    if (currentPath === '/customer-login') {
      return (
        <Login
          onNavigate={navigate}
          onSuccessRedirect="/"
          loginType="customer"
        />
      );
    }

    // Admin Login
    if (currentPath === '/admin-login') {
      return (
        <Login
          onNavigate={navigate}
          onSuccessRedirect="/admin"
          loginType="admin"
        />
      );
    }

    // Customer Registration
    if (currentPath === '/customer-register') {
      return (
        <Register
          onNavigate={navigate}
          onSuccessRedirect="/"
        />
      );
    }

    // Default: Home: /
    return (
      <Home
        onNavigate={navigate}
        onViewDetails={handleViewProductDetails}
      />
    );
  };

  return (
    <ToastProvider>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#171717]">
              {/* 3-Zone Navigation Bar */}
              <Navbar
                currentPath={currentPath}
                onNavigate={navigate}
                onOpenSearch={() => navigate('/products')}
              />

              {/* Main Page Body */}
              <main className="flex-1">
                {renderPage()}
              </main>

              {/* Slide-over Cart Drawer */}
              <CartDrawer onNavigate={navigate} />

              {/* Minimal Clean Footer */}
              <Footer onNavigate={navigate} />
            </div>
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
