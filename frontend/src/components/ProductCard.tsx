import React from 'react';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { ShoppingBag, ArrowUpRight, Heart } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  onViewDetails: (productId: string | number) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onViewDetails }) => {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const inWishlist = isInWishlist(product.id);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product, 1);
  };

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleWishlist(product);
  };

  const isLowStock = product.stock > 0 && product.stock <= 5;
  const isOutOfStock = product.stock <= 0;

  return (
    <div
      onClick={() => onViewDetails(product.id)}
      className="group relative flex flex-col bg-white border border-[#E5E7EB] rounded-xl overflow-hidden hover:border-slate-300 hover:shadow-md transition-all duration-200 cursor-pointer"
    >
      {/* Product Image Stage */}
      <div className="relative w-full aspect-square bg-[#F7F8FA] overflow-hidden flex items-center justify-center border-b border-[#F0F2F5]">
        <img
          src={product.image}
          alt={product.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
          onError={(e) => {
            // Elegant fallback SVG if image host is unavailable
            (e.target as HTMLImageElement).src = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500"><rect width="500" height="500" fill="%23f8fafc"/><circle cx="250" cy="250" r="120" fill="%23e2e8f0"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%23475569" font-size="18" font-family="sans-serif">${encodeURIComponent(product.name.slice(0, 20))}</text></svg>`;
          }}
        />

        {/* Wishlist Affordance */}
        <button
          type="button"
          onClick={handleWishlistToggle}
          aria-label={inWishlist ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all duration-150 shadow-xs ${inWishlist
              ? 'bg-red-50 text-red-600 border border-red-200'
              : 'bg-white/90 text-slate-500 hover:text-slate-900 border border-[#E5E7EB]'
            }`}
          title={inWishlist ? 'In your wishlist' : 'Save to wishlist'}
        >
          <Heart className={`w-3.5 h-3.5 ${inWishlist ? 'fill-current' : ''}`} />
        </button>

        {/* Quick Add Floating Button */}
        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={isOutOfStock}
          aria-label={`Add ${product.name} to cart`}
          className="absolute bottom-3 right-3 p-2.5 bg-white/95 backdrop-blur-xs text-[#171717] rounded-lg shadow-sm border border-[#E5E7EB] opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-all duration-150 hover:bg-[#171717] hover:text-white disabled:opacity-40 disabled:cursor-not-allowed"
          title="Add to cart"
        >
          <ShoppingBag className="w-4 h-4" />
        </button>
      </div>

      {/* Product Info Block */}
      <div className="flex flex-col flex-1 p-4">
        {/* Unboxed Metadata with Typographic Separator */}
        <div className="flex items-center gap-1.5 text-xs text-[#6B7280] mb-1.5">
          <span className="uppercase tracking-wider font-semibold text-[11px] text-slate-700">
            {product.category}
          </span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          {isOutOfStock ? (
            <span className="text-red-600 font-medium">Out of stock</span>
          ) : isLowStock ? (
            <span className="text-amber-700 font-medium">Only {product.stock} left</span>
          ) : (
            <span className="text-emerald-700 font-medium">In stock</span>
          )}
        </div>

        {/* Product Name */}
        <h3 className="text-sm font-semibold text-[#171717] line-clamp-1 group-hover:text-slate-700 transition-colors">
          {product.name}
        </h3>

        {/* Price & Action Row */}
        <div className="mt-3 pt-3 border-t border-[#F3F4F6] flex items-center justify-between">
          <div className="text-base font-semibold text-[#171717] tabular-nums">
            {new Intl.NumberFormat('en-IN', {
              style: 'currency',
              currency: 'INR',
              maximumFractionDigits: 2,
            }).format(product.price)}
          </div>

          <span className="inline-flex items-center text-xs font-medium text-[#525252] group-hover:text-[#171717] transition-colors">
            Details
            <ArrowUpRight className="w-3.5 h-3.5 ml-0.5 opacity-60 group-hover:opacity-100 transition-opacity" />
          </span>
        </div>
      </div>
    </div>
  );
};
