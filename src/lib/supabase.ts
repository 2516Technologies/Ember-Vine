// Static stand-in for the database. The demo's data is a snapshot in src/data,
// and anything "saved" lasts only for the visitor's browser tab.
import snapshot from '@/data/snapshot.json';

type Row = Record<string, any>;
type Db = Record<string, Row[]>;
export type DemoRole = 'customer' | 'wholesale' | 'admin';

const load = <T,>(key: string): T | null => {
  try { return JSON.parse(sessionStorage.getItem(key) ?? 'null'); } catch { return null; }
};
const save = (key: string, value: unknown) => {
  try { sessionStorage.setItem(key, JSON.stringify(value)); } catch { /* storage blocked */ }
};

const db: Db = load<Db>('ev-db') ?? (JSON.parse(JSON.stringify(snapshot)) as Db);
const persist = () => save('ev-db', db);

// Pick demo people who have something to show.
const shopper = db.subscriptions.find((s) => s.status === 'active')?.customer_id ?? db.orders.find((o) => o.customer_id)?.customer_id;
const buyer = db.wholesale_accounts.find((a) => a.status === 'approved');
const USERS: Record<DemoRole, { id: string; email: string }> = {
  customer: { id: 'demo-customer', email: db.customers.find((c) => c.customer_id === shopper)?.email },
  wholesale: { id: 'demo-wholesale', email: buyer?.contact_email },
  admin: { id: 'demo-admin', email: 'admin@example.com' },
};
db.customers.forEach((c) => { if (c.customer_id === shopper) c.user_id = USERS.customer.id; });
if (buyer) buyer.user_id = USERS.wholesale.id;
db.profiles = (Object.keys(USERS) as DemoRole[]).map((role) => ({ user_id: USERS[role].id, role }));

let role = load<DemoRole>('ev-role');
const sessionFor = (r: DemoRole | null) => (r ? { user: USERS[r] } : null);
const listeners = new Set<(event: string, session: any) => void>();
function setRole(r: DemoRole | null) {
  role = r;
  save('ev-role', r);
  listeners.forEach((fn) => fn(r ? 'SIGNED_IN' : 'SIGNED_OUT', sessionFor(r)));
}
export const demoLogin = (r: DemoRole) => setRole(r);

// Related rows, keyed by "table.embed".
const one = (table: string, key: string) => (row: Row) => db[table].find((x) => x[key] === row[key]) ?? null;
const oneAs = (table: string, from: string, to: string) => (row: Row) => db[table].find((x) => x[to] === row[from]) ?? null;
const many = (table: string, key: string) => (row: Row) => db[table].filter((x) => x[key] === row[key]);
const RELATIONS: Record<string, (row: Row) => Row | Row[] | null> = {
  'orders.customers': one('customers', 'customer_id'),
  'orders.wholesale_accounts': oneAs('wholesale_accounts', 'wholesale_account_id', 'account_id'),
  'orders.order_items': many('order_items', 'order_id'),
  'order_items.products': one('products', 'sku'),
  'inventory.products': one('products', 'sku'),
  'batches.products': one('products', 'sku'),
  'wholesale_price_list.products': one('products', 'sku'),
  'subscription_plans.subscription_plan_items': many('subscription_plan_items', 'plan_id'),
  'subscription_plan_items.products': one('products', 'sku'),
  'subscriptions.subscription_plans': one('subscription_plans', 'plan_id'),
  'product_ingredients.ingredients': one('ingredients', 'ingredient_id'),
  'product_allergens.allergens': one('allergens', 'allergen_id'),
};

function embed(table: string, row: Row, columns: string): Row {
  const out = { ...row };
  const pattern = /(\w+)(?:!\w+)?\(((?:[^()]|\([^()]*\))*)\)/g;
  for (const [, name, inner] of columns.matchAll(pattern)) {
    const found = RELATIONS[`${table}.${name}`]?.(row) ?? null;
    // The pages read every related record as a list.
    out[name] = [found ?? []].flat().map((r) => embed(name, r, inner));
  }
  return out;
}

// Shoppers only see their own orders, as the database rules did.
function visible(table: string): Row[] {
  if (table !== 'orders' || role === 'admin') return db[table] ?? [];
  if (role === 'wholesale') return db.orders.filter((o) => o.wholesale_account_id === buyer?.account_id);
  return db.orders.filter((o) => o.channel === 'web');
}

