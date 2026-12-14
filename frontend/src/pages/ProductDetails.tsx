import React, { useEffect, useState } from 'react';
import { Product } from '../types';
import { api } from '../services/api';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/Button';
import { LoadingState } from '../components/LoadingState';
import { ErrorMessage } from '../components/ErrorMessage';
import { ArrowLeft, Plus, Minus, ShoppingBag, Check, Shield, Truck, Heart } from 'lucide-react';

interface ProductDetailsProps {
  productId: string | number;
  onBack: () => void;
}

export const ProductDetails: React.FC<ProductDetailsProps> = ({ productId, onBack }) => {
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [addedAnimation, setAddedAnimation] = useState<boolean>(false);

  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { showToast } = useToast();

  const inWishlist = product ? isInWishlist(product.id) : false;

  const loadProduct = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await api.getProductById(productId);
      setProduct(data);

      const storageKey = 'smartcart_recently_viewed';
      const savedProducts = JSON.parse(
        localStorage.getItem(storageKey) || '[]'
      );

      const updatedProducts = [
        data.id,
        ...savedProducts.filter(
          (id: string | number) => String(id) !== String(data.id)
        ),
      ].slice(0, 6);

      localStorage.setItem(
        storageKey,
        JSON.stringify(updatedProducts)
      );

    } catch (err: any) {
      setError(err.message || 'Unable to retrieve product details.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProduct();
  }, [productId]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, quantity);
    setAddedAnimation(true);
    showToast(`Added ${quantity}x "${product.name}" to cart`);
    setTimeout(() => setAddedAnimation(false), 2000);
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 mb-8 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to products
        </button>
        <LoadingState count={1} message="Loading object specifications..." />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 mb-8 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to products
        </button>
        <ErrorMessage
          title="Product Unavailable"
          message={error || 'Product not found.'}
          onRetry={loadProduct}
        />
      </div>
    );
  }

  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Back Button */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs font-medium text-[#6B7280] hover:text-[#171717] mb-8 transition-colors group cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
        <span>Back to catalog</span>
      </button>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Left Column: Product Image Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative w-full aspect-square bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden p-6 sm:p-10 flex items-center justify-center shadow-xs">
            <img
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover rounded-xl"
              onError={(e) => {
                (e.target as HTMLImageElement).src = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500"><rect width="500" height="500" fill="%23f8fafc"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%2364748b" font-size="20">SmartCart Object</text></svg>`;
              }}
            />

            {/* Quick Wishlist on image */}
            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              className={`absolute top-5 right-5 p-3 rounded-full backdrop-blur-md transition-all duration-150 shadow-sm cursor-pointer ${inWishlist
                  ? 'bg-red-50 text-red-600 border border-red-200'
                  : 'bg-white/90 text-slate-600 hover:text-slate-900 border border-[#E5E7EB]'
                }`}
              title={inWishlist ? 'In wishlist' : 'Save to wishlist'}
            >
              <Heart className={`w-4 h-4 ${inWishlist ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Secondary reassurance tiles */}
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="p-4 bg-white border border-[#E5E7EB] rounded-xl flex items-center gap-3">
              <Shield className="w-4 h-4 text-slate-600 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-slate-900">2-Year Guarantee</p>
                <p className="text-[11px] text-slate-500">Comprehensive manufacturer warranty</p>
              </div>
            </div>
            <div className="p-4 bg-white border border-[#E5E7EB] rounded-xl flex items-center gap-3">
              <Truck className="w-4 h-4 text-slate-600 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-slate-900">Fast Dispatch</p>
                <p className="text-[11px] text-slate-500">Ships within 24 hours</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Contiguous Purchase Module */}
        <div className="lg:col-span-5 flex flex-col space-y-6">
          {/* Metadata & Title */}
          <div>
            <div className="flex items-center gap-2 text-xs text-[#6B7280] mb-2">
              <span className="uppercase tracking-wider font-semibold text-[11px] text-[#171717]">
                {product.category}
              </span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              {product.sku && (
                <>
                  <span className="font-mono text-[11px]">SKU: {product.sku}</span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                </>
              )}
              {isOutOfStock ? (
                <span className="text-red-600 font-medium">Out of stock</span>
              ) : isLowStock ? (
                <span className="text-amber-700 font-medium">Low stock ({product.stock} units left)</span>
              ) : (
                <span className="text-emerald-700 font-medium">In stock ({product.stock} units)</span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#171717] leading-snug">
              {product.name}
            </h1>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-2xl sm:text-3xl font-bold text-[#171717] tabular-nums">
                ${product.price.toFixed(2)}
              </span>
              <span className="text-xs text-[#6B7280]">USD taxes included</span>
            </div>
          </div>

          <div className="h-px bg-[#E5E7EB]" />

          {/* Description Prose */}
          <div className="text-sm text-[#525252] leading-relaxed">
            <p>{product.description}</p>
          </div>

          {/* Craftsmanship Details */}
          {product.details && product.details.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-[#171717] uppercase tracking-wider">
                Craftsmanship & Engineering
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-600">
                {product.details.map((detail, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-1.5 shrink-0" />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Quantity Selector & Add To Cart CTA */}
          <div className="pt-2 space-y-3">
            <label className="block text-xs font-semibold text-[#171717] uppercase tracking-wider">
              Quantity
            </label>
            <div className="flex items-center gap-3">
              {/* Stepper */}
              <div className="flex items-center border border-[#D1D5DB] rounded-lg bg-white h-11 px-1">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1 || isOutOfStock}
                  className="p-2 text-slate-500 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-semibold text-slate-900 tabular-nums select-none">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  disabled={quantity >= product.stock || isOutOfStock}
                  className="p-2 text-slate-500 hover:text-slate-900 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Add Button */}
              <Button
                variant="primary"
                size="lg"
                disabled={isOutOfStock}
                onClick={handleAddToCart}
                className="flex-1 cursor-pointer"
                leftIcon={addedAnimation ? <Check className="w-4 h-4 text-emerald-400" /> : <ShoppingBag className="w-4 h-4" />}
              >
                {addedAnimation ? 'Added to Bag' : isOutOfStock ? 'Sold Out' : `Add to Bag · $${(product.price * quantity).toFixed(2)}`}
              </Button>
            </div>
          </div>

          {/* Specifications Table */}
          {product.specs && product.specs.length > 0 && (
            <div className="mt-8 pt-6 border-t border-[#E5E7EB]">
              <h3 className="text-xs font-semibold text-[#171717] uppercase tracking-wider mb-3">
                Technical Specifications
              </h3>
              <div className="border border-[#E5E7EB] rounded-xl overflow-hidden text-xs divide-y divide-[#E5E7EB] bg-white">
                {product.specs.map((spec, i) => (
                  <div key={i} className="flex justify-between py-2.5 px-4">
                    <span className="text-slate-500">{spec.label}</span>
                    <span className="font-medium text-slate-900 tabular-nums">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
