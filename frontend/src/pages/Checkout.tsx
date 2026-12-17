import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { Address } from '../types';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { MapPin, CreditCard, Banknote, ShieldCheck, Check, ArrowRight, ArrowLeft } from 'lucide-react';

interface CheckoutProps {
  onNavigate: (path: string) => void;
}

export const Checkout: React.FC<CheckoutProps> = ({ onNavigate }) => {
  const { items, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'credit_card' | 'cash_on_delivery' | 'bank_transfer'>('credit_card');
  const [orderNotes, setOrderNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // New Address inline fallback if none exists
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [recipientName, setRecipientName] = useState(user?.name || '');
  const [phone, setPhone] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');

  useEffect(() => {
    api.getAddresses(user?.id).then((list) => {
      setAddresses(list);
      const def = list.find((a) => a.isDefault) || list[0];
      if (def) setSelectedAddressId(def.id);
      else setShowNewAddressForm(true);
    });
  }, [user]);

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-slate-900">Your shopping bag is empty</h2>
        <p className="text-xs text-slate-500 mt-2 mb-6">
          Add items to your cart before proceeding to checkout.
        </p>
        <Button variant="primary" onClick={() => onNavigate('/products')}>
          Browse Catalog
        </Button>
      </div>
    );
  }

  const subtotal = totalPrice;

  const shippingFee = subtotal >= 500 ? 0 : 50;

  const codFee = paymentMethod === 'cash_on_delivery' ? 10 : 0;

  const finalTotal = subtotal + shippingFee + codFee;

  const handlePlaceOrder = async () => {
    let finalAddress: Address | undefined;

    if (showNewAddressForm) {
      if (!recipientName || !phone || !street || !city || !state || !postalCode) {
        showToast('Please fill out all required address fields', 'error');
        return;
      }
      try {
        finalAddress = await api.createAddress({
          userId: user?.id || 'usr-guest',
          recipientName,
          phone,
          street,
          city,
          state,
          postalCode,
          country: 'India',
          isDefault: true,
        });
      } catch {
        showToast('Failed to save shipping address', 'error');
        return;
      }
    } else {
      finalAddress = addresses.find((a) => a.id === selectedAddressId);
    }

    if (!finalAddress) {
      showToast('Please select or enter a shipping destination', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const order = await api.createOrder({
        userId: user?.id || 'usr-guest',
        userName: user?.name || finalAddress.recipientName,
        userEmail: user?.email || 'guest@domain.com',
        items: items,
        shippingAddress: finalAddress,
        paymentMethod,
        notes: orderNotes,
      });

      clearCart();
      showToast(`Order #${order.orderNumber} successfully placed!`);
      onNavigate(`/orders/${order.id}`);
    } catch (err: any) {
      showToast(err.message || 'Failed to submit order', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <button
        onClick={() => onNavigate('/products')}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 mb-6 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Continue shopping
      </button>

      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#171717] mb-8">
        Checkout & Dispatch
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column: Delivery & Payment Details */}
        <div className="lg:col-span-7 space-y-8">
          {/* 1. Shipping Address Selection */}
          <div className="p-6 bg-white border border-[#E5E7EB] rounded-2xl shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-slate-900" />
                <h2 className="text-sm font-bold text-slate-900">1. Shipping Address</h2>
              </div>
              {addresses.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowNewAddressForm(!showNewAddressForm)}
                  className="text-xs font-medium text-slate-900 hover:underline cursor-pointer"
                >
                  {showNewAddressForm ? 'Use Saved Address' : '+ New Address'}
                </button>
              )}
            </div>

            {showNewAddressForm ? (
              <div className="space-y-3 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    label="Recipient Name"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="Full name"
                    required
                  />
                  <Input
                    label="Phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    required
                  />
                </div>
                <Input
                  label="Street Address"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="Street and house number"
                  required
                />
                <div className="grid grid-cols-3 gap-3">
                  <Input
                    label="City"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City"
                    required
                  />
                  <Input
                    label="State"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="Tamil Nadu"
                    required
                  />
                  <Input
                    label="Postal Code"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="PIN code"
                    required
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {addresses.map((addr) => (
                  <label
                    key={addr.id}
                    className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${selectedAddressId === addr.id
                      ? 'border-slate-900 bg-slate-50/50 ring-1 ring-slate-900'
                      : 'border-[#E5E7EB] hover:border-slate-300'
                      }`}
                  >
                    <input
                      type="radio"
                      name="shippingAddress"
                      value={addr.id}
                      checked={selectedAddressId === addr.id}
                      onChange={() => setSelectedAddressId(addr.id)}
                      className="mt-1 text-slate-900 focus:ring-slate-900"
                    />
                    <div className="text-xs space-y-0.5">
                      <p className="font-bold text-slate-900">{addr.recipientName}</p>
                      <p className="text-slate-600">{addr.street} {addr.apartment}</p>
                      <p className="text-slate-600">{addr.city}, {addr.state} {addr.postalCode}</p>
                      <p className="text-slate-500 font-mono text-[11px] pt-1">{addr.phone}</p>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* 2. Payment Method */}
          <div className="p-6 bg-white border border-[#E5E7EB] rounded-2xl shadow-xs">
            <div className="flex items-center gap-2 mb-4">
              <CreditCard className="w-4 h-4 text-slate-900" />
              <h2 className="text-sm font-bold text-slate-900">2. Payment Method</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div
                onClick={() => setPaymentMethod('credit_card')}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${paymentMethod === 'credit_card'
                  ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900'
                  : 'border-[#E5E7EB] hover:border-slate-300'
                  }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <CreditCard className="w-4 h-4 text-slate-700" />
                  {paymentMethod === 'credit_card' && <Check className="w-3.5 h-3.5 text-slate-900" />}
                </div>
                <h4 className="text-xs font-semibold text-slate-900">Credit Card</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">Direct encrypted card</p>
              </div>

              <div
                onClick={() => setPaymentMethod('cash_on_delivery')}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${paymentMethod === 'cash_on_delivery'
                  ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900'
                  : 'border-[#E5E7EB] hover:border-slate-300'
                  }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <Banknote className="w-4 h-4 text-slate-700" />
                  {paymentMethod === 'cash_on_delivery' && <Check className="w-3.5 h-3.5 text-slate-900" />}
                </div>
                <h4 className="text-xs font-semibold text-slate-900">Cash on Delivery</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">Pay upon package arrival</p>
              </div>

              <div
                onClick={() => setPaymentMethod('bank_transfer')}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${paymentMethod === 'bank_transfer'
                  ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900'
                  : 'border-[#E5E7EB] hover:border-slate-300'
                  }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <ShieldCheck className="w-4 h-4 text-slate-700" />
                  {paymentMethod === 'bank_transfer' && <Check className="w-3.5 h-3.5 text-slate-900" />}
                </div>
                <h4 className="text-xs font-semibold text-slate-900">Bank Wire</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">Direct ACH / Wire</p>
              </div>
            </div>

            {/* Order Notes */}
            <div className="mt-5 pt-4 border-t border-slate-100">
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Delivery Instructions (Optional)
              </label>
              <textarea
                value={orderNotes}
                onChange={(e) => setOrderNotes(e.target.value)}
                placeholder="Gate code, porch drop-off, or specific delivery instructions..."
                rows={2}
                className="w-full text-xs p-3 border border-[#E5E7EB] rounded-lg focus:outline-none focus:border-slate-900"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Order Summary & Review */}
        <div className="lg:col-span-5">
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-xs sticky top-24 space-y-6">
            <h2 className="text-sm font-bold text-slate-900 pb-3 border-b border-slate-100">
              Order Review ({items.reduce((s, i) => s + i.quantity, 0)} items)
            </h2>

            {/* Items list preview */}
            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {items.map(({ product, quantity }) => (
                <div key={product.id} className="flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3">
                    <img
                      src={product.image}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 object-cover rounded-lg bg-slate-50 border border-slate-200 shrink-0"
                    />
                    <div>
                      <p className="font-semibold text-slate-900 line-clamp-1">{product.name}</p>
                      <p className="text-slate-500">Qty: {quantity}</p>
                    </div>
                  </div>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    ₹{(product.price * quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            {/* Calculations */}
            <div className="space-y-2 pt-4 border-t border-slate-100 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-900 tabular-nums">₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Standard Dispatch</span>
                <span className={shippingFee === 0 ? 'text-emerald-700 font-medium' : 'tabular-nums font-semibold text-slate-900'}>
                  {shippingFee === 0 ? 'Free (over ₹500)' : '₹50.00'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>COD Charge</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {codFee === 0 ? '₹0.00' : `₹${codFee.toFixed(2)}`}
                </span>
              </div>
              <div className="flex justify-between text-slate-500 text-[11px]">
                <span>Taxes</span>
                <span>Included</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-slate-200 text-base font-bold text-slate-900">
                <span>Total Due</span>
                <span className="tabular-nums">₹{finalTotal.toFixed(2)}</span>
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              className="w-full cursor-pointer"
              isLoading={isSubmitting}
              onClick={handlePlaceOrder}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Complete Order · ₹{finalTotal.toFixed(2)}
            </Button>

            <p className="text-[11px] text-center text-slate-400">
              Orders are encrypted and processed through Go REST endpoints.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
