import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LogIn, Package } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { formatDate, formatUsd } from '@/lib/format';
import type { Subscription, SubscriptionPlan } from '@/lib/types';
import { PageSpinner } from '@/components/Guards';

export default function Subscriptions() {
  const { session } = useAuth();
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!session?.user) {
      setLoading(false);
      return;
    }
    let cancelled = false;

    async function load() {
      const [plansRes, custRes] = await Promise.all([
        supabase.from('subscription_plans').select('*, subscription_plan_items(quantity, sku, products(name))').order('price_usd'),
        supabase.from('customers').select('customer_id').eq('user_id', session!.user.id).maybeSingle(),
      ]);
      if (cancelled) return;
      if (plansRes.error) setError('Could not load subscription plans.');
      else setPlans((plansRes.data as SubscriptionPlan[]) ?? []);

      if (!custRes.error && custRes.data?.customer_id) {
        const { data: sub } = await supabase
          .from('subscriptions')
          .select('*, subscription_plans(name, description)')
          .eq('customer_id', custRes.data.customer_id)
          .maybeSingle();
        if (!cancelled) setSubscription((sub as Subscription) ?? null);
      }
      if (!cancelled) setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [session]);

  if (!session)
    return (
      <div className="max-w-md mx-auto mt-16 card p-10 text-center">
        <LogIn className="w-10 h-10 text-orange-500 mx-auto mb-4" />
        <h1 className="text-2xl font-display font-semibold mb-2">Monthly boxes</h1>
        <p className="text-stone-400 mb-6">Log in to see our monthly boxes.</p>
        <div className="flex gap-3 justify-center">
          <Link to="/login" className="btn-secondary">Log in</Link>
          <Link to="/signup" className="btn-primary">Sign up</Link>
        </div>
      </div>
    );

  if (loading) return <PageSpinner />;

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-display font-semibold mb-2">Subscriptions</h1>
      <p className="text-stone-400 mb-8">A monthly box of fire, picked by us.</p>
      {error && <p className="mb-6 rounded-md bg-red-950/60 border border-red-800 text-red-200 px-4 py-3">{error}</p>}

      {subscription && (
        <section className="card p-5 mb-10 border-orange-800/50">
          <p className="text-sm uppercase tracking-wider text-stone-500 mb-1">Your subscription</p>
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
        </section>
      )}

      {plans.length === 0 ? (
        <div className="card p-10 text-center text-stone-400">No subscription plans are published right now.</div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {plans.map((plan) => (
            <div key={plan.plan_id} className="card p-6 flex flex-col">
              <div className="flex items-start justify-between gap-3 mb-2">
                <h2 className="font-display text-xl font-semibold">{plan.name}</h2>
                <span className="text-xl font-display font-semibold text-orange-400 shrink-0">
                  {formatUsd(Number(plan.price_usd))}
                  <span className="text-xs font-sans text-stone-400"> / {plan.interval_months} mo</span>
                </span>
              </div>
              {plan.description && <p className="text-sm text-stone-400 leading-relaxed mb-4">{plan.description}</p>}
              <div className="mt-auto">
                <p className="flex items-center gap-2 text-sm text-stone-300 mb-2">
                  <Package className="w-4 h-4 text-orange-500" /> {plan.bottles} bottles per box
                </p>
                <ul className="text-sm text-stone-400 space-y-1 border-t border-stone-800 pt-3">
                  {plan.subscription_plan_items?.map((pi) => (
                    <li key={pi.sku} className="flex justify-between">
                      <span>{pi.products?.[0]?.name ?? pi.sku}</span>
                      <span>× {pi.quantity}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="mt-8 text-center text-xs text-stone-500">
        Viewing only — subscriptions are managed by us at the moment.
      </p>
    </div>
  );
}
