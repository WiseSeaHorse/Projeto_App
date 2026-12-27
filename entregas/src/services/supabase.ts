import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let client: SupabaseClient | undefined;

function getConfig() {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error('Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no .env.');
  }

  return { url: url.replace(/\/+$/, ''), key };
}

export function getSupabaseClient() {
  if (!client) {
    const { url, key } = getConfig();
    client = createClient(url, key);
  }

  return client;
}

export async function checkSupabaseConnection() {
  const { url, key } = getConfig();
  getSupabaseClient();

  const response = await fetch(`${url}/auth/v1/health`, {
    headers: { apikey: key },
  });

  if (!response.ok) {
    throw new Error(`Supabase respondeu com HTTP ${response.status}.`);
  }
}