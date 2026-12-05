import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, AlertTriangle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Product, ProductAllergen, ProductIngredient } from '@/lib/types';
import { useCart } from '@/lib/cart';
import { formatUsd, scovilleRange } from '@/lib/format';
import { ProductPhoto, HeatMeter } from '@/components/ProductPhoto';
import { PageSpinner } from '@/components/Guards';

export default function ProductDetail() {
  const { sku } = useParams<{ sku: string }>();
  const cart = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [neighbors, setNeighbors] = useState<{ prev: Product | null; next: Product | null }>({ prev: null, next: null });
  const [ingredients, setIngredients] = useState<string[] | null>(null);
  const [allergens, setAllergens] = useState<ProductAllergen[] | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setQuantity(1);
    if (!sku) return;

    async function load() {
      const { data: all, error: allErr } = await supabase
        .from('products')
        .select('*')
        .eq('active', true)
        .order('heat_rank', { ascending: true });
      if (cancelled) return;
      if (allErr) {
        setError('Could not load products. Please try again.');
        setLoading(false);
        return;
      }
      const list = (all as Product[]) ?? [];
      const idx = list.findIndex((p) => p.sku === sku);
      const current = idx >= 0 ? list[idx] : null;
      setProduct(current);
      setNeighbors({ prev: idx > 0 ? list[idx - 1] : null, next: idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null });

      if (current) {
        const [ingRes, algRes] = await Promise.all([
          supabase
            .from('product_ingredients')
            .select('sort_order, ingredient_id, ingredients(name)')
            .eq('sku', current.sku)
            .order('sort_order'),
          supabase
            .from('product_allergens')
            .select('allergen_id, relationship, allergens(name, us_major_allergen, note)')
            .eq('sku', current.sku),
        ]);
        if (cancelled) return;
        if (!ingRes.error) {
          setIngredients(
            ((ingRes.data as ProductIngredient[]) ?? []).map((pi) => pi.ingredients?.[0]?.name ?? pi.ingredient_id)
          );
        } else {
          setIngredients([]);
        }
        if (!algRes.error) setAllergens((algRes.data as ProductAllergen[]) ?? []);
        else setAllergens([]);
      }
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [sku]);

  if (loading) return <PageSpinner />;
  if (error) return <p className="rounded-md bg-red-950/60 border border-red-800 text-red-200 px-4 py-3">{error}</p>;
  if (!product)
    return (
      <div className="card p-10 text-center max-w-md mx-auto mt-10">
        <p className="text-stone-300 mb-4">This product does not exist.</p>
        <Link to="/shop" className="btn-primary">
          <ArrowLeft className="w-4 h-4" /> Back to shop
        </Link>
      </div>
    );

  return (
    <div>
      <Link to="/shop" className="inline-flex items-center gap-1 text-sm text-stone-400 hover:text-orange-400 mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to shop
      </Link>

      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <ProductPhoto product={product} size="lg" />
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <span className="rounded-full border border-orange-700/50 bg-orange-950/40 px-3 py-1 text-sm text-orange-300">
              {product.heat_level}
            </span>
            {!product.in_stock && (
              <span className="rounded-full border border-red-800/60 bg-red-950/60 px-3 py-1 text-sm text-red-300">Sold out</span>
            )}
          </div>
          <h1 className="text-3xl sm:text-4xl font-display font-semibold">{product.name}</h1>
          <p className="text-2xl text-orange-400 font-display font-semibold">
            {formatUsd(Number(product.price_usd))}{' '}
            <span className="text-sm font-sans font-normal text-stone-400">· {product.size_oz} oz bottle</span>
          </p>

          <div>
            <p className="text-xs uppercase tracking-wider text-stone-500 mb-1">Heat meter</p>
            <HeatMeter heatRank={product.heat_rank} />
          </div>

          <p className="text-stone-300">
            <span className="text-stone-500">Scoville range: </span>
            {scovilleRange(product.scoville_min, product.scoville_max)}
          </p>
          {product.flavor_profile && (
            <p className="text-stone-300">
              <span className="text-stone-500">Flavor profile: </span>
              {product.flavor_profile}
            </p>
          )}
          {product.description && <p className="text-stone-400 leading-relaxed">{product.description}</p>}

          <div className="flex items-center gap-3 mt-2">
            <label htmlFor="qty" className="text-sm text-stone-400">
              Quantity
            </label>
            <div className="flex items-center gap-1">
              <button
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-3 py-1.5 rounded-md border border-stone-700 hover:bg-stone-800 transition-colors"
              >
                −
              </button>
              <span className="w-10 text-center font-medium">{quantity}</span>
              <button
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => q + 1)}
                className="px-3 py-1.5 rounded-md border border-stone-700 hover:bg-stone-800 transition-colors"
              >
                +
              </button>
            </div>
            <button
              onClick={() => cart.add(product, quantity)}
              disabled={!product.in_stock}
              className="btn-primary flex-1"
            >
              {product.in_stock ? 'Add to cart' : 'Sold out'}
            </button>
          </div>

          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-400 mb-2">Ingredients</h2>
            {ingredients === null ? null : ingredients.length > 0 ? (
              <p className="text-stone-300 leading-relaxed">{ingredients.join(', ')}</p>
            ) : (
              <p className="text-stone-500 text-sm">Ingredient list unavailable.</p>
            )}
          </section>

          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-400 mb-2 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" /> Allergens
            </h2>
            {allergens === null ? null : allergens.length > 0 ? (
              <ul className="text-stone-300 space-y-1">
                {allergens.map((pa) => (
                  <li key={pa.allergen_id}>
                    {pa.relationship} <span className="font-medium">{pa.allergens?.[0]?.name ?? pa.allergen_id}</span>
                    {pa.allergens?.[0]?.note && <span className="text-stone-500"> — {pa.allergens[0].note}</span>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-stone-500 text-sm">No listed allergens</p>
            )}
          </section>
        </div>
      </div>

      <nav className="mt-12 flex items-center justify-between gap-4 border-t border-stone-800 pt-6">
        {neighbors.prev ? (
          <Link
            to={`/product/${neighbors.prev.sku}`}
            className="group text-left text-sm text-stone-400 hover:text-orange-400 transition-colors"
          >
            <span className="flex items-center gap-1 text-xs text-stone-500">
              <ArrowLeft className="w-3 h-3" /> Milder
            </span>
            <span className="font-medium group-hover:text-orange-400">{neighbors.prev.name}</span>
          </Link>
        ) : (
          <span />
        )}
        {neighbors.next ? (
          <Link
            to={`/product/${neighbors.next.sku}`}
            className="group text-right text-sm text-stone-400 hover:text-orange-400 transition-colors"
          >
            <span className="flex items-center justify-end gap-1 text-xs text-stone-500">
              Hotter <ArrowRight className="w-3 h-3" />
            </span>
            <span className="font-medium group-hover:text-orange-400">{neighbors.next.name}</span>
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}
