import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import type { Role } from '@/lib/types';

interface AuthState {
  ready: boolean;
  session: Session | null;
  role: Role | null;
  wholesaleStatus: 'pending' | 'approved' | 'rejected' | null;
  signUp: (firstName: string, lastName: string, email: string, password: string) => Promise<{ error: string | null }>;
  logIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [wholesaleStatus, setWholesaleStatus] = useState<AuthState['wholesaleStatus']>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null);
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session?.user) {
      setRole(null);
      setWholesaleStatus(null);
      return;
    }
    const uid = session.user.id;
    supabase
      .from('profiles')
      .select('role')
      .eq('user_id', uid)
      .single()
      .then(({ data }) => setRole((data?.role as Role) ?? 'customer'));
    supabase
      .from('wholesale_accounts')
      .select('status')
      .eq('user_id', uid)
      .maybeSingle()
      .then(({ data }) => setWholesaleStatus((data?.status as AuthState['wholesaleStatus']) ?? null));
  }, [session]);

  const signUp = useCallback(async (firstName: string, lastName: string, email: string, password: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { first_name: firstName, last_name: lastName } },
    });
    return { error: error ? error.message : null };
  }, []);

  const logIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error ? error.message : null };
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  const value: AuthState = { ready, session, role, wholesaleStatus, signUp, logIn, signOut };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
