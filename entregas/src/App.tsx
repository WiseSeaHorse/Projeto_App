import { useEffect, useState } from 'react';
import { checkSupabaseConnection } from './services/supabase';

type ConnectionStatus = 'checking' | 'connected' | 'error';

export default function App() {
  const [status, setStatus] = useState<ConnectionStatus>('checking');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    checkSupabaseConnection()
      .then(() => {
        if (active) setStatus('connected');
      })
      .catch((reason: unknown) => {
        if (!active) return;
        setStatus('error');
        setError(
          reason instanceof Error ? reason.message : 'Erro de conexão inesperado.',
        );
      });

    return () => {
      active = false;
    };
  }, []);

  const statusTitle = {
    checking: 'Verificando Supabase',
    connected: 'Supabase conectado',
    error: 'Não foi possível conectar',
  }[status];

  const statusDetails = {
    checking: 'Consultando o serviço de autenticação.',
    connected: 'O serviço de autenticação respondeu.',
    error,
  }[status];

  return (
    <main className="page-shell">
      <section className="connection-view" aria-labelledby="page-title">
        <p className="eyebrow">ENTREGAS</p>
        <h1 id="page-title">Conexão do sistema</h1>
        <div className="status-panel" role="status" aria-live="polite">
          <span className={`status-indicator status-${status}`} aria-hidden="true" />
          <div>
            <h2>{statusTitle}</h2>
            <p>{statusDetails}</p>
          </div>
        </div>
        <p className="note">
          Esta verificação testa a conexão. O login será configurado na Fase 1.
        </p>
      </section>
    </main>
  );
}