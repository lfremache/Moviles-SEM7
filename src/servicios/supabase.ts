// Completa la clase URL en Android/iOS (supabase-js la usa para armar las peticiones)
import 'react-native-url-polyfill/auto';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Se leen del archivo .env (Expo solo expone las variables que empiezan con EXPO_PUBLIC_)
const URL_SUPABASE   = process.env.EXPO_PUBLIC_SUPABASE_URL          ?? '';
const CLAVE_PUBLICA  = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '';

let cliente: SupabaseClient | null = null;

/** true si el .env tiene la URL y la clave pública. */
export function supabaseConfigurado(): boolean {
  return URL_SUPABASE.startsWith('https://') && CLAVE_PUBLICA.length > 0;
}

/**
 * Devuelve el cliente de Supabase (se crea una sola vez).
 * Usamos la clave PUBLICABLE: va dentro de la app y cualquiera puede verla,
 * pero las políticas RLS de la tabla la protegen.
 * NUNCA uses la clave secreta (sb_secret_ o service_role) en la app.
 */
export function obtenerSupabase(): SupabaseClient {
  if (!supabaseConfigurado()) throw new Error('Falta configurar Supabase: revisa el archivo .env');
  if (!cliente) cliente = createClient(URL_SUPABASE, CLAVE_PUBLICA);
  return cliente;
}

export function mensajeDeError(error: unknown): string {
  if (error instanceof Error) return error.message;
  return 'Error desconocido';
}
