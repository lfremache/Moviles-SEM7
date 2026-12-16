import { ActivityIndicator, Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { Colores } from '@/constants/colores';
import type { Reporte } from '@/db/reportes';
import { CATEGORIAS } from '@/db/reportes';
import { formatoCoordenadas } from '@/nativo/ubicacion';

type Props = {
  reporte:          Reporte;
  onToggle:         (id: number, resuelto: boolean) => void;
  onEliminar:       (id: number) => void;
  onPublicar:       (reporte: Reporte) => void;
  publicando:       boolean;
  onPress?:         () => void;
};

export default function ReporteItem({ reporte, onToggle, onEliminar, onPublicar, publicando, onPress }: Props) {
  const cat            = CATEGORIAS.find(c => c.valor === reporte.categoria);
  const icono          = cat?.icono ?? '📌';
  const tieneFoto      = !!reporte.foto_uri;
  const tieneUbicacion = reporte.latitud != null && reporte.longitud != null;
  const publicado      = reporte.remoto_id != null;

  function confirmarEliminar() {
    Alert.alert('Eliminar reporte', '¿Seguro que deseas eliminar este reporte?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: () => onEliminar(reporte.id) },
    ]);
  }

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={styles.contenedor}>
      <View style={[styles.tarjeta, reporte.resuelto && styles.resuelta]}>
        {/* Miniatura de foto */}
        {tieneFoto && (
          <Image source={{ uri: reporte.foto_uri! }} style={styles.miniatura} resizeMode="cover" />
        )}

        <View style={styles.fila}>
          <Text style={styles.icono}>{icono}</Text>

          <View style={styles.contenido}>
            <Text style={[styles.titulo, reporte.resuelto && styles.tachado]}>
              {reporte.titulo}
            </Text>
            <Text style={styles.meta}>
              {cat?.etiqueta ?? reporte.categoria} · {reporte.barrio}
            </Text>
            {tieneUbicacion && (
              <Text style={styles.coords}>
                📍 {formatoCoordenadas(reporte.latitud!, reporte.longitud!)}
              </Text>
            )}
            {publicado && (
              <Text style={styles.publicado}>☁️ Publicado en la comunidad</Text>
            )}
          </View>

          <View style={styles.botones}>
            {/* Botón publicar — solo si tiene ubicación y no está publicado */}
            {tieneUbicacion && !publicado && (
              <TouchableOpacity
                style={[styles.boton, { backgroundColor: Colores.acento }]}
                onPress={() => onPublicar(reporte)}
                disabled={publicando}
              >
                {publicando
                  ? <ActivityIndicator size="small" color={Colores.primario} />
                  : <Text style={[styles.botonTexto, { color: Colores.primario }]}>☁️</Text>
                }
              </TouchableOpacity>
            )}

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
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  contenedor: { marginHorizontal: 16, marginBottom: 10 },
  tarjeta: {
    backgroundColor: Colores.tarjeta,
    borderRadius:    12,
    borderWidth:     1,
    borderColor:     Colores.borde,
    overflow:        'hidden',
  },
  resuelta:  { opacity: 0.6 },
  miniatura: { width: '100%', height: 140 },
  fila:      { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 10 },
  icono:     { fontSize: 26 },
  contenido: { flex: 1, gap: 2 },
  titulo:    { fontSize: 15, fontWeight: '600', color: Colores.texto },
  tachado:   { textDecorationLine: 'line-through', color: Colores.textoSuave },
  meta:      { fontSize: 12, color: Colores.textoSuave },
  coords:    { fontSize: 11, color: Colores.acento, marginTop: 2 },
  publicado: { fontSize: 11, color: Colores.exito, marginTop: 2 },
  botones:   { flexDirection: 'row', gap: 6 },
  boton: {
    width:          32,
    height:         32,
    borderRadius:   8,
    justifyContent: 'center',
    alignItems:     'center',
  },
  botonTexto: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
});
