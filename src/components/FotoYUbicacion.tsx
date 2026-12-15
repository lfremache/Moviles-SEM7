import { useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colores } from '@/constants/colores';
import { elegirDeGaleria, tomarFoto, type ResultadoFoto } from '@/nativo/camara';
import { formatoCoordenadas, obtenerUbicacion, type Ubicacion } from '@/nativo/ubicacion';

type Props = {
  fotoUri:      string | null;
  onFoto:       (uri: string | null) => void;
  ubicacion:    Ubicacion | null;
  onUbicacion:  (u: Ubicacion | null) => void;
  onError:      (mensaje: string) => void;
};

/** Botones para adjuntar foto (cámara o galería) y ubicación GPS a un reporte. */
export function FotoYUbicacion({ fotoUri, onFoto, ubicacion, onUbicacion, onError }: Props) {
  const [buscandoGps, setBuscandoGps] = useState(false);

  async function usarFoto(accion: () => Promise<ResultadoFoto>) {
    const resultado = await accion();
    if (resultado === null) return; // usuario canceló
    if ('error' in resultado) { onError(resultado.error); return; }
    onFoto(resultado.uri);
  }

  async function usarGps() {
    setBuscandoGps(true);
    const resultado = await obtenerUbicacion();
    setBuscandoGps(false);
    if ('error' in resultado) { onError(resultado.error); return; }
    onUbicacion(resultado.ubicacion);
    // Si el barrio viene del GPS y el campo estaba vacío, lo precargamos
    if (resultado.ubicacion.barrio) onError(''); // limpia errores anteriores
  }

  return (
    <View style={styles.contenedor}>
      {/* Foto */}
      <View style={styles.fila}>
        <Pressable style={styles.boton} onPress={() => usarFoto(tomarFoto)}>
          <Text style={styles.botonTexto}>📷 Cámara</Text>
        </Pressable>
        <Pressable style={styles.boton} onPress={() => usarFoto(elegirDeGaleria)}>
          <Text style={styles.botonTexto}>🖼️ Galería</Text>
        </Pressable>
        {fotoUri && (
          <Pressable style={styles.botonEliminar} onPress={() => onFoto(null)}>
            <Text style={styles.botonTexto}>✕</Text>
          </Pressable>
        )}
      </View>

      {/* Vista previa de la foto */}
      {fotoUri && (
        <Image source={{ uri: fotoUri }} style={styles.preview} resizeMode="cover" />
      )}

      {/* GPS */}
      <Pressable style={[styles.boton, styles.botonGps]} onPress={usarGps} disabled={buscandoGps}>
        {buscandoGps
          ? <ActivityIndicator color={Colores.primario} size="small" />
          : <Text style={styles.botonTexto}>📍 Obtener ubicación GPS</Text>
        }
      </Pressable>

      {/* Coordenadas */}
      {ubicacion && (
        <View style={styles.coordenadas}>
          <Text style={styles.coordenadasTexto}>
            📌 {formatoCoordenadas(ubicacion.latitud, ubicacion.longitud)}
            {ubicacion.barrio ? `  ·  ${ubicacion.barrio}` : ''}
          </Text>
          <Pressable onPress={() => onUbicacion(null)}>
            <Text style={styles.limpiar}>✕</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { gap: 8 },
  fila:       { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  boton: {
    paddingHorizontal: 14,
    paddingVertical:   8,
    borderRadius:      20,
    borderWidth:       1,
    borderColor:       Colores.borde,
    backgroundColor:   Colores.fondo,
  },
  botonEliminar: {
    paddingHorizontal: 10,
    paddingVertical:   8,
    borderRadius:      20,
    borderWidth:       1,
    borderColor:       Colores.error,
    backgroundColor:   Colores.fondo,
  },
  botonGps: { alignSelf: 'flex-start' },
  botonTexto: { fontSize: 13, color: Colores.texto },
  preview: {
    width:        '100%',
    height:       180,
    borderRadius: 10,
    borderWidth:  1,
    borderColor:  Colores.borde,
  },
  coordenadas: {
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'space-between',
    backgroundColor: Colores.tarjeta,
    borderRadius:   8,
    padding:        10,
    borderWidth:    1,
    borderColor:    Colores.borde,
  },
  coordenadasTexto: { fontSize: 12, color: Colores.textoSuave, flex: 1 },
  limpiar:          { fontSize: 14, color: Colores.error, paddingLeft: 8 },
});
