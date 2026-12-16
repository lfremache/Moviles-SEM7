import type { Categoria, Reporte } from '@/db/reportes';
import { mensajeDeError, obtenerSupabase, supabaseConfigurado } from '@/servicios/supabase';

const TABLA             = 'reportes_publicos';
const TIEMPO_LIMITE_MS  = 8000;

// Así es una fila de la tabla reportes_publicos en Supabase
export type ReportePublico = {
  id:        number;
  titulo:    string;
  categoria: Categoria;
  barrio:    string;
  latitud:   number;
  longitud:  number;
  resuelto:  boolean;
  creado_en: string;
};

/** El reporte tiene latitud y longitud — necesarias para publicar en el mapa. */
function tieneUbicacion(r: Reporte): r is Reporte & { latitud: number; longitud: number } {
  return r.latitud != null && r.longitud != null;
}

/**
 * Publica un reporte local en Supabase.
 * Lanza un error si no hay conexión o falla la validación RLS.
 */
export async function publicarReporte(reporte: Reporte): Promise<number> {
  if (!supabaseConfigurado()) throw new Error('Falta configurar Supabase: revisa el archivo .env');
  if (!tieneUbicacion(reporte)) throw new Error('El reporte necesita ubicación GPS para publicarse.');

  const sb = obtenerSupabase();

  const controlTiempo = new AbortController();
  const temporizador  = setTimeout(() => controlTiempo.abort(), TIEMPO_LIMITE_MS);

  try {
    const { data, error } = await sb
      .from(TABLA)
      .insert({
        titulo:    reporte.titulo,
        categoria: reporte.categoria,
        barrio:    reporte.barrio,
        latitud:   reporte.latitud,
        longitud:  reporte.longitud,
        resuelto:  false,
      })
      .select('id')
      .single();

    if (error) throw new Error(error.message);
    return (data as { id: number }).id;
  } finally {
    clearTimeout(temporizador);
  }
}

/** Lista los reportes públicos de la comunidad desde Supabase. */
export async function listarReportesPublicos(): Promise<ReportePublico[]> {
  if (!supabaseConfigurado()) return [];

  const sb = obtenerSupabase();

  const controlTiempo = new AbortController();
  const temporizador  = setTimeout(() => controlTiempo.abort(), TIEMPO_LIMITE_MS);

  try {
    const { data, error } = await sb
      .from(TABLA)
      .select('*')
      .order('creado_en', { ascending: false })
      .limit(200);

    if (error) throw new Error(error.message);
    return (data ?? []) as ReportePublico[];
  } finally {
    clearTimeout(temporizador);
  }
}
