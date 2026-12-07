import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { Colores } from '@/constants/colores';
import { CATEGORIAS, type Reporte, marcarResuelto, obtenerReportePorId } from '@/db/reportes';

export default function DetalleReporteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [reporte, setReporte] = useState<Reporte | null>(null);
  const [cargando, setCargando] = useState(true);

  async function cargar() {
    if (!id) return;
    const r = await obtenerReportePorId(Number(id));
    setReporte(r);
    setCargando(false);
  }

  useEffect(() => {
    cargar();
  }, [id]);

  async function handleToggle() {
    if (!reporte) return;
    await marcarResuelto(reporte.id, !reporte.resuelto);
    await cargar();
  }

  if (cargando) {
    return (
      <View style={styles.centrado}>
        <ActivityIndicator color={Colores.primario} size="large" />
      </View>
    );
  }

  if (!reporte) {
    return (
      <View style={styles.centrado}>
        <Text style={styles.noEncontrado}>Reporte no encontrado.</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.botonVolver}>
          <Text style={styles.botonTexto}>Volver</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const cat = CATEGORIAS.find(c => c.valor === reporte.categoria);
  const fecha = new Date(reporte.creadoEn).toLocaleDateString('es-EC', {
    year: 'numeric', month: 'long', day: 'numeric',
  });

  return (
    <ScrollView style={styles.fondo} contentContainerStyle={styles.contenedor}>
      {/* Icono y estado */}
      <View style={styles.encabezado}>
        <Text style={styles.icono}>{cat?.icono ?? '📌'}</Text>
        <View style={[styles.badge, reporte.resuelto ? styles.badgeResuelto : styles.badgePendiente]}>
          <Text style={styles.badgeTexto}>
            {reporte.resuelto ? '✓ Resuelto' : '⏳ Pendiente'}
          </Text>
        </View>
      </View>

      {/* Título */}
      <Text style={[styles.titulo, reporte.resuelto && styles.tachado]}>
        {reporte.titulo}
      </Text>

      {/* Detalles */}
      <View style={styles.tarjeta}>
        <Fila label="Categoría" valor={cat?.etiqueta ?? reporte.categoria} />
        <Fila label="Barrio" valor={reporte.barrio} />
        <Fila label="Fecha" valor={fecha} />
        <Fila label="ID" valor={String(reporte.id)} />
      </View>

      {/* Botones */}
      <TouchableOpacity
        style={[styles.boton, reporte.resuelto ? styles.botonDeshacer : styles.botonResolver]}
        onPress={handleToggle}
      >
        <Text style={styles.botonTexto}>
          {reporte.resuelto ? 'Marcar como pendiente' : 'Marcar como resuelto ✓'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.botonVolver} onPress={() => router.back()}>
        <Text style={[styles.botonTexto, { color: Colores.primario }]}>← Volver</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function Fila({ label, valor }: { label: string; valor: string }) {
  return (
    <View style={styles.fila}>
      <Text style={styles.filaLabel}>{label}</Text>
      <Text style={styles.filaValor}>{valor}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: Colores.fondo },
  contenedor: { padding: 20, gap: 16 },
  centrado: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 },
  encabezado: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  icono: { fontSize: 48 },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgePendiente: { backgroundColor: '#FEF3C7' },
  badgeResuelto: { backgroundColor: '#DCFCE7' },
  badgeTexto: { fontSize: 13, fontWeight: '600' },
  titulo: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colores.texto,
  },
  tachado: {
    textDecorationLine: 'line-through',
    color: Colores.textoSuave,
  },
  tarjeta: {
    backgroundColor: Colores.tarjeta,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colores.borde,
    overflow: 'hidden',
  },
  fila: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colores.borde,
  },
  filaLabel: { fontSize: 14, color: Colores.textoSuave, fontWeight: '600' },
  filaValor: { fontSize: 14, color: Colores.texto, flex: 1, textAlign: 'right' },
  noEncontrado: { fontSize: 16, color: Colores.textoSuave },
  boton: {
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  botonResolver: { backgroundColor: Colores.exito },
  botonDeshacer: { backgroundColor: Colores.textoSuave },
  botonVolver: {
    backgroundColor: Colores.tarjeta,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colores.borde,
    padding: 14,
    alignItems: 'center',
  },
  botonTexto: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
});
