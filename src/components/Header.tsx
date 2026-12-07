import { useEffect, useState } from 'react';
import {
  Heart,
  Search,
  ShieldCheck,
  ShoppingCart,
  User as UserIcon,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  getUserDisplayName,
  getUserInitials,
  getUserPhotoUrl,
} from '../utils/format';

export type AppView = 'storefront' | 'orders' | 'admin' | 'checkout';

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
}: HeaderProps) {
  const [headerDpFailed, setHeaderDpFailed] = useState(false);

  const userPhotoUrl = getUserPhotoUrl(user);
  const userDisplayName = getUserDisplayName(user);

  useEffect(() => {
    setHeaderDpFailed(false);
  }, [userPhotoUrl, user?.uid]);

  const handleSearchInput = (val: string) => {
    onSearchChange(val);
    if (currentView !== 'storefront' && val.trim().length > 0) {
      onNavigate('storefront');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-2xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-5">
        {/* Left: Meesho-style Magenta Brand Logo */}
        <button
          type="button"
          onClick={() => onNavigate('storefront')}
          className="text-base sm:text-2xl font-extrabold tracking-tight text-[#9f2089] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089] rounded-sm"
        >
          KAJU COLLECTION
        </button>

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

        {/* Right: Icon + Label Actions */}
        <div className="flex items-center gap-1 sm:gap-3.5 shrink-0">
          {isAdmin && (
            <button
              type="button"
              onClick={() =>
                onNavigate(currentView === 'admin' ? 'storefront' : 'admin')
              }
              className={`flex flex-col items-center justify-center px-1.5 sm:px-2 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089] ${
                currentView === 'admin'
                  ? 'text-[#9f2089] bg-[#fdf2fa]'
                  : 'text-[#9f2089] hover:bg-[#fdf2fa]'
              }`}
            >
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              <span className="text-[10px] sm:text-[11px] font-semibold leading-tight mt-0.5">
                Admin
              </span>
            </button>
          )}

          {/* Profile / Login or Account Window */}
          <button
            type="button"
            onClick={onOpenAuth}
            title={
              user
                ? `${userDisplayName}${user.email ? ` (${user.email})` : ''}`
                : 'Profile, Login & Order History'
            }
            className="flex flex-col items-center justify-center px-1.5 sm:px-2 py-1 text-gray-700 hover:text-[#9f2089] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089]"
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
            <span className="text-[10px] sm:text-[11px] font-medium leading-tight mt-0.5 max-w-[68px] truncate">
              {user ? userDisplayName.split(' ')[0] : 'Login'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenWishlist}
            aria-label={`Open wishlist, ${wishlistCount} saved items`}
            className="relative flex flex-col items-center justify-center px-1.5 sm:px-2 py-1 text-gray-700 hover:text-[#9f2089] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089]"
          >
            <span className="relative">
              <Heart className="w-5 h-5" aria-hidden="true" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1.5 -right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-[#9f2089] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {wishlistCount}
                </span>
              )}
            </span>
            <span className="text-[10px] sm:text-[11px] font-medium leading-tight mt-0.5">
              Wishlist
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`Open cart, ${bagCount} items`}
            className="relative flex flex-col items-center justify-center px-1.5 sm:px-2 py-1 text-gray-700 hover:text-[#9f2089] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9f2089]"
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
  );
}
