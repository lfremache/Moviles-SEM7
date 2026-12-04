import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { Colores } from '@/constants/colores';
import {
  PERFIL_VACIO,
  type Perfil,
  borrarPerfil,
  guardarPerfil,
  obtenerPerfil,
  validarPerfil,
} from '@/storage/perfil';

export default function PerfilScreen() {
  const [perfil, setPerfil] = useState<Perfil>(PERFIL_VACIO);
  const [error, setError] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    const guardado = await obtenerPerfil();
    setPerfil(guardado);
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function guardar() {
    setError(null);
    setMensaje(null);
    const err = validarPerfil(perfil);
    if (err) { setError(err); return; }
    await guardarPerfil(perfil);
    setMensaje(`Perfil guardado en el teléfono 👋 ¡Hola, ${perfil.nombre}!`);
  }

  function confirmarBorrar() {
    Alert.alert(
      'Borrar perfil',
      '¿Seguro que deseas borrar tu perfil?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Borrar',
          style: 'destructive',
          onPress: async () => {
            await borrarPerfil();
            setPerfil(PERFIL_VACIO);
            setMensaje(null);
            setError(null);
          },
        },
      ]
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.fondo}
        contentContainerStyle={styles.contenedor}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.titulo}>Mi Perfil</Text>

        <Text style={styles.etiqueta}>Nombre</Text>
        <TextInput
          style={styles.input}
          value={perfil.nombre}
          onChangeText={(v) => setPerfil((p) => ({ ...p, nombre: v }))}
          placeholder="Tu nombre completo"
          placeholderTextColor={Colores.textoSuave}
        />

        <Text style={styles.etiqueta}>Barrio</Text>
        <TextInput
          style={styles.input}
          value={perfil.barrio}
          onChangeText={(v) => setPerfil((p) => ({ ...p, barrio: v }))}
          placeholder="Tu barrio en Cuenca"
          placeholderTextColor={Colores.textoSuave}
        />

        <Text style={styles.etiqueta}>Correo</Text>
        <TextInput
          style={styles.input}
          value={perfil.correo}
          onChangeText={(v) => setPerfil((p) => ({ ...p, correo: v }))}
          placeholder="correo@ejemplo.com"
          placeholderTextColor={Colores.textoSuave}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        {error && <Text style={styles.error}>{error}</Text>}
        {mensaje && <Text style={styles.exito}>{mensaje}</Text>}

        <TouchableOpacity style={styles.botonGuardar} onPress={guardar}>
          <Text style={styles.botonTexto}>Guardar perfil</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.botonBorrar} onPress={confirmarBorrar}>
          <Text style={[styles.botonTexto, { color: Colores.error }]}>Borrar perfil</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  fondo: { flex: 1, backgroundColor: Colores.fondo },
  contenedor: {
    padding: 20,
    gap: 8,
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colores.primario,
    marginBottom: 12,
  },
  etiqueta: {
    fontSize: 13,
    fontWeight: '600',
    color: Colores.textoSuave,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 8,
  },
  input: {
    backgroundColor: Colores.tarjeta,
    borderWidth: 1,
    borderColor: Colores.borde,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: Colores.texto,
  },
  error: {
    color: Colores.error,
    marginTop: 4,
    fontSize: 14,
  },
  exito: {
    color: Colores.exito,
    marginTop: 4,
    fontSize: 14,
  },
  botonGuardar: {
    backgroundColor: Colores.primario,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  botonBorrar: {
    backgroundColor: Colores.tarjeta,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colores.error,
    padding: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  botonTexto: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
