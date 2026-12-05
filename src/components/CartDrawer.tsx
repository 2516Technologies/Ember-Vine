import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, Minus, Plus, Trash2, ShoppingBasket } from 'lucide-react';
import { useCart } from '@/lib/cart';
import { formatUsd } from '@/lib/format';
import { productImageUrl } from '@/components/ProductPhoto';

export default function CartDrawer() {
  const { items, isOpen, closeDrawer, setQuantity, remove, subtotal } = useCart();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') closeDrawer();
    }
    if (isOpen) {
      document.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, closeDrawer]);

  return (
    <>
      <div
        onClick={closeDrawer}
        className={`fixed inset-0 z-50 bg-black/60 transition-opacity ${
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />
      <aside
        className={`fixed top-0 right-0 z-50 h-full w-full max-w-md bg-stone-950 border-l border-stone-800 shadow-2xl transition-transform duration-300 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-label="Shopping cart"
      >
        <div className="flex items-center justify-between p-4 border-b border-stone-800">
          <h2 className="text-lg font-display font-semibold flex items-center gap-2">
            <ShoppingBasket className="w-5 h-5 text-orange-500" /> Your cart
          </h2>
          <button onClick={closeDrawer} aria-label="Close cart" className="p-2 rounded-md hover:bg-stone-800 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="p-8 text-center text-stone-400">
            <p className="mb-4">Your cart is empty.</p>
            <Link to="/shop" onClick={closeDrawer} className="btn-primary">
              Browse sauces
            </Link>
          </div>
        ) : (
          <div className="flex flex-col h-[calc(100%-73px)]">
            <ul className="flex-1 overflow-y-auto divide-y divide-stone-800 p-4 space-y-3">
              {items.map((i) => (
                <li key={i.sku} className="flex gap-3 items-center">
                  <div className="w-14 h-14 rounded-md overflow-hidden bg-stone-900 border border-stone-800 shrink-0">
                    {i.image_path && (
                      <img src={productImageUrl(i.image_path) ?? ''} alt={i.name} className="w-full h-full object-contain" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{i.name}</p>
                    <p className="text-xs text-stone-400">{formatUsd(i.price)} each</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      aria-label={`Decrease ${i.name}`}
                      onClick={() => setQuantity(i.sku, i.quantity - 1)}
                      className="p-1 rounded border border-stone-700 hover:bg-stone-800"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-7 text-center text-sm">{i.quantity}</span>
                    <button
                      aria-label={`Increase ${i.name}`}
                      onClick={() => setQuantity(i.sku, i.quantity + 1)}
                      className="p-1 rounded border border-stone-700 hover:bg-stone-800"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                  <span className="w-16 text-right text-sm font-semibold">{formatUsd(i.price * i.quantity)}</span>
                  <button
                    aria-label={`Remove ${i.name}`}
                    onClick={() => remove(i.sku)}
                    className="p-1 text-stone-500 hover:text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
            <div className="border-t border-stone-800 p-4">
              <div className="flex justify-between mb-4 text-stone-200">
                <span>Subtotal</span>
                <span className="font-semibold">{formatUsd(subtotal)}</span>
              </div>
              <Link to="/checkout" onClick={closeDrawer} className="btn-primary w-full">
                Checkout
              </Link>
              <Link
                to="/cart"
                onClick={closeDrawer}
                className="block mt-2 text-center text-sm text-stone-400 hover:text-orange-400 transition-colors"
              >
                View full cart
              </Link>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
