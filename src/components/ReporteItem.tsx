import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Colores } from '@/constants/colores';
import type { Reporte } from '@/db/reportes';
import { CATEGORIAS } from '@/db/reportes';

type Props = {
  reporte: Reporte;
  onToggle: (id: number, resuelto: boolean) => void;
  onEliminar: (id: number) => void;
  onPress?: () => void;
};

export default function ReporteItem({ reporte, onToggle, onEliminar, onPress }: Props) {
  const cat = CATEGORIAS.find((c) => c.valor === reporte.categoria);
  const icono = cat?.icono ?? '📌';

  function confirmarEliminar() {
    Alert.alert(
      'Eliminar reporte',
      '¿Seguro que deseas eliminar este reporte?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: () => onEliminar(reporte.id) },
      ]
    );
  }

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85}>
      <View style={[styles.tarjeta, reporte.resuelto && styles.resuelta]}>
      <Text style={styles.icono}>{icono}</Text>

      <View style={styles.contenido}>
        <Text style={[styles.titulo, reporte.resuelto && styles.tachado]}>
          {reporte.titulo}
        </Text>
        <Text style={styles.meta}>
          {cat?.etiqueta ?? reporte.categoria} · {reporte.barrio}
        </Text>
      </View>

      <View style={styles.botones}>
        <TouchableOpacity
          style={[styles.boton, { backgroundColor: reporte.resuelto ? Colores.textoSuave : Colores.exito }]}
          onPress={() => onToggle(reporte.id, !reporte.resuelto)}
        >
          <Text style={styles.botonTexto}>✓</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.boton, { backgroundColor: Colores.error }]}
          onPress={confirmarEliminar}
        >
          <Text style={styles.botonTexto}>✕</Text>
        </TouchableOpacity>
      </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colores.tarjeta,
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colores.borde,
    gap: 10,
  },
  resuelta: {
    opacity: 0.6,
  },
  icono: {
    fontSize: 28,
  },
  contenido: {
    flex: 1,
    gap: 2,
  },
  titulo: {
    fontSize: 15,
    fontWeight: '600',
    color: Colores.texto,
  },
  tachado: {
    textDecorationLine: 'line-through',
    color: Colores.textoSuave,
  },
  meta: {
    fontSize: 12,
    color: Colores.textoSuave,
  },
  botones: {
    flexDirection: 'row',
    gap: 6,
  },
  boton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  botonTexto: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
});
