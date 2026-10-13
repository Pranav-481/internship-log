import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { ShoppingBag, Search, Heart, User as UserIcon, LogOut, Package, MapPin, Shield, Menu, X } from 'lucide-react';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  onOpenSearch?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPath, onNavigate, onOpenSearch }) => {
  const { user, isAuthenticated, logout } = useAuth();
  const { totalCount, openCart } = useCart();
  const { wishlist } = useWishlist();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Products', path: '/products' },
    { name: 'Orders', path: '/orders' },
  ];

  if (user?.role === 'admin') {
    navLinks.push({ name: 'Admin', path: '/admin' });
  }

  const handleLinkClick = (path: string) => {
    onNavigate(path);
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-[#E5E7EB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Single text element wordmark */}
        <div className="flex items-center gap-8">
          <button
            onClick={() => handleLinkClick('/')}
            className="text-lg font-bold tracking-tight text-[#171717] hover:opacity-85 transition-opacity select-none cursor-pointer flex items-center gap-1.5"
          >
            <span>SmartCart</span>
            {user?.role === 'admin' && (
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-white font-medium">
                ADMIN
              </span>
            )}
          </button>

          {/* Zone 2: Navigation Links */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => {
              const isActive = currentPath === link.path || (link.path === '/products' && currentPath.startsWith('/products'));
              return (
                <button
                  key={link.path}
                  onClick={() => handleLinkClick(link.path)}
                  className={`text-sm font-medium transition-colors hover:text-[#171717] cursor-pointer ${
                    isActive ? 'text-[#171717] font-semibold' : 'text-[#6B7280]'
                  }`}
                >
                  {link.name}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Zone 3: Search, Wishlist, Cart & Account */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Search Trigger */}
          <button
            type="button"
            onClick={() => {
              if (onOpenSearch) onOpenSearch();
              else onNavigate('/products');
            }}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            title="Search catalog"
            aria-label="Search catalog"
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Wishlist Trigger */}
          <button
            type="button"
            onClick={() => handleLinkClick('/wishlist')}
            className="relative p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            title="Wishlist"
            aria-label={`Wishlist with ${wishlist.length} items`}
          >
            <Heart className="w-4 h-4" />
            {wishlist.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-red-600 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center tabular-nums">
                {wishlist.length}
              </span>
            )}
          </button>

          {/* Cart Trigger */}
          <button
            type="button"
            onClick={openCart}
            className="relative p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            title="Open cart"
            aria-label={`Open shopping cart with ${totalCount} items`}
          >
            <ShoppingBag className="w-4 h-4" />
            {totalCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-[#171717] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center tabular-nums">
                {totalCount}
              </span>
            )}
          </button>

          <div className="h-4 w-px bg-slate-200 hidden sm:block mx-1" />

          {/* User Account / Sign In */}
          {isAuthenticated && user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-100 transition-colors text-left cursor-pointer"
              >
                <div className="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-semibold">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span className="hidden sm:inline-block text-xs font-medium text-slate-800 max-w-[110px] truncate">
                  {user.name}
                </span>
              </button>

              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-white border border-[#E5E7EB] rounded-xl shadow-lg py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-3.5 py-2.5 border-b border-slate-100">
                    <p className="text-xs font-semibold text-slate-900 truncate">{user.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                    <span className="inline-block mt-1 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                      Role: {user.role}
                    </span>
                  </div>

                  <div className="py-1">
                    <button
                      onClick={() => handleLinkClick('/orders')}
                      className="w-full text-left px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <Package className="w-3.5 h-3.5 text-slate-400" />
                      My Orders
                    </button>
                    <button
                      onClick={() => handleLinkClick('/addresses')}
                      className="w-full text-left px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      Saved Addresses
                    </button>
                    <button
                      onClick={() => handleLinkClick('/wishlist')}
                      className="w-full text-left px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 transition-colors cursor-pointer"
                    >
                      <Heart className="w-3.5 h-3.5 text-slate-400" />
                      Wishlist ({wishlist.length})
                    </button>
                    {user.role === 'admin' && (
                      <button
                        onClick={() => handleLinkClick('/admin')}
                        className="w-full text-left px-3.5 py-2 text-xs text-slate-900 font-medium hover:bg-slate-50 flex items-center gap-2.5 transition-colors cursor-pointer"
                      >
                        <Shield className="w-3.5 h-3.5 text-slate-900" />
                        Admin Dashboard
                      </button>
                    )}
                  </div>

                  <div className="border-t border-slate-100 pt-1">
                    <button
                      onClick={() => {
                        logout();
                        setUserDropdownOpen(false);
                        onNavigate('/');
                      }}
                      className="w-full text-left px-3.5 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handleLinkClick('/login')}
                className="text-xs font-medium text-slate-700 hover:text-slate-900 px-2.5 py-1.5 rounded-md hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Login
              </button>
              <button
                onClick={() => handleLinkClick('/register')}
                className="text-xs font-medium text-white bg-[#171717] hover:bg-slate-800 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                Register
              </button>
            </div>
          )}

          {/* Mobile Menu Hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E5E7EB] bg-white px-4 pt-3 pb-4 space-y-1.5">
          {navLinks.map((link) => (
            <button
              key={link.path}
              onClick={() => handleLinkClick(link.path)}
              className={`block w-full text-left px-3 py-2 rounded-lg text-sm font-medium ${
                currentPath === link.path
                  ? 'bg-slate-100 text-slate-900'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {link.name}
            </button>
          ))}

          <button
            onClick={() => handleLinkClick('/wishlist')}
            className="block w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            Wishlist ({wishlist.length})
          </button>
          <button
            onClick={() => handleLinkClick('/addresses')}
            className="block w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            Shipping Addresses
          </button>

          {!isAuthenticated && (
            <div className="pt-2 border-t border-slate-100 flex gap-2">
              <button
                onClick={() => handleLinkClick('/login')}
                className="flex-1 py-2 text-center text-xs font-medium border border-slate-200 rounded-lg text-slate-700"
              >
                Login
              </button>
              <button
                onClick={() => handleLinkClick('/register')}
                className="flex-1 py-2 text-center text-xs font-medium bg-[#171717] text-white rounded-lg"
              >
                Register
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
