import { router } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import Campo from '@/components/Campo';
import { Colores } from '@/constants/colores';
import { estilosAuth } from '@/constants/estilosAuth';
import { useSesion } from '@/context/SesionContext';
import { verificarRequisitos } from '@/seguridad/validacion';

export default function RegistroScreen() {
  const { registrar } = useSesion();
  const [nombre,       setNombre]       = useState('');
  const [correo,       setCorreo]       = useState('');
  const [barrio,       setBarrio]       = useState('');
  const [contrasena,   setContrasena]   = useState('');
  const [confirmacion, setConfirmacion] = useState('');
  const [error,        setError]        = useState<string | null>(null);
  const [cargando,     setCargando]     = useState(false);

  const req = verificarRequisitos(contrasena);

  async function handleRegistro() {
    setError(null);
    setCargando(true);
    try {
      await registrar({ nombre, correo, barrio, contrasena, confirmacion });
    } catch (e: any) {
      setError(e.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <KeyboardAvoidingView style={estilosAuth.fondo} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={estilosAuth.contenedor} keyboardShouldPersistTaps="handled">
        <Text style={estilosAuth.titulo}>🌿 Crear cuenta</Text>

        <Campo etiqueta="Nombre" value={nombre} onChangeText={setNombre} placeholder="Tu nombre completo" autoCapitalize="words" />
        <Campo etiqueta="Correo" value={correo} onChangeText={setCorreo} placeholder="correo@ejemplo.com" keyboardType="email-address" />
        <Campo etiqueta="Barrio" value={barrio} onChangeText={setBarrio} placeholder="Tu barrio en Cuenca" autoCapitalize="words" />
        <Campo etiqueta="Contraseña" value={contrasena} onChangeText={setContrasena} placeholder="Mín. 8 caracteres" esContrasena />

        {/* Requisitos en vivo */}
        <View style={styles.requisitos}>
          <Requisito ok={req.longitud}  texto="Al menos 8 caracteres" />
          <Requisito ok={req.mayuscula} texto="Al menos una mayúscula" />
          <Requisito ok={req.numero}    texto="Al menos un número" />
        </View>

        <Campo etiqueta="Confirmar contraseña" value={confirmacion} onChangeText={setConfirmacion} placeholder="Repite la contraseña" esContrasena />

        {error ? <Text style={estilosAuth.error}>{error}</Text> : null}

        <TouchableOpacity
          style={[estilosAuth.boton, cargando && { opacity: 0.6 }]}
          onPress={handleRegistro}
          disabled={cargando}
        >
          <Text style={estilosAuth.botonTexto}>{cargando ? 'Creando cuenta…' : 'Registrarse'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={estilosAuth.enlace} onPress={() => router.back()}>
          <Text style={estilosAuth.enlaceTexto}>¿Ya tienes cuenta? Inicia sesión</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Requisito({ ok, texto }: { ok: boolean; texto: string }) {
  return (
    <Text style={[styles.req, ok ? styles.reqOk : styles.reqPendiente]}>
      {ok ? '✓' : '○'} {texto}
    </Text>
  );
}

const styles = StyleSheet.create({
  requisitos: { gap: 4, paddingLeft: 4 },
  req:         { fontSize: 13 },
  reqOk:       { color: Colores.exito },
  reqPendiente:{ color: Colores.textoSuave },
});
