import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

import {
  crearSesion,
  eliminarSesion,
  registrarUsuario,
  usuarioDeSesion,
  verificarCredenciales,
  type Usuario,
} from '@/db/usuarios';
import { type DatosRegistro } from '@/seguridad/validacion';
import { guardarPerfil } from '@/storage/perfil';
import { borrarToken, guardarToken, leerToken } from '@/storage/sesion';

const MAX_INTENTOS      = 3;
const SEGUNDOS_BLOQUEO  = 30;

type ValorSesion = {
  usuario:    Usuario | null;
  cargando:   boolean;
  intentos:   number;
  bloqueadoHasta: number | null;
  iniciarSesion:  (correo: string, contrasena: string) => Promise<void>;
  registrar:      (datos: DatosRegistro) => Promise<void>;
  cerrarSesion:   () => Promise<void>;
};

const SesionContext = createContext<ValorSesion | null>(null);

export function SesionProvider({ children }: { children: ReactNode }) {
  const [usuario,         setUsuario]         = useState<Usuario | null>(null);
  const [cargando,        setCargando]         = useState(true);
  const [intentos,        setIntentos]         = useState(0);
  const [bloqueadoHasta,  setBloqueadoHasta]   = useState<number | null>(null);
  const [tokenActual,     setTokenActual]      = useState<string | null>(null);

  // Al arrancar, intenta restaurar la sesión desde el token guardado
  useEffect(() => {
    (async () => {
      const token = await leerToken();
      if (token) {
        const u = await usuarioDeSesion(token);
        if (u) { setUsuario(u); setTokenActual(token); }
        else   await borrarToken();
      }
      setCargando(false);
    })();
  }, []);

  const iniciarSesion = useCallback(async (correo: string, contrasena: string) => {
    // Comprobar bloqueo
    if (bloqueadoHasta && Date.now() < bloqueadoHasta)
      throw new Error(`Demasiados intentos. Espera ${Math.ceil((bloqueadoHasta - Date.now()) / 1000)} s.`);

    const u     = await verificarCredenciales(correo, contrasena); // lanza si falla
    const token = await crearSesion(u.id);
    await guardarToken(token);
    setUsuario(u);
    setTokenActual(token);
    setIntentos(0);
    setBloqueadoHasta(null);
  }, [bloqueadoHasta]);

  // Envuelve para contar intentos fallidos
  const iniciarSesionConBloqueo = useCallback(async (correo: string, contrasena: string) => {
    try {
      await iniciarSesion(correo, contrasena);
    } catch (e) {
      const nuevos = intentos + 1;
      setIntentos(nuevos);
      if (nuevos >= MAX_INTENTOS) {
        setBloqueadoHasta(Date.now() + SEGUNDOS_BLOQUEO * 1000);
        setIntentos(0);
        throw new Error(`Demasiados intentos. Espera ${SEGUNDOS_BLOQUEO} s.`);
      }
      throw e;
    }
  }, [intentos, iniciarSesion]);

  const registrar = useCallback(async (datos: DatosRegistro) => {
    const u     = await registrarUsuario(datos);
    // Guarda el perfil en AsyncStorage para que la pantalla de reportes lo precargue
    await guardarPerfil({ nombre: u.nombre, correo: u.correo, barrio: datos.barrio });
    const token = await crearSesion(u.id);
    await guardarToken(token);
    setUsuario(u);
    setTokenActual(token);
  }, []);

  const cerrarSesion = useCallback(async () => {
    if (tokenActual) await eliminarSesion(tokenActual);
    await borrarToken();
    setUsuario(null);
    setTokenActual(null);
  }, [tokenActual]);

  return (
    <SesionContext.Provider value={{
      usuario,
      cargando,
      intentos,
      bloqueadoHasta,
      iniciarSesion: iniciarSesionConBloqueo,
      registrar,
      cerrarSesion,
    }}>
      {children}
    </SesionContext.Provider>
  );
}

export function useSesion(): ValorSesion {
  const ctx = useContext(SesionContext);
  if (!ctx) throw new Error('useSesion debe usarse dentro de SesionProvider');
  return ctx;
}
