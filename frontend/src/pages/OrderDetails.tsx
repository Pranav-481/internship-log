import React, { useState, useEffect } from 'react';
import { Order, OrderStatus } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/Button';
import { ArrowLeft, Check, Clock, Truck, CheckCircle2, PackageCheck, Copy, Shield, MapPin, CreditCard } from 'lucide-react';

interface OrderDetailsProps {
  orderId: string;
  onBack: () => void;
  onNavigate: (path: string) => void;
}

export const OrderDetails: React.FC<OrderDetailsProps> = ({ orderId, onBack, onNavigate }) => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadOrder = async () => {
    setIsLoading(true);
    try {
      const data = await api.getOrderById(orderId);
      setOrder(data);
    } catch {
      showToast('Order could not be loaded', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
  }, [orderId]);

  const handleCopyTracking = () => {
    if (order?.trackingNumber) {
      navigator.clipboard.writeText(order.trackingNumber);
      showToast('Tracking number copied to clipboard');
    }
  };

  const handleAdminStatusChange = async (newStatus: OrderStatus) => {
    if (!order) return;

    try {
      const updated = await api.updateOrderStatus(order.id, newStatus);

      setOrder((prev) => ({
        ...prev!,
        ...updated,
        items: updated.items ?? prev!.items ?? [],
      }));

      showToast(`Order status updated to "${newStatus}"`);
    } catch {
      showToast('Failed to update status', 'error');
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-xs text-slate-500">Loading order details...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-sm font-semibold text-slate-900">Order not found</p>
        <Button variant="outline" size="sm" onClick={onBack} className="mt-4">
          Back to Orders
        </Button>
      </div>
    );
  }

  // Steps for timeline
  const steps: { key: OrderStatus; label: string; desc: string }[] = [
    { key: 'pending', label: 'Order Placed', desc: 'Order received and verified' },
    { key: 'processing', label: 'Processing', desc: 'Packed at warehouse' },
    { key: 'shipped', label: 'In Transit', desc: 'Handed to courier' },
    { key: 'delivered', label: 'Delivered', desc: 'Signed and delivered' },
  ];

  const getStepIndex = (st: OrderStatus) => {
    if (st === 'cancelled') return -1;
    return steps.findIndex((s) => s.key === st);
  };

  const currentStepIdx = getStepIndex(order.status);
  const formatPrice = (amount: number) =>
    `₹${(amount || 0).toFixed(2)}`;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 mb-6 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to all orders
      </button>

      {/* Header card */}
      <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 shadow-xs mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5E7EB]">
          <div>
            <span className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider">
              Order Confirmation
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-[#171717] mt-1 flex items-center gap-3">
              <span>{order.orderNumber}</span>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider bg-slate-100 text-slate-800">
                {order.status}
              </span>
            </h1>
            <p className="text-xs text-[#6B7280] mt-1">
              Placed on {new Date(order.createdAt).toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </div>

          {order.trackingNumber && (
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
              <Truck className="w-4 h-4 text-slate-600" />
              <div className="text-xs">
                <span className="text-slate-500 block text-[10px] uppercase">Tracking #</span>
                <span className="font-mono font-semibold text-slate-900">{order.trackingNumber}</span>
              </div>
              <button
                onClick={handleCopyTracking}
                className="p-1.5 hover:bg-slate-200 rounded text-slate-500 transition-colors ml-1 cursor-pointer"
                title="Copy tracking number"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Visual Fulfillment Step Tracker */}
        <div className="pt-8 pb-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 relative">
            {steps.map((step, idx) => {
              const isPassed = currentStepIdx >= idx;
              const isCurrent = currentStepIdx === idx;
              return (
                <div key={step.key} className="flex flex-col items-center text-center">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold transition-all ${isCurrent
                      ? 'bg-slate-900 text-white ring-4 ring-slate-100'
                      : isPassed
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-400'
                      }`}
                  >
                    {isPassed && !isCurrent ? <Check className="w-4 h-4" /> : idx + 1}
                  </div>
                  <h4 className={`text-xs font-bold mt-2.5 ${isPassed ? 'text-slate-900' : 'text-slate-400'}`}>
                    {step.label}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Admin Quick Status Modifier */}
        {user?.role === 'admin' && (
          <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-amber-50/60 p-4 rounded-xl border border-amber-200">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-amber-700" />
              <span className="text-xs font-bold text-amber-900">Admin Control: Update Status</span>
            </div>
            <div className="flex items-center gap-2">
              {(['pending', 'processing', 'shipped', 'delivered', 'cancelled'] as OrderStatus[]).map((st) => (
                <button
                  key={st}
                  onClick={() => handleAdminStatusChange(st)}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold capitalize cursor-pointer transition-colors ${order.status === st
                    ? 'bg-slate-900 text-white'
                    : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                    }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Items List (col-span-2) */}
        <div className="md:col-span-2 bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 pb-3 border-b border-slate-100">
            Ordered Items ({order.items?.length ?? 0})
          </h3>

          <div className="divide-y divide-slate-100">
            {order.items.map((item) => (
              <div key={item.id} className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  {item.productImage ? (
                    <img
                      src={item.productImage}
                      alt={item.productName}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 object-cover rounded-lg bg-slate-50 border border-slate-200 shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-lg bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center text-[10px] text-slate-400">
                      No Image
                    </div>
                  )}
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">{item.productName}</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Quantity: {item.quantity} · ₹{item.productPrice.toFixed(2)} each
                    </p>
                  </div>
                </div>

                <span className="text-sm font-semibold text-slate-900 tabular-nums">
                  ₹{item.totalPrice.toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-semibold text-slate-900">
                ₹{order.subtotal.toFixed(2)}
              </span>
            </div>

            <div className="flex justify-between">
              <span>Shipping</span>
              <span className="font-semibold text-slate-900">
                ₹{order.shippingFee.toFixed(2)}
              </span>
            </div>

            <div className="flex justify-between">
              <span>COD Charge</span>
              <span className="font-semibold text-slate-900">
                ₹{order.paymentMethod === 'cash_on_delivery' ? '10.00' : '0.00'}
              </span>
            </div>

            <div className="flex justify-between">
              <span>Tax</span>
              <span className="font-semibold text-slate-900">₹0.00</span>
            </div>

            <div className="flex justify-between pt-2 border-t border-slate-200 text-sm font-bold text-slate-900">
              <span>Total Paid</span>
              <span>₹{order.totalAmount.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Shipping & Payment Meta */}
        <div className="space-y-6">
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <MapPin className="w-4 h-4 text-slate-600" />
              <span>Shipping Destination</span>
            </div>
            <div className="text-xs text-slate-600 leading-relaxed">
              <p className="font-semibold text-slate-900">{order.shippingAddress.recipientName}</p>
              <p>{order.shippingAddress.street} {order.shippingAddress.apartment}</p>
              <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}</p>
              <p>{order.shippingAddress.country}</p>
              <p className="pt-1 text-slate-500 font-mono text-[11px]">{order.shippingAddress.phone}</p>
            </div>
          </div>

          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <CreditCard className="w-4 h-4 text-slate-600" />
              <span>Payment Details</span>
            </div>
            <div className="text-xs text-slate-600">
              <p className="font-semibold text-slate-900 capitalize">
                {order.paymentMethod.replace(/_/g, ' ')}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                Transaction settled via Go REST API.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
