import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Flame, Package, Percent } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Product } from '@/lib/types';
import { ProductCard } from '@/components/ProductCard';

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const hero = products.find((p) => p.image_path?.includes('reaper-chocolate')) ?? products[0] ?? null;
  const [heroUrl, setHeroUrl] = useState<string | null>(null);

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

  useEffect(() => {
    if (!hero?.image_path) return;
    setHeroUrl(supabase.storage.from('ember-vine').getPublicUrl(hero.image_path).data?.publicUrl ?? null);
  }, [hero?.image_path]);

  return (
    <div className="space-y-16">
      {error && <p className="rounded-md bg-red-950/60 border border-red-800 text-red-200 px-4 py-3">{error}</p>}

      <section className="relative rounded-2xl overflow-hidden border border-stone-800 min-h-[420px] flex items-end">
        {heroUrl && (
          <img src={heroUrl} alt="" className="absolute inset-0 w-full h-full object-cover opacity-40" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/70 to-stone-950/30" />
        <div className="relative p-8 sm:p-12 max-w-2xl">
          <p className="text-orange-500 text-sm font-semibold uppercase tracking-widest mb-3">Small batch, real fire</p>
          <h1 className="text-4xl sm:text-5xl font-display font-semibold leading-tight mb-4">
            Sauces grown in the vine, finished with fire.
          </h1>
          <Link to="/shop" className="btn-primary text-base">
            Shop the sauces <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <section className="max-w-3xl mx-auto text-center space-y-5 text-stone-400 leading-relaxed">
        <p>
          Ember Vine started with a stubborn row of peppers and a conviction that hot sauce should taste like
          where it comes from. Every bottle begins in our garden rows, not a commodity puree.
        </p>
        <p>
          We ferment each pepper in small lots, blend in small batches, and bottle by hand. Nothing sits in a
          warehouse for a year — when a batch is gone, it is gone until the next harvest says otherwise.
        </p>
        <p>
          Six sauces, from an everyday jalapeño brightener to a reaper that demands respect. Find your place on
          the ladder and climb at your own pace.
        </p>
      </section>

      <section>
        <div className="flex items-end justify-between mb-6">
          <h2 className="text-2xl font-display font-semibold">The sauces</h2>
          <Link to="/shop" className="text-sm text-orange-400 hover:text-orange-300 transition-colors inline-flex items-center gap-1">
            Shop all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card h-96 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((p) => (
              <ProductCard key={p.sku} product={p} />
            ))}
          </div>
        )}
      </section>

      <section className="grid sm:grid-cols-3 gap-6">
        <Link to="/heat-guide" className="card p-6 group hover:border-orange-700/60 transition-colors">
          <Flame className="w-6 h-6 text-orange-500 mb-3" />
          <h3 className="font-display text-lg font-semibold mb-1 group-hover:text-orange-400 transition-colors">Heat Guide</h3>
          <p className="text-sm text-stone-400">See every sauce on a mild-to-extreme scale and find your match.</p>
        </Link>
        <Link to="/subscriptions" className="card p-6 group hover:border-orange-700/60 transition-colors">
          <Package className="w-6 h-6 text-orange-500 mb-3" />
          <h3 className="font-display text-lg font-semibold mb-1 group-hover:text-orange-400 transition-colors">Subscriptions</h3>
          <p className="text-sm text-stone-400">Monthly boxes of our favorite combinations, at a friendlier price.</p>
        </Link>
        <Link to="/wholesale" className="card p-6 group hover:border-orange-700/60 transition-colors">
          <Percent className="w-6 h-6 text-orange-500 mb-3" />
          <h3 className="font-display text-lg font-semibold mb-1 group-hover:text-orange-400 transition-colors">Wholesale</h3>
          <p className="text-sm text-stone-400">Restaurants and shops: carry Ember Vine at partner pricing.</p>
        </Link>
      </section>
    </div>
  );
}