class Query implements PromiseLike<{ data: any; error: { message: string } | null }> {
  private filters: ((r: Row) => boolean)[] = [];
  private sorts: [string, boolean][] = [];
  private columns = '*';
  private single_ = false;
  private patch: Row | null = null;
  private added: Row | null = null;
  constructor(private table: string) {}
  select(columns = '*') { this.columns = columns; return this; }
  eq(col: string, value: unknown) { this.filters.push((r) => r[col] === value); return this; }
  in(col: string, values: unknown[]) { this.filters.push((r) => values.includes(r[col])); return this; }
  order(col: string, opts?: { ascending?: boolean }) { this.sorts.push([col, opts?.ascending ?? true]); return this; }
  single() { this.single_ = true; return this; }
  maybeSingle() { this.single_ = true; return this; }
  update(patch: Row) { this.patch = patch; return this; }
  insert(row: Row) { this.added = row; return this; }

  private run() {
    if (this.added) {
      (db[this.table] ??= []).push({ account_id: `W-${Date.now()}`, applied_at: new Date().toISOString(), ...this.added });
      persist();
      return { data: null, error: null };
    }
    let rows = visible(this.table).filter((r) => this.filters.every((f) => f(r)));
    if (this.patch) {
      rows.forEach((r) => Object.assign(r, this.patch));
      persist();
    }
    rows = [...rows].sort((a, b) => {
      for (const [col, asc] of this.sorts) {
        if (a[col] === b[col]) continue;
        return (a[col] > b[col] ? 1 : -1) * (asc ? 1 : -1);
      }
      return 0;
    });
    const data = rows.map((r) => embed(this.table, r, this.columns));
    return { data: this.single_ ? (data[0] ?? null) : data, error: null };
  }

  then<A = { data: any; error: { message: string } | null }, B = never>(
    ok?: ((v: { data: any; error: { message: string } | null }) => A | PromiseLike<A>) | null,
    fail?: ((e: unknown) => B | PromiseLike<B>) | null,
  ): PromiseLike<A | B> {
    return Promise.resolve().then(() => this.run()).then(ok, fail);
  }
}

const setting = (name: string) => Number(db.settings.find((s) => s.setting === name)?.value ?? 0);
const money = (n: number) => Math.round(n * 100) / 100;

function placeOrder(channel: 'web' | 'wholesale', items: { sku: string; quantity: number }[]) {
  const order_id = `DEMO-${1000 + db.orders.length}`;
  const tier = buyer?.tier;
  const lines = items.map((item, i) => {
    const product = db.products.find((p) => p.sku === item.sku)!;
    const unit_price = Number(
      channel === 'web'
        ? product.price_usd
        : db.wholesale_price_list.find((p) => p.sku === item.sku && p.tier === tier)?.wholesale_price_usd ?? product.price_usd,
    );
    return { order_id, line_no: i + 1, sku: item.sku, quantity: item.quantity, unit_price, line_total: money(unit_price * item.quantity) };
  });
  const subtotal = money(lines.reduce((sum, l) => sum + l.line_total, 0));
  const [free, flat] = channel === 'web'
    ? ['retail_free_shipping_threshold', 'retail_flat_shipping']
    : ['wholesale_free_freight_threshold', 'wholesale_freight'];
  const shipping = subtotal >= setting(free) ? 0 : setting(flat);
  const total = money(subtotal + shipping);
  db.orders.push({
    order_id, channel, subtotal, shipping, total, status: 'processing',
    order_date: new Date().toISOString().slice(0, 10),
    customer_id: channel === 'web' ? (role === 'customer' ? shopper : null) : null,
    wholesale_account_id: channel === 'wholesale' ? buyer?.account_id : null,
  });
  db.order_items.push(...lines);
  persist();
  return { order_id, subtotal, shipping, total };
}

export const supabase = {
  from: (table: string) => new Query(table),
  rpc: async (name: string, args: { p_items: { sku: string; quantity: number }[]; p_email?: string }) => {
    if (name === 'place_guest_order') return { data: placeOrder('web', args.p_items) as any, error: null as { message: string } | null };
    return { data: placeOrder('wholesale', args.p_items).order_id as any, error: null as { message: string } | null };
  },
  storage: {
    from: (_bucket: string) => ({
      getPublicUrl: (path: string) => ({ data: { publicUrl: `${import.meta.env.BASE_URL}${path}` } }),
    }),
  },
  auth: {
    getSession: async () => ({ data: { session: sessionFor(role) as any } }),
    onAuthStateChange: (fn: (event: string, session: any) => void) => {
      listeners.add(fn);
      return { data: { subscription: { unsubscribe: () => { listeners.delete(fn); } } } };
    },
    signUp: async (_: unknown) => { setRole('customer'); return { error: null as { message: string } | null }; },
    signInWithPassword: async (_: unknown) => { setRole('customer'); return { error: null as { message: string } | null }; },
    signOut: async () => { setRole(null); return { error: null }; },
    verifyOtp: async (_: unknown) => ({ data: {}, error: { message: 'Email links are switched off in this demo.' } }),
    updateUser: async (_: unknown) => ({ data: {}, error: null as { message: string } | null }),
  },
};
