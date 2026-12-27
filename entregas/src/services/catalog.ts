import { getSupabaseClient } from './supabase';
import type {
  Customer,
  Product,
  ProductCategory,
  ProductPriceHistory,
} from '../types/models';

export async function listCustomers(search = '') {
  let query = getSupabaseClient()
    .from('customers')
    .select('*')
    .order('name');

  if (search.trim()) {
    query = query.ilike('name', `%${search.trim()}%`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Customer[];
}

export async function saveCustomer(input: {
  id?: string;
  name: string;
  active: boolean;
}) {
  const payload = {
    name: input.name.trim(),
    active: input.active,
  };

  const query = input.id
    ? getSupabaseClient().from('customers').update(payload).eq('id', input.id)
    : getSupabaseClient().from('customers').insert(payload);

  const { error } = await query;
  if (error) throw error;
}

export async function listCategories() {
  const { data, error } = await getSupabaseClient()
    .from('product_categories')
    .select('*')
    .order('name');
  if (error) throw error;
  return (data ?? []) as ProductCategory[];
}

export async function saveCategory(input: { id?: string; name: string; active: boolean }) {
  const payload = { name: input.name.trim(), active: input.active };
  const query = input.id
    ? getSupabaseClient().from('product_categories').update(payload).eq('id', input.id)
    : getSupabaseClient().from('product_categories').insert(payload);
  const { error } = await query;
  if (error) throw error;
}

export async function listProducts(search = '') {
  let query = getSupabaseClient()
    .from('products')
    .select('*, product_categories(name)')
    .order('name');

  if (search.trim()) {
    query = query.ilike('name', `%${search.trim()}%`);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []).map((item) => ({
    ...item,
    current_price: Number(item.current_price),
  })) as Product[];
}

export async function saveProduct(input: {
  id?: string;
  category_id: string | null;
  name: string;
  sku: string;
  unit: Product['unit'];
  current_price: number;
  active: boolean;
  notes: string;
}) {
  const payload = {
    category_id: input.category_id,
    name: input.name.trim(),
    sku: input.sku.trim() || null,
    unit: input.unit,
    current_price: input.current_price,
    active: input.active,
    notes: input.notes.trim() || null,
  };

  const query = input.id
    ? getSupabaseClient().from('products').update(payload).eq('id', input.id)
    : getSupabaseClient().from('products').insert(payload);

  const { error } = await query;
  if (error) throw error;
}

export async function listProductPriceHistory(productId: string) {
  const { data, error } = await getSupabaseClient()
    .from('product_price_history')
    .select('id, product_id, old_price, new_price, changed_at')
    .eq('product_id', productId)
    .order('changed_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map((item) => ({
    ...item,
    old_price: Number(item.old_price),
    new_price: Number(item.new_price),
  })) as ProductPriceHistory[];
}
