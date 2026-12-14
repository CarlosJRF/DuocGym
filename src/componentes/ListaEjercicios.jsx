/** Tabla de ejercicios de un entrenamiento (detalle GraphQL). */
export default function ListaEjercicios({ ejercicios }) {
  if (ejercicios.length === 0) {
    return <p>Este entrenamiento no tiene ejercicios registrados.</p>;
  }

  return (
    <table className="ejercicios">
      <caption>Ejercicios</caption>
      <thead>
        <tr>
          <th scope="col">Ejercicio</th>
          <th scope="col">Series</th>
          <th scope="col">Repeticiones</th>
          <th scope="col">Descanso</th>
        </tr>
      </thead>
      <tbody>
        {ejercicios.map((ejercicio) => (
          <tr key={ejercicio.nombre}>
            <th scope="row">{ejercicio.nombre}</th>
            <td>{ejercicio.series}</td>
            <td>{ejercicio.repeticiones}</td>
            <td>
              {ejercicio.descansoSeg > 0
                ? `${ejercicio.descansoSeg} s`
                : "Sin descanso"}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
