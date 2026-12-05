import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronRight, Package, RefreshCcw } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { formatDate, formatUsd } from '@/lib/format';
import type { Customer, Order, Subscription } from '@/lib/types';
import { orderStatusColor } from '@/components/ProductPhoto';
import { PageSpinner } from '@/components/Guards';

export default function Account() {
  const { session } = useAuth();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!session?.user) return;
    const uid = session.user.id;
    let cancelled = false;

    async function load() {
      const { data: cust, error: custErr } = await supabase
        .from('customers')
        .select('*')
        .eq('user_id', uid)
        .maybeSingle();
      if (cancelled) return;
      if (custErr || !cust?.customer_id) {
        if (!cancelled) {
          setError('Could not find a customer record for your login.');
          setLoading(false);
        }
        return;
      }
      const customerId = cust.customer_id as string;

      const [ordersRes, subRes] = await Promise.all([
        supabase
          .from('orders')
          .select('*, order_items(line_no, sku, quantity, unit_price, line_total, products(name))')
          .eq('customer_id', customerId)
          .order('order_date', { ascending: false }),
        supabase
          .from('subscriptions')
          .select('*, subscription_plans(name, description)')
          .eq('customer_id', customerId)
          .maybeSingle(),
      ]);
      if (cancelled) return;

      setCustomer(cust as Customer);
      if (ordersRes.error) setError('Could not load your orders.');
      else setOrders((ordersRes.data as Order[]) ?? []);
      if (!subRes.error) setSubscription((subRes.data as Subscription) ?? null);
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [session]);

  if (loading) return <PageSpinner />;

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-display font-semibold mb-8">My account</h1>
      {error && <p className="mb-6 rounded-md bg-red-950/60 border border-red-800 text-red-200 px-4 py-3">{error}</p>}

      {customer && (
        <section className="card p-5 mb-10">
          <p className="font-display text-lg font-semibold text-stone-100">
            {[customer.first_name, customer.last_name].filter(Boolean).join(' ')}
          </p>
          <p className="text-sm text-stone-400">{customer.email}</p>
        </section>
      )}

      <section className="mb-12">
        <h2 className="text-lg font-semibold text-stone-200 mb-4 flex items-center gap-2">
          <Package className="w-5 h-5 text-orange-500" /> Order history
        </h2>
        {orders.length === 0 ? (
          <div className="card p-8 text-center text-stone-400">
            You have no orders yet. <Link to="/shop" className="text-orange-400 hover:text-orange-300">Browse sauces</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((o) => (
              <OrderRow key={o.order_id} order={o} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold text-stone-200 mb-4 flex items-center gap-2">
          <RefreshCcw className="w-5 h-5 text-orange-500" /> My subscription
        </h2>
        {subscription ? (
          <div className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold text-stone-100">{subscription.subscription_plans?.[0]?.name ?? 'Subscription'}</p>
                {subscription.subscription_plans?.[0]?.description && (
                  <p className="text-sm text-stone-400 mt-1">{subscription.subscription_plans[0].description}</p>
                )}
              </div>
              <div className="text-sm text-stone-300 text-right">
                <p>
                  Status: <span className="capitalize font-medium">{subscription.status}</span>
                </p>
                <p className="text-stone-400">Next ship date: {formatDate(subscription.next_ship_date)}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="card p-8 text-center text-stone-400">
            You don't have a subscription yet.{' '}
            <Link to="/subscriptions" className="text-orange-400 hover:text-orange-300">
              See our monthly boxes
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}

function OrderRow({ order }: { order: Order }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="card overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="w-full flex flex-wrap items-center gap-3 justify-between p-4 hover:bg-stone-800/40 transition-colors text-left"
      >
        <div className="flex items-center gap-3 min-w-0">
          {open ? <ChevronDown className="w-4 h-4 text-stone-500" /> : <ChevronRight className="w-4 h-4 text-stone-500" />}
          <div>
            <span className="font-semibold text-stone-100">{order.order_id}</span>
            <span className="text-sm text-stone-500 ml-3">{formatDate(order.order_date)}</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${orderStatusColor[order.status] ?? orderStatusColor.canceled}`}>
            {order.status}
          </span>
          <span className="font-semibold text-orange-400">{formatUsd(Number(order.total))}</span>
        </div>
      </button>
      {open && (
        <div className="border-t border-stone-800 px-4 py-3">
          <ul className="text-sm text-stone-400 space-y-1">
            {order.order_items?.map((li) => (
              <li key={li.line_no} className="flex justify-between">
                <span>
                  {li.quantity} × {li.products?.[0]?.name ?? li.sku}
                </span>
                <span>{formatUsd(Number(li.line_total))}</span>
              </li>
            ))}
          </ul>
          <dl className="text-sm text-stone-400 mt-3 pt-3 border-t border-stone-800 flex justify-between">
            <dt>Shipping</dt>
            <dd>{Number(order.shipping) === 0 ? 'Free' : formatUsd(Number(order.shipping))}</dd>
          </dl>
        </div>
      )}
    </div>
  );
}
