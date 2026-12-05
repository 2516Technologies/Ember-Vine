import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatDate, formatUsd } from '@/lib/format';
import type { Batch, Customer, Inventory, Order, WholesaleAccount } from '@/lib/types';
import { orderStatusColor } from '@/components/ProductPhoto';
import { PageSpinner } from '@/components/Guards';

type Tab = 'overview' | 'orders' | 'inventory' | 'batches' | 'wholesale' | 'customers';

const ORDER_STATUSES = ['processing', 'shipped', 'delivered', 'canceled'] as const;

export default function Admin() {
  const [tab, setTab] = useState<Tab>('overview');
  const tabs: { id: Tab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'orders', label: 'Orders' },
    { id: 'inventory', label: 'Inventory' },
    { id: 'batches', label: 'Batches' },
    { id: 'wholesale', label: 'Wholesale' },
    { id: 'customers', label: 'Customers' },
  ];

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-display font-semibold mb-6">Admin</h1>
      <div className="flex gap-1 mb-8 overflow-x-auto border-b border-stone-800">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 -mb-px transition-colors ${
              tab === t.id ? 'border-orange-500 text-orange-400' : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === 'overview' && <OverviewTab onGoTo={setTab} />}
      {tab === 'orders' && <OrdersTab />}
      {tab === 'inventory' && <InventoryTab />}
      {tab === 'batches' && <BatchesTab />}
      {tab === 'wholesale' && <WholesaleTab />}
      {tab === 'customers' && <CustomersTab />}
    </div>
  );
}

function useAdminData() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [apps, setApps] = useState<WholesaleAccount[] | null>(null);
  const [inventory, setInventory] = useState<Inventory[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      supabase.from('orders').select('*, customers(first_name, last_name, email), wholesale_accounts(business_name)').order('order_date', { ascending: false }),
      supabase.from('wholesale_accounts').select('*').order('applied_at', { ascending: false }),
      supabase.from('inventory').select('sku, on_hand_units, reorder_point, last_counted, shelf_location, products(name)'),
    ]).then(([o, a, i]) => {
      if (o.error || a.error || i.error) setError('Could not load admin data. Please refresh.');
      setOrders((o.data as Order[]) ?? []);
      setApps((a.data as WholesaleAccount[]) ?? []);
      setInventory((i.data as Inventory[]) ?? []);
    });
  }, []);

  return { orders, apps, inventory, error };
}

function OverviewTab({ onGoTo }: { onGoTo: (t: Tab) => void }) {
  const { orders, apps, inventory, error } = useAdminData();

  const stats = useMemo(() => {
    const all = orders ?? [];
    const active = all.filter((o) => o.status !== 'canceled');
    const sales = active.reduce((s, o) => s + Number(o.total), 0);
    const pendingApps = (apps ?? []).filter((a) => a.status === 'pending').length;
    const lowStock = (inventory ?? []).filter((i) => i.on_hand_units < i.reorder_point).length;
    return { orders: all.length, sales, pendingApps, lowStock };
  }, [orders, apps, inventory]);

  if (error) return <p className="rounded-md bg-red-950/60 border border-red-800 text-red-200 px-4 py-3">{error}</p>;
  if (orders === null || apps === null || inventory === null) return <PageSpinner />;

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <button onClick={() => onGoTo('orders')} className="card p-6 text-left hover:border-orange-700/60 transition-colors">
        <p className="text-sm text-stone-400">Orders</p>
        <p className="text-3xl font-display font-semibold text-stone-100 mt-1">{stats.orders}</p>
      </button>
      <button onClick={() => onGoTo('orders')} className="card p-6 text-left hover:border-orange-700/60 transition-colors">
        <p className="text-sm text-stone-400">Total sales (excl. canceled)</p>
        <p className="text-3xl font-display font-semibold text-orange-400 mt-1">{formatUsd(stats.sales)}</p>
      </button>
      <button onClick={() => onGoTo('wholesale')} className="card p-6 text-left hover:border-orange-700/60 transition-colors">
        <p className="text-sm text-stone-400">Pending applications</p>
        <p className={`text-3xl font-display font-semibold mt-1 ${stats.pendingApps > 0 ? 'text-amber-400' : 'text-stone-100'}`}>
          {stats.pendingApps}
        </p>
      </button>
      <button onClick={() => onGoTo('inventory')} className="card p-6 text-left hover:border-orange-700/60 transition-colors">
        <p className="text-sm text-stone-400">Low-stock items</p>
        <p className={`text-3xl font-display font-semibold mt-1 flex items-center gap-2 ${stats.lowStock > 0 ? 'text-red-400' : 'text-stone-100'}`}>
          {stats.lowStock > 0 && <AlertTriangle className="w-6 h-6" />}
          {stats.lowStock}
        </p>
      </button>
    </div>
  );
}

