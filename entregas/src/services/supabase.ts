import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let client: SupabaseClient | undefined;

function getConfig() {
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error('Configure EXPO_PUBLIC_SUPABASE_URL e a chave publicável no .env.');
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