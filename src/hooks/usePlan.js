import { useCallback, useEffect, useState } from "react";
import {
  actualizarCompletado,
  agregarAlPlan,
  obtenerPlan,
  quitarDelPlan,
} from "../servicios/plan";

/**
 * Estado de "Mi plan" (REST): registros del usuario y acciones sobre ellos.
 *
 * - `cargando`: carga inicial o recarga del plan.
 * - `procesando`: hay una acción (agregar, completar, quitar) en curso.
 * - Cada acción devuelve `true` si tuvo éxito y `false` si falló; en ese caso
 *   el mensaje queda en `error`.
 */
export function usePlan() {
  const [plan, setPlan] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState("");

  const recargar = useCallback(() => {
    setCargando(true);
    setError("");

    return obtenerPlan()
      .then((datos) => setPlan(datos))
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, []);

  useEffect(() => {
    const controlador = new AbortController();

    obtenerPlan(controlador.signal)
      .then((datos) => setPlan(datos))
      .catch((err) => {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!controlador.signal.aborted) {
          setCargando(false);
        }
      });

    return () => controlador.abort();
  }, []);

  const ejecutar = useCallback(async (accion) => {
    setProcesando(true);
    setError("");

    try {
      await accion();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setProcesando(false);
    }
  }, []);

  const agregar = useCallback(
    (entrenamientoId) =>
      ejecutar(async () => {
        const registro = await agregarAlPlan(entrenamientoId);
        setPlan((actual) => [...actual, registro]);
      }),
    [ejecutar]
  );

  const alternarCompletado = useCallback(
    (registro) =>
      ejecutar(async () => {
        const actualizado = await actualizarCompletado(
          registro.id,
          !registro.completado
        );
        setPlan((actual) =>
          actual.map((item) => (item.id === actualizado.id ? actualizado : item))
        );
      }),
    [ejecutar]
  );

  const quitar = useCallback(
    (id) =>
      ejecutar(async () => {
        await quitarDelPlan(id);
        setPlan((actual) => actual.filter((item) => item.id !== id));
      }),
    [ejecutar]
  );

  return {
    plan,
    cargando,
    procesando,
    error,
    recargar,
    agregar,
    alternarCompletado,
    quitar,
  };
}
