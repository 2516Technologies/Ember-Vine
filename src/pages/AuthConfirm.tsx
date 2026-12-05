import { useState, FormEvent } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Flame } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function AuthConfirm() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const tokenHash = params.get('token_hash');
  const type = params.get('type');

  const [busy, setBusy] = useState(false);
  const [needsPassword, setNeedsPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const validLink = !!tokenHash && (type === 'email' || type === 'invite');

  async function confirm() {
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.auth.verifyOtp({
      token_hash: tokenHash!,
      type: type as 'email' | 'invite',
    });
    setBusy(false);
    if (err) setError(`${err.message}. Please ask for a new link.`);
    else if (type === 'invite') setNeedsPassword(true);
    else navigate('/account', { replace: true });
  }

  async function savePassword(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (err) setError(err.message);
    else navigate('/account', { replace: true });
  }

  return (
    <div className="max-w-sm mx-auto mt-10">
      <div className="card p-8">
        <div className="flex justify-center mb-6">
          <span className="grid place-items-center w-12 h-12 rounded-full bg-orange-600/20 border border-orange-600/40">
            <Flame className="w-6 h-6 text-orange-500" />
          </span>
        </div>
        <h1 className="text-2xl font-display font-semibold text-center mb-6">
          {needsPassword ? 'Set your password' : 'Confirm your account'}
        </h1>
        {error && <p role="alert" className="mb-4 rounded-md bg-red-950/60 border border-red-800 text-red-200 px-3 py-2 text-sm">{error}</p>}
        {!validLink ? (
          <p className="text-center text-sm text-stone-400">
            This link is incomplete. Please ask for a new one, or{' '}
            <Link to="/login" className="text-orange-400 hover:text-orange-300">log in</Link>.
          </p>
        ) : needsPassword ? (
          <form onSubmit={savePassword} className="space-y-4">
            <div>
              <label htmlFor="password">New password (at least 8 characters)</label>
              <input id="password" type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full" />
            </div>
            <button type="submit" disabled={busy} className="btn-primary w-full">{busy ? 'Saving…' : 'Save password'}</button>
          </form>
        ) : (
          <button onClick={confirm} disabled={busy} className="btn-primary w-full">{busy ? 'Confirming…' : 'Confirm my account'}</button>
        )}
      </div>
    </div>
  );
}
