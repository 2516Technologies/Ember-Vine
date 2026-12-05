import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Product } from '@/lib/types';
import { ProductCard } from '@/components/ProductCard';

export default function Shop() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [heatFilter, setHeatFilter] = useState('all');

  useEffect(() => {
    supabase
      .from('products')
      .select('*')
      .eq('active', true)
      .order('heat_rank', { ascending: true })
      .then(({ data, error: e }) => {
        if (e) setError('Could not load products. Please try again.');
        else setProducts((data as Product[]) ?? []);
        setLoading(false);
      });
  }, []);

  const heatLevels = useMemo(
    () => [...new Set(products.map((p) => p.heat_level).filter(Boolean))] as string[],
    [products]
  );
  const visible = heatFilter === 'all' ? products : products.filter((p) => p.heat_level === heatFilter);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-semibold">Shop the sauces</h1>
          <p className="text-stone-400 mt-1">Six sauces, ordered from mildest to hottest.</p>
        </div>
        {heatLevels.length > 0 && (
          <label className="flex items-center gap-2 text-sm">
            <span className="text-stone-400">Heat level</span>
            <select value={heatFilter} onChange={(e) => setHeatFilter(e.target.value)}>
              <option value="all">All</option>
              {heatLevels.map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {error && <p className="mb-6 rounded-md bg-red-950/60 border border-red-800 text-red-200 px-4 py-3">{error}</p>}
      {loading && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card h-96 animate-pulse" />
          ))}
        </div>
      )}
      {!loading && visible.length === 0 && (
        <div className="card p-10 text-center text-stone-400">No sauces at this heat level right now.</div>
      )}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {visible.map((p) => (
          <ProductCard key={p.sku} product={p} />
        ))}
      </div>
    </div>
  );
}
