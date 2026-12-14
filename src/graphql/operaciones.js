import { gql } from "@apollo/client";

/** Detalle de un entrenamiento: ejercicios, repeticiones y calorías. */
export const OBTENER_ENTRENAMIENTO = gql`
  query ObtenerEntrenamiento($id: ID!) {
    entrenamiento(id: $id) {
      id
      titulo
      categoria
      nivel
      duracionMin
      descripcion
      caloriasQuemadas
      equipamiento
      ejercicios {
        nombre
        series
        repeticiones
        descansoSeg
      }
    }
  }
`;
