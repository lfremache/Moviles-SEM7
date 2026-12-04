import type { SQLiteDatabase } from 'expo-sqlite';

export type Categoria = 'basura' | 'areas_verdes' | 'agua' | 'otro';

export const CATEGORIAS: { valor: Categoria; etiqueta: string; icono: string }[] = [
  { valor: 'basura',       etiqueta: 'Basura',       icono: '🗑️' },
  { valor: 'areas_verdes', etiqueta: 'Áreas verdes', icono: '🌳' },
  { valor: 'agua',         etiqueta: 'Agua',         icono: '💧' },
  { valor: 'otro',         etiqueta: 'Otro',         icono: '📌' },
];

// Así llega una fila desde SQLite (resuelto es 0 o 1)
type FilaReporte = {
  id: number;
  titulo: string;
  categoria: Categoria;
  barrio: string;
  resuelto: number;
  creado_en: string;
};

export type Reporte = {
  id: number;
  titulo: string;
  categoria: Categoria;
  barrio: string;
  resuelto: boolean;
  creadoEn: string;
};

function filaAReporte(fila: FilaReporte): Reporte {
  return {
    id: fila.id,
    titulo: fila.titulo,
    categoria: fila.categoria,
    barrio: fila.barrio,
    resuelto: fila.resuelto === 1,
    creadoEn: fila.creado_en,
  };
}

export function validarReporte(datos: { titulo: string; categoria: string; barrio: string }): string | null {
  if (datos.titulo.trim().length < 5) return 'El título debe tener al menos 5 caracteres.';
  if (!datos.categoria) return 'Elige una categoría.';
  if (datos.barrio.trim().length === 0) return 'El barrio es obligatorio.';
  return null;
}

export async function obtenerReportes(db: SQLiteDatabase): Promise<Reporte[]> {
  const filas = await db.getAllAsync<FilaReporte>(
    'SELECT * FROM reportes ORDER BY resuelto ASC, id DESC'
  );
  return filas.map(filaAReporte);
}

export async function crearReporte(
  db: SQLiteDatabase,
  datos: { titulo: string; categoria: Categoria; barrio: string }
): Promise<void> {
  await db.runAsync(
    'INSERT INTO reportes (titulo, categoria, barrio, resuelto, creado_en) VALUES (?, ?, ?, 0, ?)',
    datos.titulo.trim(),
    datos.categoria,
    datos.barrio.trim(),
    new Date().toISOString()
  );
}

export async function marcarResuelto(db: SQLiteDatabase, id: number, resuelto: boolean): Promise<void> {
  await db.runAsync('UPDATE reportes SET resuelto = ? WHERE id = ?', resuelto ? 1 : 0, id);
}

export async function eliminarReporte(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM reportes WHERE id = ?', id);
}
