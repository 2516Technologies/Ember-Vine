import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import { formatDate, formatUsd } from '@/lib/format';
import type { Order, WholesaleAccount, WholesalePriceList, WholesaleTier } from '@/lib/types';
import { orderStatusColor } from '@/components/ProductPhoto';
import { PageSpinner } from '@/components/Guards';

export default function Wholesale() {
  const { session } = useAuth();

  if (!session)
    return (
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-display font-semibold mb-4">Wholesale</h1>
        <p className="text-stone-400 leading-relaxed mb-8">
          Ember Vine partners with restaurants, bars and shops that cook and sell with the same care we put into
          our peppers. Approved partners get tiered pricing on every bottle, straightforward freight, and small
          batches that arrive fresh. Log in to apply or check your application.
        </p>
        <div className="card p-8 text-center">
          <LogIn className="w-8 h-8 text-orange-500 mx-auto mb-4" />
          <p className="text-stone-300 mb-6">Log in to apply for a wholesale account.</p>
          <div className="flex gap-3 justify-center">
            <Link to="/login" state={{ from: '/wholesale' }} className="btn-secondary">Log in</Link>
            <Link to="/signup" className="btn-primary">Sign up</Link>
          </div>
        </div>
      </div>
    );

  return <WholesaleInner />;
}

function WholesaleInner() {
  const { session } = useAuth();
  const [account, setAccount] = useState<WholesaleAccount | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!session?.user) return;
    supabase
      .from('wholesale_accounts')
      .select('*')
      .eq('user_id', session.user.id)
      .maybeSingle()
      .then(({ data, error: e }) => {
        if (e) setError('Could not load your wholesale application.');
        else setAccount((data as WholesaleAccount) ?? null);
        setLoading(false);
      });
  }, [session]);

  if (loading) return <PageSpinner />;
  if (error) return <p className="rounded-md bg-red-950/60 border border-red-800 text-red-200 px-4 py-3">{error}</p>;

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-display font-semibold mb-2">Wholesale</h1>
      <p className="text-stone-400 mb-8">Carry Ember Vine in your restaurant or shop.</p>

      {!account ? (
        <ApplyForm />
      ) : account.status === 'pending' ? (
        <div className="card p-10 text-center">
          <p className="text-lg text-stone-200">Your application is under review.</p>
          <p className="text-sm text-stone-400 mt-2">We'll email you when a decision is made.</p>
        </div>
      ) : account.status === 'rejected' ? (
        <div className="card p-10 text-center">
          <p className="text-lg text-stone-200">Your application was not approved.</p>
        </div>
      ) : (
        <ApprovedPanel account={account} />
      )}
    </div>
  );
}

function ApplyForm() {
  const { session } = useAuth();
  const [form, setForm] = useState({
    business_name: '',
    contact_first_name: '',
    contact_last_name: '',
    contact_email: '',
    business_type: '',
    city: '',
    state: '',
    tier: 'Restaurant',
  });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const { error: insertError } = await supabase.from('wholesale_accounts').insert({
      business_name: form.business_name.trim(),
      contact_first_name: form.contact_first_name.trim(),
      contact_last_name: form.contact_last_name.trim(),
      contact_email: form.contact_email.trim(),
      business_type: form.business_type.trim(),
      city: form.city.trim() || null,
      state: form.state.trim() || null,
      tier: form.tier,
      user_id: session!.user.id,
      status: 'pending',
    });
    setBusy(false);
    if (insertError) {
      setError(insertError.message);
      return;
    }
    setDone(true);
  }

  if (done)
    return (
      <div className="card p-10 text-center">
        <p className="text-lg text-stone-200">Application received — it is now under review.</p>
      </div>
    );

  return (
    <form onSubmit={submit} className="card p-6 space-y-4">
      {error && <p className="rounded-md bg-red-950/60 border border-red-800 text-red-200 px-3 py-2 text-sm">{error}</p>}
      <div>
        <label htmlFor="business_name">Business name</label>
        <input id="business_name" required value={form.business_name} onChange={(e) => set('business_name', e.target.value)} className="w-full" />
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="c_first">Contact first name</label>
          <input id="c_first" required value={form.contact_first_name} onChange={(e) => set('contact_first_name', e.target.value)} className="w-full" />
        </div>
        <div>
          <label htmlFor="c_last">Contact last name</label>
          <input id="c_last" required value={form.contact_last_name} onChange={(e) => set('contact_last_name', e.target.value)} className="w-full" />
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="c_email">Contact email</label>
          <input id="c_email" type="email" required value={form.contact_email} onChange={(e) => set('contact_email', e.target.value)} className="w-full" />
        </div>
        <div>
          <label htmlFor="b_type">Business type</label>
          <input id="b_type" required placeholder="Restaurant, shop, grocery…" value={form.business_type} onChange={(e) => set('business_type', e.target.value)} className="w-full" />
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="city">City</label>
          <input id="city" value={form.city} onChange={(e) => set('city', e.target.value)} className="w-full" />
        </div>
        <div>
          <label htmlFor="state">State</label>
          <input id="state" value={form.state} onChange={(e) => set('state', e.target.value)} className="w-full" />
        </div>
      </div>
      <div>
        <label htmlFor="tier">Tier</label>
        <select id="tier" value={form.tier} onChange={(e) => set('tier', e.target.value)} className="w-full sm:w-64">
          <option value="Restaurant">Restaurant</option>
          <option value="Shop">Shop</option>
        </select>
      </div>
      <button type="submit" disabled={busy} className="btn-primary w-full sm:w-auto">
        {busy ? 'Submitting…' : 'Apply for wholesale'}
      </button>
    </form>
  );
}

