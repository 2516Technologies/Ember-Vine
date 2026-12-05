import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Flame } from 'lucide-react';
import { useAuth } from '@/lib/auth';

export default function Login() {
  const { logIn } = useAuth();
  const navigate = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/account';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error: err } = await logIn(email.trim(), password);
    setBusy(false);
    if (err) {
      setError(err);
      return;
    }
    navigate(from, { replace: true });
  }

  return (
    <div className="max-w-sm mx-auto mt-10">
      <div className="card p-8">
        <div className="flex justify-center mb-6">
          <span className="grid place-items-center w-12 h-12 rounded-full bg-orange-600/20 border border-orange-600/40">
            <Flame className="w-6 h-6 text-orange-500" />
          </span>
        </div>
        <h1 className="text-2xl font-display font-semibold text-center mb-6">Welcome back</h1>
        {error && <p className="mb-4 rounded-md bg-red-950/60 border border-red-800 text-red-200 px-3 py-2 text-sm">{error}</p>}
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label htmlFor="email">Email</label>
            <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full" />
          </div>
          <div>
            <label htmlFor="password">Password</label>
            <input id="password" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full" />
          </div>
          <button type="submit" disabled={busy} className="btn-primary w-full">
            {busy ? 'Logging in…' : 'Log in'}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-stone-400">
          New here?{' '}
          <Link to="/signup" className="text-orange-400 hover:text-orange-300">Create an account</Link>
        </p>
      </div>
    </div>
  );
}