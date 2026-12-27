import { useState } from 'react';
import SimpleLogin from './features/auth/SimpleLogin';
import MarketsPage from './features/markets/MarketsPage';
import ProductsPage from './features/products/ProductsPage';
type View = 'markets' | 'products';

export default function App() {
  const [view, setView] = useState<View>('markets');
  const [userName, setUserName] = useState(() => localStorage.getItem('entregas-user-name') ?? '');

  function login(name: string) {
    localStorage.setItem('entregas-user-name', name);
    setUserName(name);
  }

  function logout() {
    localStorage.removeItem('entregas-user-name');
    setUserName('');
  }

  if (!userName) {
    return <SimpleLogin onLogin={login} />;
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <strong>{userName}</strong>
        <nav aria-label="Navegação principal">
          <button className={view === 'markets' ? 'nav-button active' : 'nav-button'} type="button" onClick={() => setView('markets')}>Mercados</button>
          <button className={view === 'products' ? 'nav-button active' : 'nav-button'} type="button" onClick={() => setView('products')}>Produtos</button>
        </nav>
        <button className="logout-button" type="button" onClick={logout}>Sair</button>
      </header>
      <main className="page-shell app-content">
        {view === 'markets' ? <MarketsPage /> : <ProductsPage />}
      </main>
    </div>
  );
}