function ApprovedPanel({ account }: { account: WholesaleAccount }) {
  const [prices, setPrices] = useState<WholesalePriceList[]>([]);
  const [tierInfo, setTierInfo] = useState<WholesaleTier | null>(null);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [settings, setSettings] = useState<{ freight: number; threshold: number } | null>(null);
  const [pastOrders, setPastOrders] = useState<Order[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const [pricesRes, tierRes, settingsRes, ordersRes] = await Promise.all([
        supabase.from('wholesale_price_list').select('sku, tier, wholesale_price_usd, products(*)').eq('tier', account.tier),
        supabase.from('wholesale_tiers').select('tier, discount_pct, min_units').eq('tier', account.tier).maybeSingle(),
        supabase.from('settings').select('setting, value').in('setting', ['wholesale_freight', 'wholesale_free_freight_threshold']),
        supabase
          .from('orders')
          .select('*, order_items(line_no, sku, quantity, unit_price, line_total, products(name))')
          .eq('channel', 'wholesale')
          .order('order_date', { ascending: false }),
      ]);
      if (cancelled) return;
      if (pricesRes.error) setError('Could not load wholesale prices.');
      else setPrices((pricesRes.data as WholesalePriceList[]) ?? []);
      if (!tierRes.error) setTierInfo(tierRes.data ?? null);
      if (!settingsRes.error && settingsRes.data && settingsRes.data.length >= 2) {
        const map = Object.fromEntries(settingsRes.data.map((s: { setting: string; value: number }) => [s.setting, Number(s.value)]));
        setSettings({ freight: map.wholesale_freight, threshold: map.wholesale_free_freight_threshold });
      }
      if (!ordersRes.error) setPastOrders((ordersRes.data as Order[]) ?? []);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [account.tier]);

  const lines = useMemo(
    () =>
      prices
        .filter((p) => (quantities[p.sku] ?? 0) > 0)
        .map((p) => ({
          sku: p.sku,
          name: p.products?.[0]?.name ?? p.sku,
          quantity: quantities[p.sku],
          price: Number(p.wholesale_price_usd),
        })),
    [prices, quantities]
  );
  const totalUnits = lines.reduce((s, l) => s + l.quantity, 0);
  const subtotal = lines.reduce((s, l) => s + l.quantity * l.price, 0);
  const freeFreight = settings !== null && subtotal >= settings.threshold;
  const freight = totalUnits === 0 ? 0 : freeFreight ? 0 : (settings?.freight ?? 0);
  const total = subtotal + freight;
  const minUnits = tierInfo?.min_units ?? 0;

  async function placeOrder() {
    setError(null);
    setPlacing(true);
    const { data, error: rpcError } = await supabase.rpc('place_wholesale_order', {
      p_items: lines.map((l) => ({ sku: l.sku, quantity: l.quantity })),
    });
    setPlacing(false);
    if (rpcError) {
      setError(rpcError.message);
      return;
    }
    setPlacedOrderId(String(data));
    setQuantities({});
  }

  if (placedOrderId)
    return (
      <div className="card p-10 text-center">
        <h2 className="text-2xl font-display font-semibold mb-3">Wholesale order placed</h2>
        <p className="text-stone-300 mb-1">Your order number is</p>
        <p className="text-3xl font-display font-semibold text-orange-400 mb-6">{placedOrderId}</p>
        <button onClick={() => setPlacedOrderId(null)} className="btn-primary">
          Place another order
        </button>
      </div>
    );

  return (
    <div className="space-y-10">
      <div className="card p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-semibold text-stone-100">{account.business_name}</p>
          <p className="text-sm text-stone-400">{account.tier} tier · approved partner</p>
        </div>
        {tierInfo && (
          <p className="text-sm text-stone-300">
            Minimum order: <span className="text-orange-400 font-semibold">{minUnits} bottles</span>
          </p>
        )}
      </div>

      {error && <p className="rounded-md bg-red-950/60 border border-red-800 text-red-200 px-4 py-3">{error}</p>}

      <section>
        <h2 className="text-lg font-semibold text-stone-200 mb-4">Wholesale prices — {account.tier} tier</h2>
        {prices.length === 0 ? (
          <p className="card p-6 text-stone-400">No wholesale prices are published yet. Check back soon.</p>
        ) : (
          <div className="card divide-y divide-stone-800">
            {prices.map((p) => {
              const qty = quantities[p.sku] ?? 0;
              const product = p.products?.[0] ?? null;
              return (
                <div key={p.sku} className="flex items-center gap-4 p-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-stone-100">{product?.name ?? p.sku}</p>
                    <p className="text-sm text-stone-400">
                      {formatUsd(Number(p.wholesale_price_usd))} / bottle
                      {product && (
                        <span className="text-stone-500"> · retail {formatUsd(Number(product.price_usd))}</span>
                      )}
                    </p>
                  </div>
                  <input
                    type="number"
                    min={0}
                    aria-label={`Quantity for ${product?.name ?? p.sku}`}
                    value={qty === 0 ? '' : qty}
                    onChange={(e) =>
                      setQuantities((q) => ({ ...q, [p.sku]: Math.max(0, Math.floor(Number(e.target.value) || 0)) }))
                    }
                    className="w-20 text-center"
                    placeholder="0"
                  />
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="card p-6">
        <h2 className="text-lg font-semibold text-stone-200 mb-4">Wholesale order</h2>
        {lines.length === 0 ? (
          <p className="text-stone-400 text-sm">Enter quantities above to build an order.</p>
        ) : (
          <ul className="text-sm text-stone-300 space-y-1 mb-4">
            {lines.map((l) => (
              <li key={l.sku} className="flex justify-between">
                <span>
                  {l.quantity} × {l.name}
                </span>
                <span>{formatUsd(l.quantity * l.price)}</span>
              </li>
            ))}
          </ul>
        )}
        <dl className="space-y-2 text-stone-300 border-t border-stone-800 pt-4">
          <div className="flex justify-between">
            <dt>Bottles</dt>
            <dd>
              <span className={totalUnits < minUnits ? 'text-amber-400 font-medium' : 'text-green-400 font-medium'}>
                {totalUnits}
              </span>
              {minUnits > 0 && <span className="text-stone-500"> / {minUnits} min</span>}
            </dd>
          </div>
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatUsd(subtotal)}</dd></div>
          <div className="flex justify-between">
            <dt>Freight</dt>
            <dd>{freight === 0 ? <span className="text-green-400 font-medium">Free</span> : formatUsd(freight)}</dd>
          </div>
          <div className="flex justify-between border-t border-stone-800 pt-3 text-lg font-semibold text-stone-100">
            <dt>Total</dt><dd>{formatUsd(total)}</dd>
          </div>
        </dl>
        <button
          onClick={placeOrder}
          disabled={placing || totalUnits < minUnits || totalUnits === 0}
          className="btn-primary w-full mt-6"
        >
          {placing
            ? 'Placing order…'
            : totalUnits < minUnits
              ? `Need at least ${minUnits} bottles`
              : 'Place wholesale order'}
        </button>
        <button disabled className="btn-secondary w-full mt-3" title="Coming soon">
          Pay with Stripe (coming soon)
        </button>
        {settings && !freeFreight && totalUnits > 0 && (
          <p className="mt-3 text-center text-xs text-stone-500">
            Add {formatUsd(settings.threshold - subtotal)} more for free freight.
          </p>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold text-stone-200 mb-4">Past wholesale orders</h2>
        {pastOrders.length === 0 ? (
          <p className="card p-6 text-stone-400">No wholesale orders yet.</p>
        ) : (
          <div className="space-y-2">
            {pastOrders.map((o) => (
              <div key={o.order_id} className="card p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-medium text-stone-100">{o.order_id}</span>
                  <span className="text-sm text-stone-500 ml-3">{formatDate(o.order_date)}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${orderStatusColor[o.status] ?? orderStatusColor.canceled}`}>
                    {o.status}
                  </span>
                  <span className="font-semibold text-orange-400">{formatUsd(Number(o.total))}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
