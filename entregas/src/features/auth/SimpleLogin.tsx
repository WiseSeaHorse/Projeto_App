import { useState, type FormEvent } from 'react';

const DEFAULT_PASSWORD = 'Teste123';

export default function SimpleLogin({ onLogin }: { onLogin: (name: string) => void }) {
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) {
      setError('Informe seu nome.');
      return;
    }
    if (password.trim() !== DEFAULT_PASSWORD) {
      setError('Senha inválida.');
      return;
    }
    setError('');
    onLogin(name.trim());
  }

  return (
    <main className="auth-shell">
      <section className="auth-card" aria-labelledby="login-title">
        <p className="eyebrow">ENTREGAS</p>
        <h1 id="login-title">Entrar no sistema</h1>
        <form className="form" onSubmit={submit}>
          <label>
            Nome
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="name"
              required
            />
          </label>
          <label>
            Senha
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </label>
          <p className="note">Senha padrão: Teste123</p>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary-button" type="submit">Entrar</button>
        </form>
      </section>
    </main>
  );
}
