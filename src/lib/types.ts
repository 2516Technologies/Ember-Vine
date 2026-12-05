export type Role = 'admin' | 'customer' | 'wholesale';

export interface Product {
  sku: string;
  name: string;
  flavor_profile: string | null;
  heat_level: string | null;
  heat_rank: number | null;
  scoville_min: number | null;
  scoville_max: number | null;
  price_usd: number;
  size_oz: number | null;
  description: string | null;
  image_original: string | null;
  image_path: string | null;
  in_stock: boolean;
  active: boolean;
}

export interface Ingredient {
  ingredient_id: string;
  name: string;
  category: string | null;
}

export interface ProductIngredient {
  sort_order: number;
  ingredient_id: string;
  ingredients: Ingredient[] | null;
}

export interface Allergen {
  allergen_id: string;
  name: string;
  us_major_allergen: string | null;
  note: string | null;
}

export interface ProductAllergen {
  allergen_id: string;
  relationship: string;
  allergens: Allergen[] | null;
}

export interface Profile {
  user_id: string;
  role: Role;
  created_at: string | null;
}

export interface CartItem {
  sku: string;
  name: string;
  price: number;
  image_path: string | null;
  quantity: number;
}

export interface WholesaleTier {
  tier: string;
  discount_pct: number;
  min_units: number;
}

export interface WholesalePriceList {
  sku: string;
  tier: string;
  wholesale_price_usd: number;
  products: Product[] | null;
}

export interface WholesaleAccount {
  account_id: string;
  business_name: string;
  contact_first_name: string | null;
  contact_last_name: string | null;
  contact_email: string | null;
  business_type: string | null;
  city: string | null;
  state: string | null;
  tier: string;
  status: 'pending' | 'approved' | 'rejected';
  applied_at: string | null;
  reviewed_at: string | null;
  review_notes: string | null;
  user_id: string;
}

export interface OrderItem {
  order_id: string;
  line_no: number;
  sku: string;
  quantity: number;
  unit_price: number;
  line_total: number;
  products?: { name: string }[] | null;
}

export interface Order {
  order_id: string;
  order_date: string;
  channel: 'web' | 'wholesale';
  customer_id: string | null;
  wholesale_account_id: string | null;
  status: 'processing' | 'shipped' | 'delivered' | 'canceled';
  subtotal: number;
  shipping: number;
  total: number;
  notes: string | null;
  order_items?: OrderItem[];
  customers?: { first_name: string | null; last_name: string | null; email: string | null }[] | null;
  wholesale_accounts?: { business_name: string }[] | null;
}

export interface Customer {
  customer_id: string;
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  city: string | null;
  state: string | null;
  created_at: string | null;
  marketing_opt_in: boolean | null;
  source: string | null;
  user_id: string | null;
}

export interface SubscriptionPlanItem {
  plan_id: string;
  sku: string;
  quantity: number;
  products?: { name: string }[] | null;
}

export interface SubscriptionPlan {
  plan_id: string;
  name: string;
  description: string | null;
  price_usd: number;
  interval_months: number;
  bottles: number;
  subscription_plan_items?: SubscriptionPlanItem[];
}

export interface Subscription {
  subscription_id: string;
  customer_id: string;
  plan_id: string;
  status: string;
  started_on: string | null;
  next_ship_date: string | null;
  canceled_on: string | null;
  subscription_plans?: { name: string; description: string | null }[] | null;
}

export interface Batch {
  batch_code: string;
  sku: string;
  produced_on: string | null;
  bottles_made: number | null;
  best_by: string | null;
  status: string | null;
  products?: { name: string }[] | null;
}

export interface Inventory {
  sku: string;
  on_hand_units: number;
  reorder_point: number;
  last_counted: string | null;
  shelf_location: string | null;
  products?: { name: string }[] | null;
}
