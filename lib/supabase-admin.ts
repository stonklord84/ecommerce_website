import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Server-only client with the service_role (secret) key: it bypasses row level security,
// so use it only for the orders table, never for anything a visitor can influence directly.
// Created on first use so pages that never touch orders don't need the key.
let client: SupabaseClient | undefined;

export function supabaseAdmin() {
  if (!url || !key) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Add them to .env (see .env.example).");
  }
  client ??= createClient(url, key, { auth: { persistSession: false } });
  return client;
}
