import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  Clock,
  CheckCircle2,
  ChefHat,
  Bike,
  PackageCheck,
  RefreshCw,
  History,
  Radio,
  MapPin,
  XCircle,
  ShoppingBag
} from 'lucide-react';
import { api } from '../services/api';

const ORDER_STEPS = [
  { key: 'Placed', label: 'Order Placed', desc: 'Waiting for restaurant confirmation', icon: ShoppingBag },
  { key: 'Accepted', label: 'Accepted', desc: 'Restaurant confirmed your order', icon: CheckCircle2 },
  { key: 'Preparing', label: 'Preparing', desc: 'Kitchen & brewmaster packing your order', icon: ChefHat },
  { key: 'Out for Delivery', label: 'Out for Delivery', desc: 'Rider is on the way to your address', icon: Bike },
  { key: 'Delivered', label: 'Delivered', desc: 'Order delivered! Enjoy your feast', icon: PackageCheck }
];

export default function CustomerOrdersModal({
  isOpen,
  onClose,
  initialTab = 'tracker',
  highlightOrderId = null
}) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [historyFilter, setHistoryFilter] = useState('All');

  const fetchOrders = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);

    const res = await api.buyer.getMyOrders();
    if (res.success && Array.isArray(res.data)) {
      setOrders(res.data);
    }

    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab(initialTab);
    fetchOrders(false);

    const interval = setInterval(() => {
      fetchOrders(true);
    }, 4000);

    return () => clearInterval(interval);
  }, [isOpen, initialTab, fetchOrders]);

  const handleCancelOrder = async (mongoId) => {
    const res = await api.buyer.cancelOrder(mongoId);
    if (res.success) {
      fetchOrders(true);
    }
  };

  if (!isOpen) return null;

  const activeOrders = orders.filter(
    (o) => !['Delivered', 'Cancelled'].includes(o.orderStatus)
  );
  const recentlyFinished = orders.filter(
    (o) =>
      o.orderStatus === 'Delivered' &&
      (o.orderId === highlightOrderId ||
        (o.deliveredAt && Date.now() - new Date(o.deliveredAt).getTime() < 30 * 60 * 1000))
  );

  const trackerOrders = activeOrders.length > 0 ? activeOrders : recentlyFinished.slice(0, 2);

  const historyOrders = orders.filter((o) => {
    if (historyFilter === 'All') return true;
    return o.orderStatus === historyFilter;
  });

  const getStepIndex = (status) => {
    const idx = ORDER_STEPS.findIndex((s) => s.key === status);
    return idx === -1 ? 0 : idx;
  };

  const getStatusTime = (order, statusKey) => {
    const entry = (order.statusHistory || []).find((h) => h.status === statusKey);
    if (!entry?.updatedAt) return null;
    return new Date(entry.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl bg-zinc-900 border border-zinc-700 rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-zinc-800 bg-zinc-950 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-lg sm:text-xl font-black text-white font-['Cabinet_Grotesk',sans-serif] truncate">
                My Orders & Live Tracker
              </h3>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold shrink-0">
                <Radio className="w-3 h-3 animate-pulse" /> Live
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              Real-time status synced directly with the restaurant kitchen
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => fetchOrders(true)}
              title="Refresh Orders"
              className="p-2 rounded-full bg-zinc-800 hover:bg-zinc-700 text-amber-400 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-300 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-4 sm:px-6 border-b border-zinc-800 flex items-center gap-4 sm:gap-6 bg-zinc-900 shrink-0">
          <button
            onClick={() => setActiveTab('tracker')}
            className={`py-3 text-xs sm:text-sm font-bold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'tracker'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Live Tracker ({activeOrders.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`py-3 text-xs sm:text-sm font-bold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'history'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-zinc-400 hover:text-white'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Order History ({orders.length})</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#0f1115] space-y-4">
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center text-zinc-400 gap-3">
              <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin"></div>
              <span className="text-xs">Loading your orders...</span>
            </div>
          ) : activeTab === 'tracker' ? (
            trackerOrders.length === 0 ? (
              <div className="py-12 text-center bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6">
                <PackageCheck className="w-10 h-10 text-amber-400/60 mx-auto mb-3" />
                <h4 className="text-base font-bold text-white">No active orders right now</h4>
                <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">
                  Place an order from any restaurant to track its live preparation and delivery status here.
                </p>
                {orders.length > 0 && (
                  <button
                    onClick={() => setActiveTab('history')}
                    className="mt-4 px-4 py-2 rounded-xl bg-amber-400 text-black text-xs font-black hover:bg-amber-300"
                  >
                    View Order History ({orders.length})
                  </button>
                )}
              </div>
            ) : (
              trackerOrders.map((order) => {
                const currentStep = getStepIndex(order.orderStatus);
                const isDelivered = order.orderStatus === 'Delivered';

                return (
                  <div
                    key={order._id}
                    className={`rounded-2xl border p-4 sm:p-5 space-y-4 ${
                      isDelivered
                        ? 'bg-emerald-950/20 border-emerald-500/40'
                        : 'bg-zinc-900 border-zinc-800'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-zinc-800">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-black text-amber-400">
                            #{order.orderId}
                          </span>
                          <span
                            className={`text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider ${
                              isDelivered
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : 'bg-amber-400/20 text-amber-300'
                            }`}
                          >
                            {order.orderStatus}
                          </span>
                        </div>
                        <div className="text-sm font-bold text-white mt-0.5">
                          {order.restaurantName}
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-sm font-black text-amber-400">₹{order.grandTotal}</div>
                        <div className="text-[11px] text-zinc-400">
                          {new Date(order.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      </div>
                    </div>

                    {/* 5-step Live Stepper */}
                    <div className="space-y-3">
                      {ORDER_STEPS.map((step, idx) => {
                        const Icon = step.icon;
                        const done = idx <= currentStep;
                        const active = idx === currentStep && !isDelivered;
                        const stepTime = getStatusTime(order, step.key);

                        return (
                          <div key={step.key} className="flex items-start gap-3">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all ${
                                isDelivered && idx === ORDER_STEPS.length - 1
                                  ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/30'
                                  : done
                                  ? 'bg-amber-400 text-black'
                                  : 'bg-zinc-800 text-zinc-500'
                              } ${active ? 'ring-4 ring-amber-400/25' : ''}`}
                            >
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="flex-1 min-w-0 pt-0.5">
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className={`text-xs font-bold ${
                                    done ? 'text-white' : 'text-zinc-500'
                                  }`}
                                >
                                  {step.label}
                                </span>
                                {stepTime && (
                                  <span className="text-[10px] font-mono text-zinc-400">
                                    {stepTime}
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-zinc-400">{step.desc}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Items + Address + Actions */}
                    <div className="pt-3 border-t border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      <div className="text-zinc-400 flex items-center gap-1.5 min-w-0">
                        <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
                        <span className="truncate">{order.deliveryAddress}</span>
                      </div>

                      {order.orderStatus === 'Placed' && (
                        <button
                          onClick={() => handleCancelOrder(order._id)}
                          className="px-3 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-400 border border-red-500/30 font-bold text-xs flex items-center gap-1 self-start sm:self-auto shrink-0"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Cancel Order
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )
          ) : (
            <div className="space-y-4">
              {/* History Filter Pills */}
              <div className="flex items-center gap-2 flex-wrap">
                {['All', 'Delivered', 'Cancelled'].map((status) => (
                  <button
                    key={status}
                    onClick={() => setHistoryFilter(status)}
                    className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                      historyFilter === status
                        ? 'bg-amber-400 text-black'
                        : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>

              {historyOrders.length === 0 ? (
                <div className="py-10 text-center bg-zinc-900/60 border border-zinc-800 rounded-2xl p-6 text-xs text-zinc-400">
                  No orders found in this category.
                </div>
              ) : (
                historyOrders.map((order) => (
                  <div
                    key={order._id}
                    className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-2.5 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-zinc-800">
                      <div>
                        <span className="font-mono text-amber-400 font-bold">#{order.orderId}</span>
                        <span className="text-zinc-500 mx-1.5">•</span>
                        <span className="font-bold text-white text-sm">{order.restaurantName}</span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                          order.orderStatus === 'Delivered'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : order.orderStatus === 'Cancelled'
                            ? 'bg-red-500/20 text-red-400'
                            : 'bg-amber-400/20 text-amber-300'
                        }`}
                      >
                        {order.orderStatus}
                      </span>
                    </div>

                    <div className="space-y-1 text-zinc-300">
                      {(order.items || []).map((item, idx) => (
                        <div key={idx} className="flex justify-between gap-2">
                          <span>
                            {item.quantity}x {item.name}
                          </span>
                          <span className="font-semibold text-white shrink-0">
                            ₹{item.price * item.quantity}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-zinc-800/80 flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-400">
                      <span>
                        {new Date(order.createdAt).toLocaleString([], {
                          dateStyle: 'medium',
                          timeStyle: 'short'
                        })}
                      </span>
                      <span className="text-sm font-black text-amber-400">
                        Total: ₹{order.grandTotal}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
