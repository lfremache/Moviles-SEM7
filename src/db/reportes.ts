import AsyncStorage from '@react-native-async-storage/async-storage';

export type Categoria = 'basura' | 'areas_verdes' | 'agua' | 'otro';

export const CATEGORIAS: { valor: Categoria; etiqueta: string; icono: string }[] = [
  { valor: 'basura',       etiqueta: 'Basura',       icono: '🗑️' },
  { valor: 'areas_verdes', etiqueta: 'Áreas verdes', icono: '🌳' },
  { valor: 'agua',         etiqueta: 'Agua',         icono: '💧' },
  { valor: 'otro',         etiqueta: 'Otro',         icono: '📌' },
];

export type Reporte = {
  id: number;
  titulo: string;
  categoria: Categoria;
  barrio: string;
  resuelto: boolean;
  creadoEn: string;
};

const CLAVE_REPORTES = '@ecoreporte/reportes';

export function validarReporte(datos: { titulo: string; categoria: string; barrio: string }): string | null {
  if (datos.titulo.trim().length < 5) return 'El título debe tener al menos 5 caracteres.';
  if (!datos.categoria) return 'Elige una categoría.';
  if (datos.barrio.trim().length === 0) return 'El barrio es obligatorio.';
  return null;
}

async function leerReportes(): Promise<Reporte[]> {
  const texto = await AsyncStorage.getItem(CLAVE_REPORTES);
  if (!texto) return [];
  try { return JSON.parse(texto); } catch { return []; }
}

async function escribirReportes(reportes: Reporte[]): Promise<void> {
  await AsyncStorage.setItem(CLAVE_REPORTES, JSON.stringify(reportes));
}

export async function obtenerReportes(): Promise<Reporte[]> {
  const todos = await leerReportes();
  // pendientes primero, más recientes primero dentro de cada grupo
  return todos.sort((a, b) => {
    if (a.resuelto !== b.resuelto) return a.resuelto ? 1 : -1;
    return b.id - a.id;
  });
}

export async function crearReporte(datos: { titulo: string; categoria: Categoria; barrio: string }): Promise<void> {
  const todos = await leerReportes();
  const nuevoId = todos.length > 0 ? Math.max(...todos.map(r => r.id)) + 1 : 1;
  const nuevo: Reporte = {
    id: nuevoId,
    titulo: datos.titulo.trim(),
    categoria: datos.categoria,
    barrio: datos.barrio.trim(),
    resuelto: false,
    creadoEn: new Date().toISOString(),
  };
  await escribirReportes([...todos, nuevo]);
}

export async function marcarResuelto(id: number, resuelto: boolean): Promise<void> {
  const todos = await leerReportes();
  await escribirReportes(todos.map(r => r.id === id ? { ...r, resuelto } : r));
}

export async function eliminarReporte(id: number): Promise<void> {
  const todos = await leerReportes();
  await escribirReportes(todos.filter(r => r.id !== id));
}

export async function obtenerReportePorId(id: number): Promise<Reporte | null> {
  const todos = await leerReportes();
  return todos.find(r => r.id === id) ?? null;
}

export async function obtenerReportesPorCategoria(categoria: Categoria): Promise<Reporte[]> {
  const todos = await leerReportes();
  return todos
    .filter(r => r.categoria === categoria)
    .sort((a, b) => {
      if (a.resuelto !== b.resuelto) return a.resuelto ? 1 : -1;
      return b.id - a.id;
    });
}
