import AsyncStorage from '@react-native-async-storage/async-storage';

export type Categoria = 'basura' | 'areas_verdes' | 'agua' | 'otro';

export const CATEGORIAS: { valor: Categoria; etiqueta: string; icono: string }[] = [
  { valor: 'basura',       etiqueta: 'Basura',       icono: '🗑️' },
  { valor: 'areas_verdes', etiqueta: 'Áreas verdes', icono: '🌳' },
  { valor: 'agua',         etiqueta: 'Agua',         icono: '💧' },
  { valor: 'otro',         etiqueta: 'Otro',         icono: '📌' },
];

export type Reporte = {
  id:         number;
  titulo:     string;
  categoria:  Categoria;
  barrio:     string;
  resuelto:   boolean;
  creadoEn:   string;
  usuarioId?: number;
  // v3 — funciones nativas
  foto_uri?:  string | null;
  latitud?:   number | null;
  longitud?:  number | null;
  // v4 — Supabase
  remoto_id?: number | null;
};

const CLAVE_REPORTES = '@ecoreporte/reportes';

export function validarReporte(datos: { titulo: string; categoria: string; barrio: string }): string | null {
  if (datos.titulo.trim().length < 5) return 'El título debe tener al menos 5 caracteres.';
  if (!datos.categoria)               return 'Elige una categoría.';
  if (datos.barrio.trim().length === 0) return 'El barrio es obligatorio.';
  return null;
}

async function leerTodos(): Promise<Reporte[]> {
  const txt = await AsyncStorage.getItem(CLAVE_REPORTES);
  if (!txt) return [];
  try { return JSON.parse(txt); } catch { return []; }
}

async function escribir(lista: Reporte[]): Promise<void> {
  await AsyncStorage.setItem(CLAVE_REPORTES, JSON.stringify(lista));
}

/** Devuelve solo los reportes del usuario (o todos si no hay usuarioId). */
export async function obtenerReportes(usuarioId?: number): Promise<Reporte[]> {
  const todos = await leerTodos();
  const filtrados = usuarioId !== undefined
    ? todos.filter(r => r.usuarioId === usuarioId)
    : todos;
  return filtrados.sort((a, b) => {
    if (a.resuelto !== b.resuelto) return a.resuelto ? 1 : -1;
    return b.id - a.id;
  });
}

export async function obtenerReportePorId(id: number): Promise<Reporte | null> {
  const todos = await leerTodos();
  return todos.find(r => r.id === id) ?? null;
}

export async function obtenerReportesPorCategoria(categoria: Categoria, usuarioId?: number): Promise<Reporte[]> {
  const todos = await obtenerReportes(usuarioId);
  return todos.filter(r => r.categoria === categoria);
}

export async function crearReporte(datos: {
  titulo:     string;
  categoria:  Categoria;
  barrio:     string;
  usuarioId?: number;
  foto_uri?:  string | null;
  latitud?:   number | null;
  longitud?:  number | null;
}): Promise<void> {
  const todos   = await leerTodos();
  const nuevoId = todos.length > 0 ? Math.max(...todos.map(r => r.id)) + 1 : 1;
  const nuevo: Reporte = {
    id:        nuevoId,
    titulo:    datos.titulo.trim(),
    categoria: datos.categoria,
    barrio:    datos.barrio.trim(),
    resuelto:  false,
    creadoEn:  new Date().toISOString(),
    usuarioId: datos.usuarioId,
    foto_uri:  datos.foto_uri ?? null,
    latitud:   datos.latitud  ?? null,
    longitud:  datos.longitud ?? null,
  };
  await escribir([...todos, nuevo]);
}

export async function marcarResuelto(id: number, resuelto: boolean): Promise<void> {
  const todos = await leerTodos();
  await escribir(todos.map(r => r.id === id ? { ...r, resuelto } : r));
}

export async function marcarPublicado(id: number, remotoId: number): Promise<void> {
  const todos = await leerTodos();
  await escribir(todos.map(r => r.id === id ? { ...r, remoto_id: remotoId } : r));
}

/** Solo el dueño puede borrar su reporte. También borra la foto del disco. */
export async function eliminarReporte(id: number, usuarioId?: number): Promise<void> {
  const todos    = await leerTodos();
  const reporte  = todos.find(r => r.id === id);

  // Borrar foto del disco si existe
  if (reporte?.foto_uri) {
    const { borrarFoto } = await import('@/nativo/camara');
    await borrarFoto(reporte.foto_uri);
  }

  await escribir(todos.filter(r => {
    if (r.id !== id) return true;
    if (usuarioId !== undefined && r.usuarioId !== usuarioId) return true;
    return false;
  }));
}
