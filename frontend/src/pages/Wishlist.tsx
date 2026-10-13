import React from 'react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { Trash2, ShoppingBag, ArrowRight } from 'lucide-react';

interface WishlistProps {
  onNavigate: (path: string) => void;
  onViewDetails: (productId: string | number) => void;
}

export const Wishlist: React.FC<WishlistProps> = ({ onNavigate, onViewDetails }) => {
  const { wishlist, removeFromWishlist, clearWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const handleMoveToCart = (product: any) => {
    addToCart(product, 1);
    removeFromWishlist(product.id);
    showToast(`Moved "${product.name}" to your shopping bag`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5E7EB]">
        <div>
          <span className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider">
            Personal Collection
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#171717] mt-1">
            My Wishlist
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
            Saved objects for future consideration ({wishlist.length} {wishlist.length === 1 ? 'item' : 'items'}).
          </p>
        </div>

        {wishlist.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={clearWishlist}
            className="self-start sm:self-auto text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            Clear Wishlist
          </Button>
        )}
      </div>

      {wishlist.length === 0 ? (
        <EmptyState
          title="Your wishlist is empty"
          description="Browse our curated catalog and tap the heart icon on any product to save it here for later."
          actionLabel="Explore Products"
          onAction={() => onNavigate('/products')}
        />
      ) : (
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {wishlist.map((product) => (
            <div
              key={product.id}
              className="group flex flex-col bg-white border border-[#E5E7EB] rounded-xl overflow-hidden hover:border-slate-300 hover:shadow-md transition-all duration-200"
            >
              <div
                onClick={() => onViewDetails(product.id)}
                className="relative w-full aspect-square bg-[#F7F8FA] overflow-hidden flex items-center justify-center cursor-pointer border-b border-[#F0F2F5]"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="%23f1f5f9"/></svg>`;
                  }}
                />
              </div>

              <div className="flex flex-col flex-1 p-4 justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-[#6B7280] mb-1">
                    <span className="uppercase tracking-wider font-semibold text-[11px]">{product.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className={product.stock > 0 ? 'text-emerald-700 font-medium' : 'text-red-600 font-medium'}>
                      {product.stock > 0 ? 'In stock' : 'Out of stock'}
                    </span>
                  </div>

                  <h3
                    onClick={() => onViewDetails(product.id)}
                    className="text-sm font-semibold text-[#171717] line-clamp-1 cursor-pointer hover:text-slate-700"
                  >
                    {product.name}
                  </h3>

                  <p className="text-base font-semibold text-[#171717] tabular-nums mt-2">
                    ${product.price.toFixed(2)}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    className="flex-1 text-xs"
                    disabled={product.stock <= 0}
                    onClick={() => handleMoveToCart(product)}
                    leftIcon={<ShoppingBag className="w-3.5 h-3.5" />}
                  >
                    Move to Bag
                  </Button>
                  <button
                    onClick={() => removeFromWishlist(product.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-slate-50 transition-colors cursor-pointer"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
