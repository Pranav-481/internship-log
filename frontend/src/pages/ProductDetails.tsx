import React, { useEffect, useState } from 'react';
import { Product } from '../types';
import { api } from '../services/api';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/Button';
import { LoadingState } from '../components/LoadingState';
import { ErrorMessage } from '../components/ErrorMessage';

import {
  ArrowLeft,
  Plus,
  Minus,
  ShoppingBag,
  Check,
  Heart,
  ShieldCheck,
  Truck,
  Package,
  ChevronRight,
  RefreshCw
} from 'lucide-react';

interface ProductDetailsProps {
  productId: string | number;
  onBack: () => void;
}

export const ProductDetails: React.FC<ProductDetailsProps> = ({
  productId,
  onBack,
}) => {
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [addedAnimation, setAddedAnimation] = useState<boolean>(false);

  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { showToast } = useToast();

  const inWishlist = product ? isInWishlist(product.id) : false;

  const currencyFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  });

  // Load Product
  const loadProduct = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await api.getProductById(productId);

      setProduct(data);
      setQuantity(1);

      // Recently Viewed Products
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

  // Add Product to Cart
  const handleAddToCart = () => {
    if (!product) return;

    if (product.stock <= 0) {
      showToast('This product is currently unavailable.');
      return;
    }

    if (quantity > product.stock) {
      showToast('Requested quantity is not available.');
      return;
    }

    addToCart(product, quantity);

    setAddedAnimation(true);

    showToast(`Added ${quantity}x "${product.name}" to cart`);

    setTimeout(() => {
      setAddedAnimation(false);
    }, 2000);
  };

  // Quantity Controls
  const decreaseQuantity = () => {
    setQuantity((previous) => Math.max(1, previous - 1));
  };

  const increaseQuantity = () => {
    if (!product) return;

    setQuantity((previous) =>
      Math.min(product.stock, previous + 1)
    );
  };

  // Loading State
  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to products
        </button>

        <LoadingState
          count={1}
          message="Loading product details..."
        />
      </div>
    );
  }

  // Error State
  if (error || !product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 mb-8 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">

      {/* Breadcrumb Navigation */}
      <div className="flex items-center flex-wrap gap-2 text-xs text-slate-500 mb-8">

        <button
          onClick={onBack}
          className="hover:text-slate-900 transition-colors"
        >
          Products
        </button>

        <ChevronRight className="w-3.5 h-3.5" />

        <span className="text-slate-700 font-medium">
          {product.category}
        </span>

        <ChevronRight className="w-3.5 h-3.5" />

        <span className="text-slate-900 font-semibold truncate max-w-[180px]">
          {product.name}
        </span>

      </div>

      {/* Main Product Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-start">

        {/* LEFT: Product Image and Benefits */}
        <div className="space-y-5">

          <div className="relative aspect-square bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm group">

            <div className="absolute inset-0 bg-slate-50/50" />

            <img
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="relative w-full h-full object-contain p-8 sm:p-12 transition-transform duration-500 group-hover:scale-105"
              onError={(e) => {
                (e.target as HTMLImageElement).src =
                  `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500"><rect width="500" height="500" fill="%23f8fafc"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%2364748b" font-size="20">SmartCart Product</text></svg>`;
              }}
            />

            {/* Wishlist Button */}
            <button
              type="button"
              onClick={() => toggleWishlist(product)}
              className={`absolute top-5 right-5 w-11 h-11 flex items-center justify-center rounded-full border shadow-sm backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${inWishlist
                  ? 'bg-red-50 text-red-600 border-red-200'
                  : 'bg-white/90 text-slate-600 border-slate-200 hover:text-red-500'
                }`}
              title={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
              aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
            >
              <Heart
                className={`w-5 h-5 ${inWishlist ? 'fill-current' : ''}`}
              />
            </button>

            {/* Product Availability Badge */}
            <div className="absolute bottom-5 left-5">
              {isOutOfStock ? (
                <span className="px-3 py-1.5 rounded-full bg-red-50 text-red-700 text-xs font-semibold border border-red-200">
                  Out of Stock
                </span>
              ) : (
                <span className="px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
                  Available
                </span>
              )}
            </div>

          </div>

          {/* Product Benefits */}
          <div className="grid grid-cols-3 gap-3 mt-6">

            <div className="flex flex-col items-center text-center p-3 sm:p-4 rounded-xl bg-slate-50 border border-slate-100 hover:border-slate-300 hover:shadow-sm transition-all">
              <RefreshCw className="w-6 h-6 text-slate-700 mb-2" />
              <p className="text-xs sm:text-sm font-semibold text-slate-800">
                7 Days
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Replacement
              </p>
            </div>

            <div className="flex flex-col items-center text-center p-3 sm:p-4 rounded-xl bg-slate-50 border border-slate-100 hover:border-slate-300 hover:shadow-sm transition-all">
              <ShieldCheck className="w-6 h-6 text-slate-700 mb-2" />
              <p className="text-xs sm:text-sm font-semibold text-slate-800">
                Secure
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Shipping
              </p>
            </div>

            <div className="flex flex-col items-center text-center p-3 sm:p-4 rounded-xl bg-slate-50 border border-slate-100 hover:border-slate-300 hover:shadow-sm transition-all">
              <Truck className="w-6 h-6 text-slate-700 mb-2" />
              <p className="text-xs sm:text-sm font-semibold text-slate-800">
                Free
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Delivery
              </p>
            </div>

          </div>

        </div>

        {/* RIGHT: Product Information */}
        <div className="flex flex-col">

          {/* Category and SKU */}
          <div className="flex flex-wrap items-center gap-2 mb-4">

            <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold uppercase tracking-wide">
              {product.category}
            </span>

            {product.sku && (
              <span className="text-xs text-slate-500 font-medium">
                SKU: {product.sku}
              </span>
            )}

          </div>

          {/* Product Name */}
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight leading-tight">
            {product.name}
          </h1>

          {/* Product Price */}
          <div className="mt-5">

            <p className="text-3xl sm:text-4xl font-bold text-slate-900 tabular-nums">
              {currencyFormatter.format(product.price)}
            </p>

            <p className="text-xs text-slate-500 mt-2">
              Inclusive of applicable taxes
            </p>

          </div>

          {/* Divider */}
          <div className="border-t border-slate-200 my-6" />

          {/* Stock Information */}
          <div className="mb-6">

            {isOutOfStock ? (
              <div className="flex items-center gap-2 text-red-600">
                <span className="w-2 h-2 rounded-full bg-red-500" />
                <span className="text-sm font-semibold">
                  Currently unavailable
                </span>
              </div>
            ) : isLowStock ? (
              <div className="flex items-center gap-2 text-amber-700">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                <span className="text-sm font-semibold">
                  Only {product.stock} units left
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-emerald-700">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-sm font-semibold">
                  In Stock
                </span>
              </div>
            )}

          </div>

          {/* Product Description */}
          <div className="mb-7">

            <h2 className="text-sm font-semibold text-slate-900 mb-3">
              Product Description
            </h2>

            <p className="text-sm text-slate-600 leading-7">
              {product.description}
            </p>

          </div>

          {/* Additional Details */}
          {product.details && product.details.length > 0 && (
            <div className="mb-7">

              <h2 className="text-sm font-semibold text-slate-900 mb-3">
                Product Highlights
              </h2>

              <ul className="space-y-2">

                {product.details.map((detail, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-3 text-sm text-slate-600"
                  >
                    <Check className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <span>{detail}</span>
                  </li>
                ))}

              </ul>

            </div>
          )}

          {/* Divider */}
          <div className="border-t border-slate-200 mb-6" />

          {/* Quantity Selector */}
          <div className="mb-6">

            <label className="block text-sm font-semibold text-slate-900 mb-3">
              Quantity
            </label>

            <div className="flex items-center justify-between sm:justify-start gap-5">

              <div className="flex items-center h-12 border border-slate-200 rounded-xl bg-white shadow-sm">

                <button
                  type="button"
                  onClick={decreaseQuantity}
                  disabled={quantity <= 1 || isOutOfStock}
                  className="w-11 h-full flex items-center justify-center text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-l-xl transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>

                <span className="w-12 text-center text-sm font-semibold text-slate-900 tabular-nums">
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={increaseQuantity}
                  disabled={quantity >= product.stock || isOutOfStock}
                  className="w-11 h-full flex items-center justify-center text-slate-600 hover:bg-slate-50 hover:text-slate-900 rounded-r-xl transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>

              </div>

              {!isOutOfStock && (
                <span className="text-xs text-slate-500">
                  {product.stock} units available
                </span>
              )}

            </div>

          </div>

          {/* Add to Cart Button */}
          <Button
            variant="primary"
            size="lg"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            className="w-full rounded-xl h-12 shadow-sm hover:shadow-md hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 cursor-pointer"
            leftIcon={
              addedAnimation ? (
                <Check className="w-5 h-5" />
              ) : (
                <ShoppingBag className="w-5 h-5" />
              )
            }
          >
            {addedAnimation
              ? 'Added to Cart'
              : isOutOfStock
                ? 'Currently Unavailable'
                : `Add to Cart · ${currencyFormatter.format(product.price * quantity)}`}
          </Button>

          {/* Wishlist Button */}
          <button
            type="button"
            onClick={() => {
              toggleWishlist(product);
              showToast(
                inWishlist
                  ? 'Removed from wishlist'
                  : 'Added to wishlist'
              );
            }}
            className={`mt-3 w-full h-12 flex items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${inWishlist
                ? 'bg-red-50 text-red-600 border-red-200'
                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'
              }`}
          >

            <Heart
              className={`w-4 h-4 ${inWishlist ? 'fill-current' : ''}`}
            />

            {inWishlist
              ? 'Remove from Wishlist'
              : 'Add to Wishlist'}

          </button>

          {/* Product Specifications */}
          {product.specs && product.specs.length > 0 && (
            <div className="mt-9 pt-7 border-t border-slate-200">

              <div className="flex items-center gap-2 mb-5">
                <Package className="w-4 h-4 text-slate-700" />

                <h2 className="text-base font-semibold text-slate-900">
                  Technical Specifications
                </h2>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">

                {product.specs.map((spec, index) => (
                  <div
                    key={index}
                    className={`flex justify-between items-center gap-4 px-4 py-3.5 text-sm ${index !== product.specs!.length - 1
                        ? 'border-b border-slate-100'
                        : ''
                      }`}
                  >

                    <span className="text-slate-500">
                      {spec.label}
                    </span>

                    <span className="font-semibold text-slate-900 text-right">
                      {spec.value}
                    </span>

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
