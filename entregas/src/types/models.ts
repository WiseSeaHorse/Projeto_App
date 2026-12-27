export type Customer = {
  id: string;
  name: string;
  active: boolean;
  created_at: string;
  updated_at: string;
};

export type ProductCategory = {
  id: string;
  name: string;
  active: boolean;
  created_at: string;
  updated_at: string;
};

export type Product = {
  id: string;
  category_id: string | null;
  name: string;
  sku: string | null;
  unit: 'unidade' | 'caixa' | 'quilo' | 'litro';
  current_price: number;
  active: boolean;
  notes: string | null;
  created_at: string;
  updated_at: string;
  product_categories: { name: string } | null;
};

export type ProductPriceHistory = {
  id: string;
  product_id: string;
  old_price: number;
  new_price: number;
  changed_at: string;
};
