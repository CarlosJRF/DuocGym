import { Link } from "react-router";

export default function Inicio() {
  return (
    <section className="inicio">
      <h1>DuocGym</h1>

      <p className="destacado">
        Registra tus entrenamientos, revisa cada ejercicio y sigue tu progreso.
      </p>

      <ul className="beneficios">
        <li>Explora rutinas de cardio, fuerza, HIIT y flexibilidad.</li>
        <li>Consulta ejercicios, repeticiones y calorías de cada rutina.</li>
        <li>Arma tu plan y marca los entrenamientos completados.</li>
      </ul>

      <Link className="boton-enlace" to="/entrenamientos">
        Ver entrenamientos
      </Link>
    </section>
  );
}
