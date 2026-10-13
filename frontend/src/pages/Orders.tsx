import React, { useState, useEffect } from 'react';
import { Order, OrderStatus } from '../types';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { Package, ArrowRight, Truck, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';

interface OrdersProps {
  onNavigate: (path: string) => void;
}

export const Orders: React.FC<OrdersProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);

  const loadOrders = async () => {
    setIsLoading(true);
    try {
      const data = await api.getOrders(user?.role === 'admin' ? undefined : user?.id);
      setOrders(data);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [user]);

  const filteredOrders = orders.filter((ord) => {
    if (filterStatus === 'all') return true;
    return ord.status === filterStatus;
  });

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'delivered':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5" /> Delivered
          </span>
        );
      case 'shipped':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200">
            <Truck className="w-3.5 h-3.5" /> Shipped
          </span>
        );
      case 'processing':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
            <Clock className="w-3.5 h-3.5" /> Processing
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-800 border border-red-200">
            <AlertTriangle className="w-3.5 h-3.5" /> Cancelled
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-800 border border-slate-200">
            <Clock className="w-3.5 h-3.5" /> Pending
          </span>
        );
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5E7EB]">
        <div>
          <span className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider">
            Fulfillment History
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#171717] mt-1">
            Orders & Tracking
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
            Review status updates and tracking details for your orders.
          </p>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          {['all', 'pending', 'processing', 'shipped', 'delivered'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg capitalize transition-all whitespace-nowrap cursor-pointer ${
                filterStatus === st
                  ? 'bg-[#171717] text-white shadow-xs'
                  : 'bg-white border border-[#E5E7EB] text-[#525252] hover:text-[#171717]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <EmptyState
          title="No orders found"
          description="You haven't placed any orders matching this status yet."
          actionLabel="Browse Catalog"
          onAction={() => onNavigate('/products')}
        />
      ) : (
        <div className="mt-8 space-y-6">
          {filteredOrders.map((order) => (
            <div
              key={order.id}
              className="bg-white border border-[#E5E7EB] rounded-2xl p-6 shadow-xs hover:border-slate-300 transition-all duration-150"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#E5E7EB] gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700">
                    <Package className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900">{order.orderNumber}</h3>
                      <span className="text-slate-300">·</span>
                      <span className="text-xs text-slate-500">
                        {new Date(order.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    {order.trackingNumber && (
                      <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                        Tracking: {order.trackingNumber}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4 self-start sm:self-auto">
                  {getStatusBadge(order.status)}
                  <span className="text-base font-bold text-slate-900 tabular-nums">
                    ${order.totalAmount.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Items row */}
              <div className="py-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 p-2 rounded-lg bg-slate-50 border border-slate-100">
                    <img
                      src={item.productImage}
                      alt={item.productName}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 object-cover rounded-md bg-white border border-slate-200 shrink-0"
                    />
                    <div className="text-xs min-w-0">
                      <p className="font-semibold text-slate-900 truncate">{item.productName}</p>
                      <p className="text-slate-500">Qty: {item.quantity} · ${(item.productPrice).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer row */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500 truncate max-w-sm">
                  Ship to: {order.shippingAddress.recipientName}, {order.shippingAddress.city}
                </span>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onNavigate(`/orders/${order.id}`)}
                  rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                  className="cursor-pointer"
                >
                  View Order Timeline
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
