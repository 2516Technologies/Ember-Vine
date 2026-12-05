import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import type { Product } from '@/lib/types';
import { useCart } from '@/lib/cart';
import { formatUsd, scovilleRange } from '@/lib/format';
import { ProductPhoto } from '@/components/ProductPhoto';

export function ProductCard({ product }: { product: Product }) {
  const cart = useCart();
  return (
    <div className="card flex flex-col overflow-hidden group">
      <Link to={`/product/${product.sku}`} className="block p-4 pb-0">
        <ProductPhoto product={product} />
      </Link>
      <div className="p-4 flex flex-col gap-2 flex-1">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/product/${product.sku}`} className="font-display text-lg font-semibold hover:text-orange-400 transition-colors">
            {product.name}
          </Link>
          <span className="font-semibold text-orange-400 shrink-0">{formatUsd(Number(product.price_usd))}</span>
        </div>
        {product.flavor_profile && <p className="text-sm text-stone-400">{product.flavor_profile}</p>}
        <p className="text-xs text-stone-500">
          {product.heat_level} · {scovilleRange(product.scoville_min, product.scoville_max)} · {product.size_oz} oz
        </p>
        {product.description && (
          <p className="text-sm text-stone-400 line-clamp-2">{product.description}</p>
        )}
        <div className="mt-auto flex flex-col gap-2 pt-2">
          <button
            onClick={() => cart.add(product)}
            disabled={!product.in_stock}
            className="btn-primary w-full"
          >
            {!product.in_stock ? (
              'Sold out'
            ) : (
              <>
                <Plus className="w-4 h-4" /> Add to cart
              </>
            )}
          </button>
          <Link
            to={`/product/${product.sku}`}
            className="text-center text-sm text-stone-400 hover:text-orange-400 transition-colors"
          >
            View details
          </Link>
        </div>
      </div>
    </div>
  );
}
