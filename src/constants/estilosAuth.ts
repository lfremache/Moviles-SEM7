import { StyleSheet } from 'react-native';

import { Colores } from '@/constants/colores';

export const estilosAuth = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: Colores.fondo },
  scroll: { flex: 1 },
  contenedor: { padding: 24, gap: 16, paddingTop: 60 },
  titulo: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colores.primario,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitulo: {
    fontSize: 15,
    color: Colores.textoSuave,
    textAlign: 'center',
    marginBottom: 8,
  },
  boton: {
    backgroundColor: Colores.primario,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  botonTexto: { color: '#FFF', fontWeight: '700', fontSize: 16 },
  enlace: { alignItems: 'center', marginTop: 8 },
  enlaceTexto: { color: Colores.acento, fontSize: 14 },
  error: {
    backgroundColor: '#FEE2E2',
    borderRadius: 8,
    padding: 10,
    color: Colores.error,
    fontSize: 14,
    textAlign: 'center',
  },
  exito: {
    backgroundColor: '#DCFCE7',
    borderRadius: 8,
    padding: 10,
    color: Colores.exito,
    fontSize: 14,
    textAlign: 'center',
  },
});
