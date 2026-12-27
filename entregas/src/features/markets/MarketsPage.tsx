import { useEffect, useState, type FormEvent } from 'react';
import { listCustomers, saveCustomer } from '../../services/catalog';
import type { Customer } from '../../types/models';

const emptyForm = {
  name: '',
  active: true,
};

export default function MarketsPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function load(nextSearch = search) {
    setLoading(true);
    setError('');
    try {
      setCustomers(await listCustomers(nextSearch));
    } catch (reason) {
      const code = typeof reason === 'object' && reason !== null && 'code' in reason
        ? String(reason.code)
        : '';
      setError(code === 'PGRST205'
        ? 'A tabela de mercados ainda não foi criada no Supabase. Aplique a migração 0001_base.sql.'
        : reason instanceof Error
          ? reason.message
          : 'Não foi possível carregar os mercados.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    listCustomers()
      .then((data) => {
        if (active) setCustomers(data);
      })
      .catch((reason: unknown) => {
        if (active) {
          const code = typeof reason === 'object' && reason !== null && 'code' in reason
            ? String(reason.code)
            : '';
          setError(code === 'PGRST205'
            ? 'A tabela de mercados ainda não foi criada no Supabase. Aplique a migração 0001_base.sql.'
            : reason instanceof Error
              ? reason.message
              : 'Não foi possível carregar os mercados.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function edit(customer: Customer) {
    setEditingId(customer.id);
    setForm({
      name: customer.name,
      active: customer.active,
    });
  }

  function reset() {
    setEditingId(undefined);
    setForm(emptyForm);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await saveCustomer({ id: editingId, ...form });
      reset();
      await load();
    } catch (reason) {
      const code = typeof reason === 'object' && reason !== null && 'code' in reason
        ? String(reason.code)
        : '';
      setError(code === 'PGRST205'
        ? 'A tabela de mercados ainda não foi criada no Supabase. Aplique a migração 0001_base.sql.'
        : reason instanceof Error
          ? reason.message
          : 'Não foi possível salvar o mercado.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="feature-layout">
      <section>
        <div className="section-heading">
          <div>
            <p className="eyebrow">CADASTROS</p>
            <h1>Mercados</h1>
          </div>
        </div>

        <form className="form compact-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <label>
              Nome <span className="required">*</span>
              <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
            </label>
          </div>
          <label className="check-label">
            <input type="checkbox" checked={form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} />
            Mercado ativo
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="form-actions">
            <button className="primary-button" type="submit" disabled={saving}>{saving ? 'Salvando...' : 'Salvar mercado'}</button>
            {editingId && <button className="secondary-button" type="button" onClick={reset}>Cancelar</button>}
          </div>
        </form>
      </section>

      <section>
        <form className="search-row" onSubmit={(event) => { event.preventDefault(); void load(search); }}>
          <input aria-label="Buscar mercado" placeholder="Buscar mercado" value={search} onChange={(event) => setSearch(event.target.value)} />
          <button className="secondary-button" type="submit">Buscar</button>
        </form>

        {loading ? <p className="empty-state">Carregando mercados...</p> : null}
        {!loading && customers.length === 0 ? <p className="empty-state">Nenhum mercado encontrado.</p> : null}
        <div className="data-list">
          {customers.map((customer) => (
            <article className="data-row" key={customer.id}>
              <div>
                <h2>{customer.name}</h2>
              </div>
              <div className="row-actions">
                <span className={customer.active ? 'status-label active' : 'status-label inactive'}>
                  {customer.active ? 'Ativo' : 'Inativo'}
                </span>
                <button className="text-button" type="button" onClick={() => edit(customer)}>Editar</button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
