import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Product } from '@/lib/types';

export function productImageUrl(imagePath: string | null): string | null {
  if (!imagePath) return null;
  return supabase.storage.from('ember-vine').getPublicUrl(imagePath).data?.publicUrl ?? null;
}

export function ProductPhoto({
  product,
  size = 'md',
}: {
  product: Product;
  size?: 'md' | 'lg';
}) {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    setSrc(productImageUrl(product.image_path));
  }, [product.image_path]);

  const frame =
    size === 'lg'
      ? 'aspect-square w-full'
      : 'aspect-square w-full';

  return (
    <div className={`${frame} bg-stone-900 rounded-lg overflow-hidden border border-stone-800`}>
      {src ? (
        <img
          src={src}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-contain"
        />
      ) : (
        <div className="w-full h-full grid place-items-center text-stone-700 text-sm">No photo</div>
      )}
    </div>
  );
}

export function HeatMeter({ heatRank, total = 6 }: { heatRank: number | null; total?: number }) {
  const rank = heatRank ?? 0;
  return (
    <div className="flex items-center gap-1" title={`Heat rank ${rank} of ${total}`}>
      {Array.from({ length: total }, (_, i) => i + 1).map((i) => (
        <span
          key={i}
          className={`h-2 w-5 rounded-full transition-colors ${
            i <= rank
              ? i <= 2
                ? 'bg-green-500'
                : i <= 4
                  ? 'bg-orange-500'
                  : 'bg-red-600'
              : 'bg-stone-800'
          }`}
        />
      ))}
    </div>
  );
}

export const orderStatusColor: Record<string, string> = {
  processing: 'bg-amber-950/60 text-amber-300 border-amber-800/60',
  shipped: 'bg-blue-950/60 text-blue-300 border-blue-800/60',
  delivered: 'bg-green-950/60 text-green-300 border-green-800/60',
  canceled: 'bg-stone-800 text-stone-400 border-stone-700',
};
