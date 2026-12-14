import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
} from 'react-native';

import Campo from '@/components/Campo';
import { Colores } from '@/constants/colores';
import { useSesion } from '@/context/SesionContext';
import {
  PERFIL_VACIO,
  type Perfil,
  borrarPerfil,
  guardarPerfil,
  obtenerPerfil,
  validarPerfil,
} from '@/storage/perfil';

export default function PerfilScreen() {
  const { usuario, cerrarSesion } = useSesion();
  const [perfil,  setPerfil]  = useState<Perfil>(PERFIL_VACIO);
  const [error,   setError]   = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    const guardado = await obtenerPerfil();
    setPerfil(guardado);
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  async function guardar() {
    setError(null); setMensaje(null);
    const err = validarPerfil(perfil);
    if (err) { setError(err); return; }
    await guardarPerfil(perfil);
    setMensaje(`Perfil guardado en el teléfono 👋 ¡Hola, ${perfil.nombre}!`);
  }

  function confirmarBorrar() {
    Alert.alert('Borrar perfil', '¿Seguro?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Borrar', style: 'destructive', onPress: async () => {
        await borrarPerfil(); setPerfil(PERFIL_VACIO); setMensaje(null); setError(null);
      }},
    ]);
  }

  function confirmarCerrarSesion() {
    Alert.alert('Cerrar sesión', '¿Seguro que quieres salir?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Cerrar sesión', style: 'destructive', onPress: cerrarSesion },
    ]);
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.fondo} contentContainerStyle={styles.contenedor} keyboardShouldPersistTaps="handled">
        {usuario && (
          <Text style={styles.saludo}>👋 Hola, {usuario.nombre}</Text>
        )}

        <Text style={styles.titulo}>Mi Perfil</Text>

        <Campo etiqueta="Nombre" value={perfil.nombre} onChangeText={v => setPerfil(p => ({ ...p, nombre: v }))} placeholder="Tu nombre completo" autoCapitalize="words" />
        <Campo etiqueta="Barrio" value={perfil.barrio} onChangeText={v => setPerfil(p => ({ ...p, barrio: v }))} placeholder="Tu barrio en Cuenca" autoCapitalize="words" />
        <Campo etiqueta="Correo" value={perfil.correo} onChangeText={v => setPerfil(p => ({ ...p, correo: v }))} placeholder="correo@ejemplo.com" keyboardType="email-address" />

        {error   && <Text style={styles.error}>{error}</Text>}
        {mensaje && <Text style={styles.exito}>{mensaje}</Text>}

        <TouchableOpacity style={styles.botonGuardar} onPress={guardar}>
          <Text style={styles.botonTexto}>Guardar perfil</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.botonBorrar} onPress={confirmarBorrar}>
          <Text style={[styles.botonTexto, { color: Colores.error }]}>Borrar perfil</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.botonSalir} onPress={confirmarCerrarSesion}>
          <Text style={styles.botonTexto}>Cerrar sesión</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex:          { flex: 1 },
  fondo:         { flex: 1, backgroundColor: Colores.fondo },
  contenedor:    { padding: 20, gap: 12 },
  saludo:        { fontSize: 16, color: Colores.textoSuave, textAlign: 'center' },
  titulo:        { fontSize: 24, fontWeight: 'bold', color: Colores.primario, marginBottom: 4 },
  error:         { color: Colores.error, fontSize: 14 },
  exito:         { color: Colores.exito, fontSize: 14 },
  botonGuardar:  { backgroundColor: Colores.primario, borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 8 },
  botonBorrar:   { backgroundColor: Colores.tarjeta, borderRadius: 12, borderWidth: 1, borderColor: Colores.error, padding: 14, alignItems: 'center' },
  botonSalir:    { backgroundColor: Colores.error, borderRadius: 12, padding: 14, alignItems: 'center' },
  botonTexto:    { color: '#FFF', fontSize: 16, fontWeight: '600' },
});
