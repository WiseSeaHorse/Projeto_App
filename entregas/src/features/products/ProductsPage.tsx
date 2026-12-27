import { useEffect, useState, type FormEvent } from 'react';
import {
  listCategories,
  listProductPriceHistory,
  listProducts,
  saveCategory,
  saveProduct,
} from '../../services/catalog';
import type { Product, ProductCategory, ProductPriceHistory } from '../../types/models';

const emptyProduct = {
  category_id: '',
  name: '',
  sku: '',
  unit: 'unidade' as Product['unit'],
  current_price: '',
  active: true,
  notes: '',
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(emptyProduct);
  const [categoryName, setCategoryName] = useState('');
  const [editingId, setEditingId] = useState<string>();
  const [history, setHistory] = useState<ProductPriceHistory[]>([]);
  const [historyProduct, setHistoryProduct] = useState<Product>();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function load(nextSearch = search) {
    setLoading(true);
    setError('');
    try {
      const [nextProducts, nextCategories] = await Promise.all([
        listProducts(nextSearch),
        listCategories(),
      ]);
      setProducts(nextProducts);
      setCategories(nextCategories);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Não foi possível carregar os dados.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    Promise.all([listProducts(), listCategories()])
      .then(([data, categoryData]) => {
        if (active) {
          setProducts(data);
          setCategories(categoryData);
        }
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(reason instanceof Error ? reason.message : 'Não foi possível carregar os dados.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function edit(product: Product) {
    setEditingId(product.id);
    setForm({
      category_id: product.category_id ?? '',
      name: product.name,
      sku: product.sku ?? '',
      unit: product.unit,
      current_price: String(product.current_price),
      active: product.active,
      notes: product.notes ?? '',
    });
  }

  function reset() {
    setEditingId(undefined);
    setForm(emptyProduct);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const price = Number(form.current_price);
    if (!Number.isFinite(price) || price < 0) {
      setError('Informe um preço válido.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await saveProduct({
        id: editingId,
        category_id: form.category_id || null,
        name: form.name,
        sku: form.sku,
        unit: form.unit,
        current_price: price,
        active: form.active,
        notes: form.notes,
      });
      reset();
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Não foi possível salvar o produto.');
    } finally {
      setSaving(false);
    }
  }

  async function handleCategory(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await saveCategory({ name: categoryName, active: true });
      setCategoryName('');
      await load();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Não foi possível salvar a categoria.');
    } finally {
      setSaving(false);
    }
  }

  async function showHistory(product: Product) {
    setHistoryProduct(product);
    setHistory([]);
    try {
      setHistory(await listProductPriceHistory(product.id));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Não foi possível carregar o histórico.');
    }
  }

  return (
    <div className="feature-layout">
      <section>
        <div className="section-heading">
          <div>
            <p className="eyebrow">CADASTROS</p>
            <h1>Produtos</h1>
          </div>
        </div>

        <form className="inline-category-form" onSubmit={handleCategory}>
          <input aria-label="Nova categoria" placeholder="Nova categoria" value={categoryName} onChange={(event) => setCategoryName(event.target.value)} />
          <button className="secondary-button" type="submit" disabled={saving || !categoryName.trim()}>Adicionar categoria</button>
        </form>

        <form className="form compact-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <label>
              Nome <span className="required">*</span>
              <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
            </label>
            <label>
              Categoria
              <select value={form.category_id} onChange={(event) => setForm({ ...form, category_id: event.target.value })}>
                <option value="">Sem categoria</option>
                {categories.filter((category) => category.active).map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </label>
            <label>
              SKU
              <input value={form.sku} onChange={(event) => setForm({ ...form, sku: event.target.value })} />
            </label>
            <label>
              Unidade
              <select value={form.unit} onChange={(event) => setForm({ ...form, unit: event.target.value as Product['unit'] })}>
                <option value="unidade">Unidade</option>
                <option value="caixa">Caixa</option>
                <option value="quilo">Quilo</option>
                <option value="litro">Litro</option>
              </select>
            </label>
            <label>
              Preço atual <span className="required">*</span>
              <input type="number" min="0" step="0.01" value={form.current_price} onChange={(event) => setForm({ ...form, current_price: event.target.value })} required />
            </label>
            <label>
              Observações
              <input value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} />
            </label>
          </div>
          <label className="check-label">
            <input type="checkbox" checked={form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} />
            Produto ativo
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="form-actions">
            <button className="primary-button" type="submit" disabled={saving}>{saving ? 'Salvando...' : 'Salvar produto'}</button>
            {editingId && <button className="secondary-button" type="button" onClick={reset}>Cancelar</button>}
          </div>
        </form>
      </section>

      <section>
        <form className="search-row" onSubmit={(event) => { event.preventDefault(); void load(search); }}>
          <input aria-label="Buscar produto" placeholder="Buscar produto" value={search} onChange={(event) => setSearch(event.target.value)} />
          <button className="secondary-button" type="submit">Buscar</button>
        </form>

        {loading ? <p className="empty-state">Carregando produtos...</p> : null}
        {!loading && products.length === 0 ? <p className="empty-state">Nenhum produto encontrado.</p> : null}
        <div className="data-list">
          {products.map((product) => (
            <article className="data-row" key={product.id}>
              <div>
                <h2>{product.name}</h2>
                <p>{product.product_categories?.name ?? 'Sem categoria'} · {product.unit}</p>
                <strong>{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(product.current_price)}</strong>
              </div>
              <div className="row-actions">
                <span className={product.active ? 'status-label active' : 'status-label inactive'}>{product.active ? 'Ativo' : 'Inativo'}</span>
                <button className="text-button" type="button" onClick={() => edit(product)}>Editar</button>
                <button className="text-button" type="button" onClick={() => void showHistory(product)}>Histórico</button>
              </div>
            </article>
          ))}
        </div>

        {historyProduct && (
          <aside className="history-panel">
            <h2>Histórico: {historyProduct.name}</h2>
            {history.length === 0 ? <p>Nenhuma alteração registrada.</p> : null}
            {history.map((item) => (
              <p key={item.id}>
                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.old_price)} → {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.new_price)}
                <small>{new Date(item.changed_at).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' })}</small>
              </p>
            ))}
          </aside>
        )}
      </section>
    </div>
  );
}
