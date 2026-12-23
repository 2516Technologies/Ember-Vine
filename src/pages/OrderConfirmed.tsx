import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Order } from '@/lib/types';
import { formatUsd, formatDate } from '@/lib/format';
import { orderStatusColor } from '@/components/ProductPhoto';
import { PageSpinner, RequireAuth } from '@/components/Guards';

interface GuestOrder {
  order_id: string;
  subtotal: number;
  shipping: number;
  total: number;
  email: string;
}

export default function OrderConfirmed() {
  const guest = (useLocation().state as { guest?: GuestOrder } | null)?.guest;
  if (!guest)
    return (
      <RequireAuth>
        <SavedOrder />
      </RequireAuth>
    );

  return (
    <div className="max-w-lg mx-auto card p-10 text-center">
      <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-4" />
      <h1 className="text-3xl font-display font-semibold mb-2">Thank you!</h1>
      <p className="text-stone-400 mb-2">Your order number is</p>
      <p className="text-3xl font-display font-semibold text-orange-400 mb-8">{guest.order_id}</p>
      <div className="border border-stone-800 rounded-lg px-4 py-3 text-sm space-y-1 mb-6">
        <div className="flex justify-between text-stone-400"><span>Subtotal</span><span>{formatUsd(Number(guest.subtotal))}</span></div>
        <div className="flex justify-between text-stone-400"><span>Shipping</span><span>{Number(guest.shipping) === 0 ? 'Free' : formatUsd(Number(guest.shipping))}</span></div>
        <div className="flex justify-between font-semibold text-stone-100"><span>Total</span><span>{formatUsd(Number(guest.total))}</span></div>
      </div>
      <p className="text-stone-300 mb-2">Demo order for {guest.email}. No email is sent.</p>
      <p className="text-xs text-stone-500 mb-8">This is a demo. No payment was taken.</p>
      <Link to="/shop" className="btn-primary">Keep shopping</Link>
    </div>
  );
}

function SavedOrder() {
  const { orderId } = useParams<{ orderId: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderId) return;
    supabase
      .from('orders')
      .select('*, order_items(line_no, sku, quantity, unit_price, line_total, products(name))')
      .eq('order_id', orderId)
      .maybeSingle()
      .then(({ data, error: e }) => {
        if (e) setError('Could not load your order.');
        else if (!data) setError('Order not found.');
        else setOrder(data as Order);
        setLoading(false);
      });
  }, [orderId]);

  if (loading) return <PageSpinner />;
  if (error || !order)
    return (
      <div className="max-w-md mx-auto mt-16 card p-10 text-center">
        <p className="text-stone-300 mb-4">{error ?? 'Order not found.'}</p>
        <Link to="/account" className="btn-primary">View my orders</Link>
      </div>
    );

  return (
    <div className="max-w-lg mx-auto">
      <div className="card p-10 text-center">
        <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-4" />
        <h1 className="text-3xl font-display font-semibold mb-2">Thank you!</h1>
        <p className="text-stone-400 mb-6">Your order number is</p>
        <p className="text-3xl font-display font-semibold text-orange-400 mb-8">{order.order_id}</p>

        <div className="text-left border border-stone-800 rounded-lg divide-y divide-stone-800 mb-6">
          {order.order_items?.map((li) => (
            <div key={li.line_no} className="flex justify-between px-4 py-3 text-sm">
              <span className="text-stone-300">
                {li.quantity} × {li.products?.[0]?.name ?? li.sku}
              </span>
              <span className="text-stone-200">{formatUsd(Number(li.line_total))}</span>
            </div>
          ))}
          <div className="px-4 py-3 text-sm space-y-1">
            <div className="flex justify-between text-stone-400">
              <span>Subtotal</span><span>{formatUsd(Number(order.subtotal))}</span>
            </div>
            <div className="flex justify-between text-stone-400">
              <span>Shipping</span>
              <span>{Number(order.shipping) === 0 ? 'Free' : formatUsd(Number(order.shipping))}</span>
            </div>
            <div className="flex justify-between font-semibold text-stone-100">
              <span>Total</span><span>{formatUsd(Number(order.total))}</span>
            </div>
          </div>
        </div>

        <p className="text-xs text-stone-500 mb-8">
          Placed {formatDate(order.order_date)}. This is a demo. No payment was taken.
        </p>
        <div className="flex gap-3 justify-center">
          <Link to="/shop" className="btn-secondary">Keep shopping</Link>
          <Link to="/account" className="btn-primary">View my orders</Link>
        </div>
        <span className={`hidden ${orderStatusColor[order.status] ?? ''}`} />
      </div>
    </div>
  );
}
