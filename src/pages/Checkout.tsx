import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { useCart } from '@/lib/cart';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/components/Toast';
import { formatUsd } from '@/lib/format';
import { productImageUrl } from '@/components/ProductPhoto';

export default function Checkout() {
  const cart = useCart();
  const { push } = useToast();
  const navigate = useNavigate();
  const { session } = useAuth();
  const [email, setEmail] = useState(session?.user.email ?? '');
  const [settings, setSettings] = useState<{ flat: number; threshold: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    supabase
      .from('settings')
      .select('setting, value')
      .in('setting', ['retail_flat_shipping', 'retail_free_shipping_threshold'])
      .then(({ data, error: e }) => {
        if (e || !data || data.length < 2) {
          setError('Shipping settings are missing. Please contact us.');
          return;
        }
        const map = Object.fromEntries(data.map((s: { setting: string; value: number }) => [s.setting, Number(s.value)]));
        setSettings({ flat: map.retail_flat_shipping, threshold: map.retail_free_shipping_threshold });
      });
  }, []);

  const freeShipping = settings !== null && cart.subtotal >= settings.threshold;
  const shipping = cart.items.length === 0 ? 0 : freeShipping ? 0 : (settings?.flat ?? 0);
  const total = cart.subtotal + shipping;

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPlacing(true);
    const sentTo = email.trim();
    const { data, error: rpcError } = await supabase.rpc('place_guest_order', {
      p_email: sentTo,
      p_items: cart.items.map((i) => ({ sku: i.sku, quantity: i.quantity })),
    });
    if (rpcError) {
      setPlacing(false);
      setError(rpcError.message);
      push(rpcError.message, 'error');
      return;
    }
    navigate(`/order-confirmed/${data.order_id}`, { replace: true, state: { guest: { ...data, email: sentTo } } });
    cart.clear();
  }

  if (cart.items.length === 0)
    return (
      <div className="max-w-md mx-auto mt-16 card p-10 text-center">
        <h1 className="text-2xl font-display font-semibold mb-2">Nothing to check out</h1>
        <p className="text-stone-400 mb-6">Your cart is empty.</p>
        <Link to="/shop" className="btn-primary">
          Browse sauces
        </Link>
      </div>
    );

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-display font-semibold mb-8">Checkout</h1>
      {error && <p className="mb-6 rounded-md bg-red-950/60 border border-red-800 text-red-200 px-4 py-3">{error}</p>}

      <div className="card divide-y divide-stone-800 mb-6">
        {cart.items.map((i) => (
          <div key={i.sku} className="flex items-center gap-4 p-4">
            <div className="w-14 h-14 rounded-lg overflow-hidden bg-stone-900 border border-stone-800 shrink-0">
              {i.image_path && <img src={productImageUrl(i.image_path) ?? ''} alt={i.name} className="w-full h-full object-contain" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium">{i.name}</p>
              <p className="text-sm text-stone-400">Qty {i.quantity} × {formatUsd(i.price)}</p>
            </div>
            <span className="font-semibold">{formatUsd(i.price * i.quantity)}</span>
          </div>
        ))}
      </div>

      <div className="card p-6">
        <dl className="space-y-2 text-stone-300">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatUsd(cart.subtotal)}</dd></div>
          <div className="flex justify-between">
            <dt>Shipping</dt>
            <dd>{shipping === 0 ? <span className="text-green-400 font-medium">Free</span> : formatUsd(shipping)}</dd>
          </div>
          {settings && !freeShipping && (
            <p className="text-xs text-stone-500 pt-1">
              Add {formatUsd(settings.threshold - cart.subtotal)} more for free shipping.
            </p>
          )}
          <div className="flex justify-between border-t border-stone-800 pt-3 text-lg font-semibold text-stone-100">
            <dt>Total</dt><dd>{formatUsd(total)}</dd>
          </div>
        </dl>

      </div>

      <form onSubmit={placeOrder} className="card p-6 mt-6 space-y-4">
        <div>
          <label htmlFor="email">Email</label>
          <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full" />
        </div>
        <fieldset className="rounded-lg border border-dashed border-orange-600/60 p-4 space-y-3">
          <legend className="px-2 text-sm font-semibold text-orange-400">DEMO ONLY - no card is charged</legend>
          <div>
            <label htmlFor="card">Card number</label>
            <input id="card" readOnly value="4242 4242 4242 4242" className="w-full opacity-70" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="expiry">Expiry</label>
              <input id="expiry" readOnly value="12/34" className="w-full opacity-70" />
            </div>
            <div>
              <label htmlFor="cvc">CVC</label>
              <input id="cvc" readOnly value="123" className="w-full opacity-70" />
            </div>
          </div>
        </fieldset>
        <button type="submit" disabled={placing} className="btn-primary w-full">
          {placing ? 'Placing order…' : 'Place demo order'}
        </button>
      </form>
    </div>
  );
}