function orderName(o: Order): string {
  return (
    o.wholesale_accounts?.[0]?.business_name ||
    [o.customers?.[0]?.first_name, o.customers?.[0]?.last_name].filter(Boolean).join(' ') ||
    'Unknown'
  );
}

function OrdersTab() {
  const { orders, error } = useAdminData();
  const [statusFilter, setStatusFilter] = useState('all');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  async function updateStatus(orderId: string, status: string) {
    setSavingId(orderId);
    const { error: e } = await supabase.from('orders').update({ status }).eq('order_id', orderId);
    setSavingId(null);
    if (e) {
      setLocalError('Could not save the new status.');
      return;
    }
    window.location.reload();
  }

  if (error || localError)
    return <p className="rounded-md bg-red-950/60 border border-red-800 text-red-200 px-4 py-3">{localError ?? error}</p>;
  if (orders === null) return <PageSpinner />;

  const visible = statusFilter === 'all' ? orders : orders.filter((o) => o.status === statusFilter);

  return (
    <div className="space-y-3">
      <label className="flex items-center gap-2 text-sm mb-2">
        <span className="text-stone-400">Status</span>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="capitalize">
          <option value="all">All</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s} className="capitalize">
              {s}
            </option>
          ))}
        </select>
      </label>

      {visible.length === 0 && <p className="card p-6 text-stone-400">No orders{statusFilter !== 'all' ? ' with this status' : ''} yet.</p>}
      {visible.map((o) => (
        <div key={o.order_id} className="card overflow-hidden">
          <div className="p-4 flex flex-wrap items-center gap-3 justify-between">
            <button
              onClick={() => setOpenId(openId === o.order_id ? null : o.order_id)}
              className="flex items-center gap-2 text-left min-w-0"
              aria-expanded={openId === o.order_id}
            >
              {openId === o.order_id ? (
                <ChevronDown className="w-4 h-4 text-stone-500 shrink-0" />
              ) : (
                <ChevronRight className="w-4 h-4 text-stone-500 shrink-0" />
              )}
              <div>
                <p className="font-medium text-stone-100">
                  {o.order_id} <span className="text-stone-500 font-normal">· {orderName(o)}</span>
                </p>
                <p className="text-sm text-stone-400">
                  {formatDate(o.order_date)} · <span className="capitalize">{o.channel}</span>
                </p>
              </div>
            </button>
            <div className="flex items-center gap-3">
              <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${orderStatusColor[o.status] ?? orderStatusColor.canceled}`}>
                {o.status}
              </span>
              <span className="font-semibold text-orange-400">{formatUsd(Number(o.total))}</span>
              <select
                value={o.status}
                disabled={savingId === o.order_id}
                onChange={(e) => updateStatus(o.order_id, e.target.value)}
                aria-label={`Status for ${o.order_id}`}
                className="text-sm capitalize"
              >
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s} className="capitalize">
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {openId === o.order_id && (
            <div className="border-t border-stone-800 px-4 py-3 text-sm text-stone-400 space-y-1">
              {o.order_items ? (
                o.order_items.map((li) => (
                  <div key={li.line_no} className="flex justify-between">
                    <span>
                      {li.quantity} × {li.products?.[0]?.name ?? li.sku} @ {formatUsd(Number(li.unit_price))}
                    </span>
                    <span>{formatUsd(Number(li.line_total))}</span>
                  </div>
                ))
              ) : (
                <p className="text-stone-500">Items not loaded.</p>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function InventoryTab() {
  const { inventory, error } = useAdminData();
  if (error) return <p className="rounded-md bg-red-950/60 border border-red-800 text-red-200 px-4 py-3">{error}</p>;
  if (inventory === null) return <PageSpinner />;

  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-stone-400 border-b border-stone-800">
            <th className="px-4 py-3 font-medium">Product</th>
            <th className="px-4 py-3 font-medium">On hand</th>
            <th className="px-4 py-3 font-medium">Reorder point</th>
            <th className="px-4 py-3 font-medium">Shelf</th>
            <th className="px-4 py-3 font-medium">Last counted</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-800">
          {inventory.map((r) => {
            const low = r.on_hand_units < r.reorder_point;
            return (
              <tr key={r.sku}>
                <td className="px-4 py-3 text-stone-100">{r.products?.[0]?.name ?? r.sku}</td>
                <td className="px-4 py-3">
                  {low ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-red-800/60 bg-red-950/60 px-2 py-0.5 text-xs font-semibold text-red-300">
                      <AlertTriangle className="w-3.5 h-3.5" /> Low · {r.on_hand_units}
                    </span>
                  ) : (
                    <span className="text-stone-200">{r.on_hand_units}</span>
                  )}
                </td>
                <td className="px-4 py-3 text-stone-400">{r.reorder_point}</td>
                <td className="px-4 py-3 text-stone-400">{r.shelf_location ?? '—'}</td>
                <td className="px-4 py-3 text-stone-400">{formatDate(r.last_counted)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function BatchesTab() {
  const [rows, setRows] = useState<Batch[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase
      .from('batches')
      .select('batch_code, sku, produced_on, bottles_made, best_by, status, products(name)')
      .order('produced_on', { ascending: false })
      .then(({ data, error: e }) => {
        if (e) setError('Could not load batches.');
        else setRows((data as Batch[]) ?? []);
      });
  }, []);

  if (error) return <p className="rounded-md bg-red-950/60 border border-red-800 text-red-200 px-4 py-3">{error}</p>;
  if (rows === null) return <PageSpinner />;

  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-stone-400 border-b border-stone-800">
            <th className="px-4 py-3 font-medium">Batch</th>
            <th className="px-4 py-3 font-medium">Product</th>
            <th className="px-4 py-3 font-medium">Produced</th>
            <th className="px-4 py-3 font-medium">Bottles</th>
            <th className="px-4 py-3 font-medium">Best by</th>
            <th className="px-4 py-3 font-medium">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-800">
          {rows.map((b) => (
            <tr key={b.batch_code}>
              <td className="px-4 py-3 font-mono text-stone-100">{b.batch_code}</td>
              <td className="px-4 py-3 text-stone-300">{b.products?.[0]?.name ?? b.sku}</td>
              <td className="px-4 py-3 text-stone-400">{formatDate(b.produced_on)}</td>
              <td className="px-4 py-3 text-stone-400">{b.bottles_made}</td>
              <td className="px-4 py-3 text-stone-400">{formatDate(b.best_by)}</td>
              <td className="px-4 py-3">
                <span className="capitalize text-stone-300">{b.status ?? '—'}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function WholesaleTab() {
  const { apps, error } = useAdminData();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  async function decide(accountId: string, status: 'approved' | 'rejected') {
    setBusyId(accountId);
    const { error: e } = await supabase.from('wholesale_accounts').update({ status }).eq('account_id', accountId);
    setBusyId(null);
    if (e) {
      setLocalError('Could not update the application.');
      return;
    }
    window.location.reload();
  }

  if (error || localError)
    return <p className="rounded-md bg-red-950/60 border border-red-800 text-red-200 px-4 py-3">{localError ?? error}</p>;
  if (apps === null) return <PageSpinner />;

  return (
    <div className="space-y-3">
      {apps.length === 0 && <p className="card p-6 text-stone-400">No applications yet.</p>}
      {apps.map((a) => (
        <div key={a.account_id} className="card p-4 flex flex-wrap items-center gap-3 justify-between">
          <div className="min-w-0">
            <p className="font-medium text-stone-100">
              {a.business_name} <span className="text-stone-500 font-normal">· {a.tier} tier</span>
            </p>
            <p className="text-sm text-stone-400">
              {[a.contact_first_name, a.contact_last_name].filter(Boolean).join(' ')} · {a.contact_email}
              {a.business_type && ` · ${a.business_type}`}
              {a.city && `, ${a.city}${a.state ? `, ${a.state}` : ''}`}
            </p>
            <p className="text-xs text-stone-500 mt-1">
              Applied {formatDate(a.applied_at)}
              {a.reviewed_at ? ` · reviewed ${formatDate(a.reviewed_at)}` : ''}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {a.status === 'pending' ? (
              <>
                <span className="rounded-full border border-amber-800/60 bg-amber-950/60 px-2.5 py-0.5 text-xs text-amber-300 capitalize">
                  pending
                </span>
                <button
                  onClick={() => decide(a.account_id, 'approved')}
                  disabled={busyId === a.account_id}
                  className="btn-primary !py-1.5 !px-3 text-xs"
                >
                  Approve
                </button>
                <button
                  onClick={() => decide(a.account_id, 'rejected')}
                  disabled={busyId === a.account_id}
                  className="btn-secondary !py-1.5 !px-3 text-xs hover:!border-red-800 hover:!text-red-300"
                >
                  Reject
                </button>
              </>
            ) : (
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs capitalize ${
                  a.status === 'approved'
                    ? 'border-green-800/60 bg-green-950/60 text-green-300'
                    : 'border-red-800/60 bg-red-950/60 text-red-300'
                }`}
              >
                {a.status}
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function CustomersTab() {
  const [customers, setCustomers] = useState<(Customer & { orderCount: number })[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const [custRes, ordRes] = await Promise.all([
        supabase.from('customers').select('*').order('created_at', { ascending: false }),
        supabase.from('orders').select('customer_id'),
      ]);
      if (custRes.error || ordRes.error) {
        setError('Could not load customers.');
        return;
      }
      const counts = new Map<string, number>();
      for (const o of (ordRes.data as { customer_id: string | null }[]) ?? []) {
        if (o.customer_id) counts.set(o.customer_id, (counts.get(o.customer_id) ?? 0) + 1);
      }
      setCustomers(
        ((custRes.data as Customer[]) ?? []).map((c) => ({ ...c, orderCount: counts.get(c.customer_id) ?? 0 }))
      );
    }
    load();
  }, []);

  if (error) return <p className="rounded-md bg-red-950/60 border border-red-800 text-red-200 px-4 py-3">{error}</p>;
  if (customers === null) return <PageSpinner />;

  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-stone-400 border-b border-stone-800">
            <th className="px-4 py-3 font-medium">Name</th>
            <th className="px-4 py-3 font-medium">Email</th>
            <th className="px-4 py-3 font-medium">City</th>
            <th className="px-4 py-3 font-medium">State</th>
            <th className="px-4 py-3 font-medium">Orders</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-800">
          {customers.map((c) => (
            <tr key={c.customer_id}>
              <td className="px-4 py-3 text-stone-100">
                {[c.first_name, c.last_name].filter(Boolean).join(' ') || '—'}
              </td>
              <td className="px-4 py-3 text-stone-400">{c.email ?? '—'}</td>
              <td className="px-4 py-3 text-stone-400">{c.city ?? '—'}</td>
              <td className="px-4 py-3 text-stone-400">{c.state ?? '—'}</td>
              <td className="px-4 py-3 text-stone-200">{c.orderCount}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {customers.length === 0 && <p className="p-6 text-stone-400">No customers yet.</p>}
    </div>
  );
}
