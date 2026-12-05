import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBasket } from 'lucide-react';
import { useCart } from '@/lib/cart';
import { formatUsd } from '@/lib/format';
import { productImageUrl } from '@/components/ProductPhoto';

export default function CartPage() {
  const { items, setQuantity, remove, subtotal } = useCart();

  if (items.length === 0)
    return (
      <div className="max-w-md mx-auto mt-16 card p-10 text-center">
        <ShoppingBasket className="w-10 h-10 text-stone-600 mx-auto mb-4" />
        <h1 className="text-2xl font-display font-semibold mb-2">Your cart is empty</h1>
        <p className="text-stone-400 mb-6">Pick a sauce or two — or three.</p>
        <Link to="/shop" className="btn-primary">
          Browse sauces
        </Link>
      </div>
    );

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-display font-semibold mb-8">Your cart</h1>

      <div className="card divide-y divide-stone-800">
        {items.map((i) => (
          <div key={i.sku} className="flex items-center gap-4 p-4">
            <div className="w-16 h-16 rounded-lg overflow-hidden bg-stone-900 border border-stone-800 shrink-0">
              {i.image_path && <img src={productImageUrl(i.image_path) ?? ''} alt={i.name} className="w-full h-full object-contain" />}
            </div>
            <div className="flex-1 min-w-0">
              <Link to={`/product/${i.sku}`} className="font-medium hover:text-orange-400 transition-colors">
                {i.name}
              </Link>
              <p className="text-sm text-stone-400">{formatUsd(i.price)} each</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                aria-label={`Decrease ${i.name}`}
                onClick={() => setQuantity(i.sku, i.quantity - 1)}
                className="p-1.5 rounded-md border border-stone-700 hover:bg-stone-800 transition-colors"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-8 text-center font-medium">{i.quantity}</span>
              <button
                aria-label={`Increase ${i.name}`}
                onClick={() => setQuantity(i.sku, i.quantity + 1)}
                className="p-1.5 rounded-md border border-stone-700 hover:bg-stone-800 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
            <span className="w-20 text-right font-semibold">{formatUsd(i.price * i.quantity)}</span>
            <button
              aria-label={`Remove ${i.name}`}
              onClick={() => remove(i.sku)}
              className="p-1.5 rounded-md text-stone-500 hover:text-red-400 hover:bg-stone-800 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="card mt-6 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-stone-300">
          Subtotal: <span className="text-xl font-display font-semibold text-stone-100">{formatUsd(subtotal)}</span>
        </p>
        <Link to="/checkout" className="btn-primary w-full sm:w-auto px-8">
          Checkout
        </Link>
      </div>
      <p className="mt-4 text-center text-xs text-stone-500">Shipping and total are calculated at checkout.</p>
    </div>
  );
}
