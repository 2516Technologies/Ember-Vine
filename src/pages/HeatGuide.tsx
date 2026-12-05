import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Allergen, Product } from '@/lib/types';
import { scovilleRange } from '@/lib/format';
import { HeatMeter } from '@/components/ProductPhoto';

const heatColor = (rank: number | null) => {
  const r = rank ?? 0;
  if (r <= 2) return 'text-green-400';
  if (r <= 4) return 'text-orange-400';
  return 'text-red-500';
};

export default function HeatGuide() {
  const [products, setProducts] = useState<Product[]>([]);
  const [allergens, setAllergens] = useState<Allergen[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      supabase.from('products').select('*').eq('active', true).order('heat_rank', { ascending: true }),
      supabase.from('allergens').select('*').order('name'),
    ]).then(([prodRes, algRes]) => {
      if (prodRes.error || algRes.error) {
        setError('Could not load the heat guide. Please try again.');
      } else {
        setProducts((prodRes.data as Product[]) ?? []);
        setAllergens((algRes.data as Allergen[]) ?? []);
      }
      setLoading(false);
    });
  }, []);

  if (loading)
    return (
      <div className="space-y-4">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="card h-24 animate-pulse" />
        ))}
      </div>
    );

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-display font-semibold mb-2">Heat Guide</h1>
      <p className="text-stone-400 mb-10">Every sauce on the ladder, from a gentle glow to full blaze.</p>

      {error && <p className="mb-6 rounded-md bg-red-950/60 border border-red-800 text-red-200 px-4 py-3">{error}</p>}

      <div className="relative pl-6 space-y-8 border-l-2 border-stone-800">
        {products.map((p) => (
          <div key={p.sku} className="relative">
            <span
              className={`absolute -left-[31px] top-1 w-4 h-4 rounded-full border-2 border-stone-950 ${
                (p.heat_rank ?? 0) <= 2
                  ? 'bg-green-500'
                  : (p.heat_rank ?? 0) <= 4
                    ? 'bg-orange-500'
                    : 'bg-red-600'
              }`}
            />
            <div className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <Link to={`/product/${p.sku}`} className="font-display text-lg font-semibold hover:text-orange-400 transition-colors">
                  {p.name}
                </Link>
                <span className={`text-sm font-medium ${heatColor(p.heat_rank)}`}>{p.heat_level}</span>
              </div>
              <HeatMeter heatRank={p.heat_rank} />
              <p className="text-sm text-stone-400 mt-2">
                {scovilleRange(p.scoville_min, p.scoville_max)} · {p.size_oz} oz
              </p>
              {p.description && <p className="text-sm text-stone-400 mt-2 leading-relaxed">{p.description}</p>}
            </div>
          </div>
        ))}
      </div>

      <section className="mt-14">
        <h2 className="text-2xl font-display font-semibold mb-2 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-500" /> Allergens in our sauces
        </h2>
        <p className="text-stone-400 mb-4">Allergens present in at least one sauce.</p>
        {allergens.length === 0 ? (
          <p className="card p-6 text-stone-400">No allergen information is published yet.</p>
        ) : (
          <ul className="card divide-y divide-stone-800">
            {allergens.map((a) => (
              <li key={a.allergen_id} className="px-5 py-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-stone-100">{a.name}</span>
                <span className="text-xs text-stone-500">
                  {a.us_major_allergen ? 'US major allergen' : 'Not a US major allergen'}
                  {a.note ? ` · ${a.note}` : ''}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
