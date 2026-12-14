import { useEffect, useState } from 'react';
import {
  Heart,
  LogIn,
  LogOut,
  Menu,
  Package,
  Search,
  ShieldCheck,
  ShoppingCart,
  Store,
  User as UserIcon,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  getUserDisplayName,
  getUserInitials,
  getUserPhotoUrl,
} from '../utils/format';

export type AppView =
  | 'storefront'
  | 'orders'
  | 'admin'
  | 'checkout'
  | 'product'
  | 'not_found';

interface HeaderProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  user: User | null;
  isAdmin: boolean;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  wishlistCount: number;
  bagCount: number;
  onOpenAuth: () => void;
  onOpenWishlist: () => void;
  onOpenBag: () => void;
  onLogout: () => void;
}

export function Header({
  currentView,
  onNavigate,
  user,
  isAdmin,
  searchQuery,
  onSearchChange,
  wishlistCount,
  bagCount,
  onOpenAuth,
  onOpenWishlist,
  onOpenBag,
  onLogout,
}: HeaderProps) {
  const [headerDpFailed, setHeaderDpFailed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const userPhotoUrl = getUserPhotoUrl(user);
  const userDisplayName = getUserDisplayName(user);

  useEffect(() => {
    setHeaderDpFailed(false);
  }, [userPhotoUrl, user?.uid]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [currentView, user?.uid]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  const handleSearchInput = (val: string) => {
    onSearchChange(val);
    if (currentView !== 'storefront' && val.trim().length > 0) {
      onNavigate('storefront');
    }
  };

  const handleMobileNav = (view: AppView) => {
    setMobileMenuOpen(false);
    if (view === 'orders' && !user) {
      onOpenAuth();
      return;
    }
    onNavigate(view);
  };

  return (
    <>
      <header className="sticky top-0 z-40 transform-gpu bg-white border-b border-gray-200 shadow-2xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-5">
          {/* Left: Mobile 3-Line Menu Button + Brand Logo */}
          <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu-drawer"
              className="md:hidden inline-flex items-center justify-center w-10 h-10 -ml-1.5 text-gray-700 hover:text-[#9f2089] hover:bg-[#fdf2fa] rounded-md transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089]"
            >
              <Menu className="w-6 h-6" aria-hidden="true" />
            </button>

            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('storefront');
              }}
              className="text-base sm:text-2xl font-extrabold tracking-tight text-[#9f2089] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089] rounded-sm"
            >
              KAJU COLLECTION
            </a>
          </div>

          {/* Center: Prominent Search Bar (Desktop & Tablet) */}
          <div className="hidden md:flex flex-1 max-w-xl relative">
            <Search
              className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => handleSearchInput(e.target.value)}
              placeholder="Search for Kurtis, Sarees, Gown, Western Wear..."
              aria-label="Search dresses by title or category"
              className="w-full h-10 pl-10 pr-9 text-sm bg-white border border-gray-300 rounded-md text-gray-800 placeholder:text-gray-400 focus:outline-none focus:border-[#9f2089] focus:ring-1 focus:ring-[#9f2089]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Right: Mobile shows ONLY Login + Cart; Desktop/Tablet shows Admin + Login + Wishlist + Cart */}
          <div className="flex items-center gap-1 sm:gap-3.5 shrink-0">
            {/* Desktop/Tablet Admin button (on mobile this lives inside the left 3-line menu) */}
            {isAdmin && (
              <button
                type="button"
                onClick={() =>
                  onNavigate(currentView === 'admin' ? 'storefront' : 'admin')
                }
                className={`hidden md:flex flex-col items-center justify-center px-2 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089] ${
                  currentView === 'admin'
                    ? 'text-[#9f2089] bg-[#fdf2fa]'
                    : 'text-[#9f2089] hover:bg-[#fdf2fa]'
                }`}
              >
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                <span className="text-[11px] font-semibold leading-tight mt-0.5">
                  Admin
                </span>
              </button>
            )}

            {/* Profile / Login Button */}
            <button
              type="button"
              onClick={onOpenAuth}
              title={
                user
                  ? `${userDisplayName}${user.email ? ` (${user.email})` : ''}`
                  : 'Profile, Login & Order History'
              }
              className="flex flex-col items-center justify-center px-2 py-1 text-gray-700 hover:text-[#9f2089] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089]"
            >
              {user ? (
                userPhotoUrl && !headerDpFailed ? (
                  <img
                    src={userPhotoUrl}
                    alt={`${userDisplayName} profile photo`}
                    referrerPolicy="no-referrer"
                    onError={() => setHeaderDpFailed(true)}
                    className="w-5 h-5 rounded-full object-cover border border-[#f2c6ea]"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="w-5 h-5 rounded-full bg-[#fdf2fa] border border-[#f2c6ea] text-[#9f2089] text-[10px] font-bold flex items-center justify-center"
                  >
                    {getUserInitials(userDisplayName)}
                  </span>
                )
              ) : (
                <UserIcon className="w-5 h-5" aria-hidden="true" />
              )}
              <span className="text-[10px] sm:text-[11px] font-medium leading-tight mt-0.5 max-w-[60px] sm:max-w-[68px] truncate">
                {user ? userDisplayName.split(' ')[0] : 'Login'}
              </span>
            </button>

            {/* Desktop/Tablet Wishlist Button (on mobile this lives inside the left 3-line menu) */}
            <button
              type="button"
              onClick={onOpenWishlist}
              aria-label={`Open wishlist, ${wishlistCount} saved items`}
              className="hidden md:flex relative flex-col items-center justify-center px-2 py-1 text-gray-700 hover:text-[#9f2089] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089]"
            >
              <span className="relative">
                <Heart className="w-5 h-5" aria-hidden="true" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-[#9f2089] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {wishlistCount}
                  </span>
                )}
              </span>
              <span className="text-[11px] font-medium leading-tight mt-0.5">
                Wishlist
              </span>
            </button>

            {/* Cart Button */}
            <button
              type="button"
              onClick={onOpenBag}
              aria-label={`Open cart, ${bagCount} items`}
              className="relative flex flex-col items-center justify-center px-2 py-1 text-gray-700 hover:text-[#9f2089] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089]"
            >
              <span className="relative">
                <ShoppingCart className="w-5 h-5" aria-hidden="true" />
                {bagCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-[#9f2089] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {bagCount}
                  </span>
                )}
              </span>
              <span className="text-[10px] sm:text-[11px] font-medium leading-tight mt-0.5">
                CART
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="md:hidden px-3 pb-2.5">
          <div className="relative">
            <Search
              className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => handleSearchInput(e.target.value)}
              placeholder="Search for Kurtis, Sarees, Gown, Western Wear..."
              aria-label="Search dresses by title or category"
              className="w-full h-9 pl-9 pr-8 text-xs sm:text-sm bg-[#F5F5F7] border border-gray-200 rounded-md text-gray-800 placeholder:text-gray-500 focus:outline-none focus:bg-white focus:border-[#9f2089]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Left-Side 3-Line Drawer Menu */}
      {mobileMenuOpen && (
        <div
          id="mobile-menu-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
          className="md:hidden fixed inset-0 z-50 flex justify-start bg-black/50"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[295px] h-full bg-white shadow-2xl flex flex-col justify-between pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
          >
            <div className="overflow-y-auto">
              {/* Drawer Header */}
              <div className="px-4 py-4 border-b border-gray-200 flex items-center justify-between gap-3">
                <span className="text-base font-extrabold tracking-tight text-[#9f2089]">
                  KAJU COLLECTION
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="p-2 -mr-1 text-gray-500 hover:text-gray-900 rounded-md cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Signed-In User Summary */}
              <div className="px-4 py-3.5 bg-[#F8F8FA] border-b border-gray-200">
                {user ? (
                  <div className="flex items-center gap-3">
                    {userPhotoUrl && !headerDpFailed ? (
                      <img
                        src={userPhotoUrl}
                        alt={`${userDisplayName} profile photo`}
                        referrerPolicy="no-referrer"
                        onError={() => setHeaderDpFailed(true)}
                        className="w-10 h-10 rounded-full object-cover border border-[#f2c6ea] shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-[#fdf2fa] border border-[#f2c6ea] text-[#9f2089] text-sm font-bold flex items-center justify-center shrink-0">
                        {getUserInitials(userDisplayName)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-gray-900 truncate">
                        {userDisplayName}
                      </p>
                      {user.email && (
                        <p className="text-xs text-gray-500 truncate">
                          {user.email}
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenAuth();
                    }}
                    className="w-full py-2.5 px-3 min-h-[44px] inline-flex items-center justify-center gap-2 text-sm font-bold text-white bg-[#9f2089] hover:bg-[#821970] rounded-md cursor-pointer"
                  >
                    <LogIn className="w-4 h-4" aria-hidden="true" />
                    <span>Sign In / Create Account</span>
                  </button>
                )}
              </div>

              {/* Navigation & Account Actions */}
              <nav aria-label="Mobile navigation" className="divide-y divide-gray-100">
                <button
                  type="button"
                  onClick={() => handleMobileNav('storefront')}
                  className={`w-full px-4 py-3.5 min-h-[48px] flex items-center gap-3 text-left text-sm font-semibold transition-colors cursor-pointer ${
                    currentView === 'storefront'
                      ? 'text-[#9f2089] bg-[#fdf2fa]'
                      : 'text-gray-800 hover:bg-gray-50'
                  }`}
                >
                  <Store className="w-5 h-5 text-[#9f2089] shrink-0" aria-hidden="true" />
                  <span>Shop Dresses</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleMobileNav('orders')}
                  className={`w-full px-4 py-3.5 min-h-[48px] flex items-center gap-3 text-left text-sm font-semibold transition-colors cursor-pointer ${
                    currentView === 'orders'
                      ? 'text-[#9f2089] bg-[#fdf2fa]'
                      : 'text-gray-800 hover:bg-gray-50'
                  }`}
                >
                  <Package className="w-5 h-5 text-[#9f2089] shrink-0" aria-hidden="true" />
                  <span>My Order History</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenWishlist();
                  }}
                  className="w-full px-4 py-3.5 min-h-[48px] flex items-center justify-between gap-3 text-left text-sm font-semibold text-gray-800 hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Heart className="w-5 h-5 text-[#9f2089] shrink-0" aria-hidden="true" />
                    <span>Saved Wishlist</span>
                  </span>
                  {wishlistCount > 0 && (
                    <span className="text-xs font-bold text-[#9f2089] tabular-nums">
                      {wishlistCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuth();
                  }}
                  className="w-full px-4 py-3.5 min-h-[48px] flex items-center gap-3 text-left text-sm font-semibold text-gray-800 hover:bg-gray-50 transition-colors cursor-pointer"
                >
                  <UserIcon className="w-5 h-5 text-[#9f2089] shrink-0" aria-hidden="true" />
                  <span>{user ? 'My Account' : 'Sign In / Sign Up'}</span>
                </button>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => handleMobileNav('admin')}
                    className={`w-full px-4 py-3.5 min-h-[48px] flex items-center gap-3 text-left text-sm font-semibold transition-colors cursor-pointer ${
                      currentView === 'admin'
                        ? 'text-[#9f2089] bg-[#fdf2fa]'
                        : 'text-[#9f2089] hover:bg-[#fdf2fa]/60'
                    }`}
                  >
                    <ShieldCheck className="w-5 h-5 text-[#9f2089] shrink-0" aria-hidden="true" />
                    <span>Admin Panel</span>
                  </button>
                )}

                {user && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onLogout();
                    }}
                    className="w-full px-4 py-3.5 min-h-[48px] flex items-center gap-3 text-left text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-5 h-5 text-red-600 shrink-0" aria-hidden="true" />
                    <span>Logout</span>
                  </button>
                )}
              </nav>
            </div>

            <div className="px-4 py-3 border-t border-gray-200 text-[11px] text-gray-500">
              KAJU COLLECTION · Women&apos;s Boutique Dresses
            </div>
          </div>
        </div>
      )}
    </>
  );
}
