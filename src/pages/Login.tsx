import { useLocation, useNavigate } from 'react-router-dom';
import { Flame } from 'lucide-react';
import { demoLogin, type DemoRole } from '@/lib/supabase';

const choices: { role: DemoRole; label: string; to: string }[] = [
  { role: 'customer', label: 'View as a shopper', to: '/account' },
  { role: 'wholesale', label: 'View as a wholesale buyer', to: '/wholesale' },
  { role: 'admin', label: 'View as the owner (admin)', to: '/admin' },
];

export default function Login() {
  const navigate = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from;

  return (
    <div className="max-w-sm mx-auto mt-10">
      <div className="card p-8">
        <div className="flex justify-center mb-6">
          <span className="grid place-items-center w-12 h-12 rounded-full bg-orange-600/20 border border-orange-600/40">
            <Flame className="w-6 h-6 text-orange-500" />
          </span>
        </div>
        <h1 className="text-2xl font-display font-semibold text-center mb-2">Explore the demo</h1>
        <p className="text-sm text-stone-400 text-center mb-6">No password needed. All people and orders are made up.</p>
        <div className="space-y-3">
          {choices.map((c) => (
            <button
              key={c.role}
              type="button"
              className="btn-primary w-full"
              onClick={() => {
                demoLogin(c.role);
                navigate(from ?? c.to, { replace: true });
              }}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
