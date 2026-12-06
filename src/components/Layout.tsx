import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Flame, Menu, X, ShoppingBasket, UserRound } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useCart } from '@/lib/cart';
import CartDrawer from '@/components/CartDrawer';

export default function Layout() {
  const { session, role, signOut } = useAuth();
  const cart = useCart();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const links = [
    { to: '/shop', label: 'Shop' },
    { to: '/heat-guide', label: 'Heat Guide' },
    { to: '/subscriptions', label: 'Subscriptions' },
    { to: '/wholesale', label: 'Wholesale' },
    { to: '/masterclass', label: 'Masterclass' },
    ...(session ? [{ to: '/account', label: 'My Account' }] : []),
    ...(role === 'admin' ? [{ to: '/admin', label: 'Admin' }] : []),
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 border-b border-stone-800/80 bg-stone-950/85 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <span className="grid place-items-center w-9 h-9 rounded-full bg-orange-600/20 border border-orange-600/40">
              <Flame className="w-5 h-5 text-orange-500" />
            </span>
            <span className="font-display text-xl font-semibold tracking-wide">Ember Vine</span>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-md text-sm transition-colors ${
                    isActive ? 'text-orange-400 bg-orange-950/40' : 'text-stone-300 hover:text-stone-100 hover:bg-stone-800/70'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-1">
            <button
              onClick={cart.openDrawer}
              aria-label={`Cart, ${cart.count} items`}
              className="relative p-2 rounded-md text-stone-300 hover:text-stone-100 hover:bg-stone-800/70 transition-colors"
            >
              <ShoppingBasket className="w-5 h-5" />
              {cart.count > 0 && (
                <span className="absolute -top-0.5 -right-0.5 grid place-items-center min-w-5 h-5 px-1 rounded-full bg-orange-600 text-[11px] font-bold text-stone-50">
                  {cart.count}
                </span>
              )}
            </button>
            {session ? (
              <div className="hidden lg:flex items-center gap-1">
                <Link
                  to="/account"
                  aria-label="My account"
                  className="p-2 rounded-md text-stone-300 hover:text-stone-100 hover:bg-stone-800/70 transition-colors"
                >
                  <UserRound className="w-5 h-5" />
                </Link>
                <button onClick={() => signOut()} className="btn-secondary !py-1.5">
                  Log out
                </button>
              </div>
            ) : (
              <div className="hidden lg:flex items-center gap-1">
                <Link to="/login" className="btn-secondary !py-1.5">
                  Log in
                </Link>
                <Link to="/signup" className="btn-primary !py-1.5">
                  Sign up
                </Link>
              </div>
            )}
            <button
              className="lg:hidden p-2 rounded-md text-stone-300 hover:bg-stone-800/70"
              onClick={() => setOpen((o) => !o)}
              aria-label="Menu"
              aria-expanded={open}
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="lg:hidden border-t border-stone-800 px-4 py-3 flex flex-col gap-1 bg-stone-950">
            {links.map((l) => (
              <Link key={l.to} to={l.to} className="px-3 py-2 rounded-md text-stone-200 hover:bg-stone-800/70">
                {l.label}
              </Link>
            ))}
            {session ? (
              <button onClick={() => { setOpen(false); signOut(); }} className="btn-secondary mt-2">
                Log out
              </button>
            ) : (
              <div className="flex gap-2 mt-2">
                <Link to="/login" className="btn-secondary flex-1">Log in</Link>
                <Link to="/signup" className="btn-primary flex-1">Sign up</Link>
              </div>
            )}
          </div>
        )}
      </header>

      <CartDrawer />
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8">
        <Outlet />
      </main>

      <footer className="border-t border-stone-800/80 mt-12">
        <div className="mx-auto max-w-6xl px-4 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-stone-500">
          <p>Ember Vine — small-batch hot sauce, made with fire.</p>
          <nav className="flex gap-4">
            <Link to="/shop" className="hover:text-orange-400 transition-colors">Shop</Link>
            <Link to="/heat-guide" className="hover:text-orange-400 transition-colors">Heat Guide</Link>
            <Link to="/subscriptions" className="hover:text-orange-400 transition-colors">Subscriptions</Link>
            <Link to="/wholesale" className="hover:text-orange-400 transition-colors">Wholesale</Link>
            <Link to="/masterclass" className="hover:text-orange-400 transition-colors">Masterclass</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
