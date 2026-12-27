import { afterEach, describe, expect, it, vi } from 'vitest';
import { checkSupabaseConnection } from './supabase';

describe('checkSupabaseConnection', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('consulta a saúde do Auth com a chave pública configurada', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'public-test-key');
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    await expect(checkSupabaseConnection()).resolves.toBeUndefined();

    expect(fetchMock).toHaveBeenCalledWith(
      'https://example.supabase.co/auth/v1/health',
      { headers: { apikey: 'public-test-key' } },
    );
  });
});