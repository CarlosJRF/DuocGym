import { useCallback, useEffect, useState } from "react";
import { obtenerEntrenamientos } from "../servicios/entrenamientos";

/**
 * Estado del listado de entrenamientos (REST).
 *
 * Carga el listado al montar (cancelando la petición si el componente se
 * desmonta) y expone `cargar(tipoError)` para actualizar o simular errores.
 * Si una recarga falla, se conservan los últimos datos cargados.
 */
export function useEntrenamientos() {
  const [entrenamientos, setEntrenamientos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const cargar = useCallback((tipoError = "") => {
    setCargando(true);
    setError("");

    return obtenerEntrenamientos(tipoError)
      .then((datos) => setEntrenamientos(datos))
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, []);

  useEffect(() => {
    const controlador = new AbortController();

    obtenerEntrenamientos("", controlador.signal)
      .then((datos) => setEntrenamientos(datos))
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

  return { entrenamientos, cargando, error, cargar };
}
