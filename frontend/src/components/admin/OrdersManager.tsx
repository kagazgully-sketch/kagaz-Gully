'use client';

import { Mail, Phone, Receipt, CheckCircle2, Clock, XCircle } from 'lucide-react';

export interface AdminOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  items: {
    productId: string;
    title: string;
    slug: string;
    price: number;
    quantity: number;
  }[];
  couponCode?: string;
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  status: 'pending' | 'paid' | 'failed';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  emailSent: boolean;
  emailError?: string;
  paidAt?: string;
  createdAt: string;
}

export function OrdersManager({ orders }: { orders: AdminOrder[] }) {
  const paidOrders = orders.filter((o) => o.status === 'paid');
  const totalRevenue = paidOrders.reduce((s, o) => s + (o.totalAmount || 0), 0);
  const uniqueCustomers = new Set(
    paidOrders.map((o) => o.customerEmail.toLowerCase())
  ).size;

  return (
    <div className="space-y-4">
      {/* Quick Revenue Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl border border-border-soft bg-surface p-3.5 shadow-2xs">
          <p className="text-[11px] font-bold text-ink-muted">Paid Orders</p>
          <p className="mt-0.5 font-display text-xl font-extrabold text-plum">
            {paidOrders.length}
          </p>
        </div>
        <div className="rounded-2xl border border-border-soft bg-surface p-3.5 shadow-2xs">
          <p className="text-[11px] font-bold text-ink-muted">Total Revenue</p>
          <p className="mt-0.5 font-display text-xl font-extrabold text-emerald-700">
            ₹{totalRevenue}
          </p>
        </div>
        <div className="rounded-2xl border border-border-soft bg-surface p-3.5 shadow-2xs">
          <p className="text-[11px] font-bold text-ink-muted">Customers</p>
          <p className="mt-0.5 font-display text-xl font-extrabold text-plum">
            {uniqueCustomers}
          </p>
        </div>
      </div>

      {/* Orders List */}
      <div className="rounded-2xl border border-border-soft bg-surface p-4 shadow-[var(--shadow-nav)] sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <Receipt className="h-5 w-5 text-brand-red" />
          <h2 className="font-display text-lg font-bold text-plum">
            Customer Orders &amp; Leads ({orders.length})
          </h2>
        </div>

        {orders.length === 0 ? (
          <p className="rounded-xl bg-surface-muted p-6 text-center text-sm font-semibold text-ink-muted">
            No orders yet. Customer details and Razorpay payments will appear here.
          </p>
        ) : (
          <div className="space-y-2.5">
            {orders.map((order) => {
              const dateLabel = order.createdAt
                ? new Date(order.createdAt).toLocaleString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : '';

              return (
                <div
                  key={order.id}
                  className="rounded-xl border border-border-soft bg-surface-muted/50 p-3.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-extrabold text-plum">
                          {order.orderNumber}
                        </span>
                        {order.status === 'paid' ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                            <CheckCircle2 className="h-3 w-3" />
                            PAID
                          </span>
                        ) : order.status === 'pending' ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                            <Clock className="h-3 w-3" />
                            PENDING
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-bold text-red-700">
                            <XCircle className="h-3 w-3" />
                            FAILED
                          </span>
                        )}

                        {order.status === 'paid' && (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              order.emailSent
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {order.emailSent ? 'PDF Emailed' : 'Email Pending'}
                          </span>
                        )}

                        {dateLabel && (
                          <span className="text-[11px] font-medium text-ink-muted">
                            • {dateLabel}
                          </span>
                        )}
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-plum">
                        <span>{order.customerName}</span>
                        <a
                          href={`tel:${order.customerPhone}`}
                          className="inline-flex items-center gap-1 text-ink-muted hover:text-brand-red"
                        >
                          <Phone className="h-3 w-3" />
                          <span>{order.customerPhone}</span>
                        </a>
                        <a
                          href={`mailto:${order.customerEmail}`}
                          className="inline-flex items-center gap-1 text-ink-muted hover:text-brand-red"
                        >
                          <Mail className="h-3 w-3" />
                          <span>{order.customerEmail}</span>
                        </a>
                      </div>
                    </div>

                    <div className="text-right">
                      <p className="font-display text-lg font-extrabold text-plum">
                        ₹{order.totalAmount}
                      </p>
                      {order.razorpayPaymentId && (
                        <p className="font-mono text-[10px] text-ink-muted">
                          {order.razorpayPaymentId}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-1.5 border-t border-border-soft/70 pt-2">
                    {order.items.map((item, idx) => (
                      <span
                        key={`${item.productId}-${idx}`}
                        className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-plum shadow-2xs"
                      >
                        {item.title} × {item.quantity} (₹{item.price})
                      </span>
                    ))}
                    {order.couponCode && (
                      <span className="rounded-lg bg-emerald-50 px-2 py-1 text-[11px] font-bold text-emerald-700">
                        Coupon: {order.couponCode} (-₹{order.discountAmount})
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
