import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Flame } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';

export default function Signup() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [checkEmail, setCheckEmail] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error: err } = await signUp(firstName.trim(), lastName.trim(), email.trim(), password);
    if (err) {
      setBusy(false);
      setError(err);
      return;
    }
    const { data } = await supabase.auth.getSession();
    setBusy(false);
    if (data.session) {
      navigate('/', { replace: true });
    } else {
      setCheckEmail(true);
    }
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
          {checkEmail ? 'Check your email' : 'Create your account'}
        </h1>
        {checkEmail ? (
          <p className="text-center text-sm text-stone-400">
            We sent a confirmation link to {email.trim()}. Open it and click Confirm my account. If it doesn't arrive, check your spam folder.
          </p>
        ) : (
          <>
            {error && <p className="mb-4 rounded-md bg-red-950/60 border border-red-800 text-red-200 px-3 py-2 text-sm">{error}</p>}
            <form onSubmit={submit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="first">First name</label>
                  <input id="first" required autoComplete="given-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="w-full" />
                </div>
                <div>
                  <label htmlFor="last">Last name</label>
                  <input id="last" required autoComplete="family-name" value={lastName} onChange={(e) => setLastName(e.target.value)} className="w-full" />
                </div>
              </div>
              <div>
                <label htmlFor="email">Email</label>
                <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full" />
              </div>
              <div>
                <label htmlFor="password">Password</label>
                <input id="password" type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full" />
                <p className="mt-1 text-xs text-stone-500">At least 8 characters.</p>
              </div>
              <button type="submit" disabled={busy} className="btn-primary w-full">
                {busy ? 'Creating account…' : 'Sign up'}
              </button>
            </form>
            <p className="mt-6 text-center text-sm text-stone-400">
              Already have an account?{' '}
              <Link to="/login" className="text-orange-400 hover:text-orange-300">Log in</Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}